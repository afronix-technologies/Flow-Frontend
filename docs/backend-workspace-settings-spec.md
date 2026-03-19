# Backend Specification: Dynamic Workspace & Settings Navigation

## 1. Overview
The platform's sidebar navigation is **dynamic and feature-driven**. The structure of the navigation tree (routes and sub-routes) is determined entirely by the backend based on:
1. The **Workspace Package** the organization has currently selected (e.g., "Time Tracking", "Project Management").
2. The specific **Features** associated with that package (or explicitly toggled on/off in the settings).

This ensures the UI never hardcodes the sidebar. The UI flow for choosing a workspace configuration (which includes the *Selection Mode*, *Setting Up Loading State*, and *Ready State*) maps directly to the backend onboarding API.

---

## 2. Core Database Schema

The backend requires the following structural relationships: `Workspace Packages → Features → Navigation Routes (with Sub-routes)`.

### A. `workspace_packages` (The Configurations)
Defines the available top-level templates seen in the UI (Time Tracking, Project Management, Workforce Management).
```sql
id              UUID        PRIMARY KEY
key             VARCHAR     UNIQUE NOT NULL   -- 'time-tracking', 'project-management', 'workforce'
title           VARCHAR     NOT NULL          -- 'Time Tracking'
badge           VARCHAR     NOT NULL          -- 'Professional', 'Standard'
recommended     BOOLEAN     DEFAULT false
description     TEXT
perfect_for     JSONB       -- ["Freelancers", "Small Teams"]
base_features   JSONB       -- ["Start/Stop Timer", "Manual Entry"] (For UI display only)
```

### B. `features` (The Capabilities)
The molecular capabilities of the platform. A workspace package automatically enables a specific set of features.
```sql
id              UUID        PRIMARY KEY
key             VARCHAR     UNIQUE NOT NULL   -- 'start_stop_timer', 'attendance_tracking'
name            VARCHAR     NOT NULL          -- 'Start/Stop Timer'
package_key     VARCHAR     FK → workspace_packages.key
is_default      BOOLEAN     DEFAULT true      -- If true, enabled by default when the package is chosen
```

### C. `navigation_routes` (The Sidebar Structure)
This table explicitly maps features to navigation endpoints, including sub-routes (children).
```sql
id                  UUID        PRIMARY KEY
key                 VARCHAR     UNIQUE NOT NULL     -- 'projects', 'attendance'
label               VARCHAR     NOT NULL            -- 'Projects' or 'Attendance'
icon                VARCHAR                         -- 'pi-clock'
route               VARCHAR                         -- '/dashboard/projects' (Nullable if it's just a parent group container)
parent_id           UUID        FK → navigation_routes.id (NULL = top level route)
sort_order          INT         DEFAULT 0
required_feature    VARCHAR     FK → features.key   -- NULL = always visible (e.g., Dashboard, Settings)
admin_only          BOOLEAN     DEFAULT false
```

### D. `organization_workspaces` & `organization_features`
Tracks the tenant's current setup.
```sql
-- Tracks the overarching workspace choice
CREATE TABLE organization_workspaces (
    organization_id     UUID FK → organizations.id,
    package_key         VARCHAR FK → workspace_packages.key,
    setup_status        VARCHAR(20),  -- 'pending', 'setting_up', 'ready'
    updated_at          TIMESTAMP
);

-- Tracks atomic features explicitly enabled/disabled by the organization
CREATE TABLE organization_features (
    organization_id     UUID FK → organizations.id,
    feature_key         VARCHAR FK → features.key,
    is_enabled          BOOLEAN DEFAULT true
);
```

---

## 3. Settings & Workspace Configuration API

These APIs align exactly with the UI flow implemented in `WorkspaceConfigModalComponent` and `WorkspaceSelectedModalComponent`.

### A. Fetch Available Workspace Configurations
Requested by the modal to populate the "How do you want to use Flow?" selection cards.

**GET** `/api/v1/workspaces/configs`
```json
{
  "data": [
    {
      "key": "time-tracking",
      "title": "Time Tracking",
      "badge": "Professional",
      "recommended": false,
      "description": "Simple time tracking for accurate payroll...",
      "perfectFor": ["Freelancers", "Small Teams"],
      "features": ["Start/Stop Timer", "Basic Project Assignment"],
      "actionText": "Select Time Tracking"
    },
    // ...other packages
  ]
}
```

### B. Setup / Configure Workspace
Triggered when the user confirms their selection and the UI enters the "Setting Up Workspace" loading state.

**POST** `/api/v1/organizations/:org_id/workspace`
**Body:**
```json
{
  "package_key": "project-management"
}
```

**Backend Logic Execution:**
1. **"Creating Workspace"**: Update `organization_workspaces` with the new `package_key`.
2. **"Configuring Features"**: Wipe existing unneeded features in `organization_features` and bulk insert all features where `package_key = 'project-management' AND is_default = true`.
3. **"Setting up dashboard"**: Re-calculate or invalidate Redis cache for the organization's navigation tree.
4. **"Informing teams"**: Broadcast a WebSocket event or insert an audit log/notification to organization members.

**Response (200 OK):**
```json
{
  "status": "success",
  "package_key": "project-management",
  "message": "Workspace successfully configured and ready."
}
```
*(Note: Because the UI simulates the 4-step progress over 4 seconds, this endpoint can perform the database actions synchronously and simply return a success. By the time the UI finishes its animation, the backend is already done).*

---

## 4. Sidebar Navigation Endpoint

Once the workspace is configured, the Frontend fetches the routes dynamically.

**GET** `/api/v1/navigation/sidebar`

**Backend Logic:**
```sql
-- 1. Identify active features for the organization
WITH active_features AS (
    SELECT feature_key FROM organization_features WHERE is_enabled = true AND organization_id = :org_id
)
-- 2. Select Routes based on active features
SELECT * FROM navigation_routes 
WHERE required_feature IS NULL 
   OR required_feature IN (SELECT feature_key FROM active_features)
ORDER BY parent_id, sort_order ASC;
```

**Backend Transformation:**
The backend converts the flat SQL result into an explicitly nested tree (Routes with Sub-routes).

**Response:**
```json
{
  "navigation": [
    {
      "key": "dashboard",
      "label": "Dashboard",
      "route": "/dashboard",
      "icon": "pi-home"
    },
    {
      "key": "projects",
      "label": "Projects",
      "icon": "pi-briefcase",
      "children": [
        {
          "key": "task-management",
          "label": "Task Management",
          "route": "/dashboard/projects/tasks"
        },
        {
          "key": "calendar",
          "label": "Calendar",
          "route": "/dashboard/projects/calendar"
        }
      ]
    },
    {
      "key": "settings",
      "label": "Settings",
      "icon": "pi-cog",
      "children": [
        {
          "key": "settings-general",
          "label": "General",
          "route": "/dashboard/settings/general"
        },
        {
          "key": "settings-features",
          "label": "Features",
          "route": "/dashboard/settings/features"
        }
      ]
    }
  ]
}
```

## Summary of the Relationship
1. **Workspace Package** (e.g., Project Management) encompasses multiple **Features**.
2. A **Feature** (e.g., `project_task_management`) serves as the permission key for **Navigation Routes**.
3. A **Navigation Route** (e.g., `projects`) can contain **Sub-routes** (`task-management`, `calendar`). 
4. The backend builds the JSON tree ensuring that when a user switches configurations via Settings, their Navigation sub-routes immediately update on the next reload.
