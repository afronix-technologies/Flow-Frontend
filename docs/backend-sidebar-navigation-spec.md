# Backend Specification: Sidebar Navigation API

## Overview

The sidebar navigation in wHr is **feature-driven, not hardcoded**. What a user sees in their sidebar depends on two things:

1. **Which features the organization has enabled** (chosen by the admin during onboarding or toggled later in settings)
2. **The user's role** within the organization (admin sees management views, members see their own views)

The backend must build the navigation tree dynamically based on these two factors.

---

## 1. Feature Packages (Onboarding Configuration)

During onboarding, the admin selects a **feature package**. Each package pre-enables a set of features:

### Time Tracking Package

| Feature Key | Feature Name |
|-------------|-------------|
| `start_stop_timer` | Start/Stop Timer |
| `manual_time_entry` | Manual Time Entry |
| `basic_project_assignment` | Basic Project Assignment |
| `weekly_monthly_reports` | Weekly/Monthly Reports |

### Project Management Package (Recommended)

| Feature Key | Feature Name |
|-------------|-------------|
| `full_time_tracking` | Full Time Tracking |
| `project_task_management` | Project & Task Management |
| `deadlines_priorities` | Deadlines & Priorities |
| `performance_insights` | Performance Insights |
| `team_collaboration` | Team Collaboration |

### Workforce Management Package

Includes **everything in Project Management**, plus:

| Feature Key | Feature Name |
|-------------|-------------|
| `mandatory_clock_in_out` | Mandatory Clock In/Out |
| `attendance_tracking` | Attendance Tracking |
| `leave_management` | Leave Management |
| `shift_scheduling` | Shift Scheduling |

### Post-Onboarding Feature Toggle

After onboarding, the admin can **enable features from other packages** via the Settings > Features page. For example, an admin who chose "Time Tracking" can later enable `attendance_tracking` or `project_task_management` without switching packages entirely.

This means the backend must track **individual feature flags per organization**, not just which package was selected.

---

## 2. Database Schema (Suggested)

### `feature_catalog` — All available features

```
id              UUID        PRIMARY KEY
key             VARCHAR     UNIQUE NOT NULL    -- e.g., 'attendance_tracking'
name            VARCHAR     NOT NULL           -- e.g., 'Attendance Tracking'
description     TEXT
package         VARCHAR     NOT NULL           -- 'time_tracking' | 'project_management' | 'workforce_management'
tier            VARCHAR     DEFAULT 'standard' -- 'standard' | 'professional' (for future pricing)
```

### `organization_features` — Which features each org has enabled

```
id              UUID        PRIMARY KEY
organization_id UUID        FK → organizations.id
feature_key     VARCHAR     FK → feature_catalog.key
enabled         BOOLEAN     DEFAULT true
enabled_at      TIMESTAMP
enabled_by      UUID        FK → users.id      -- The admin who enabled it
```

When an admin picks a package during onboarding, bulk-insert all features from that package into `organization_features` with `enabled = true`.

### `navigation_items` — The master navigation registry

```
id              UUID        PRIMARY KEY
key             VARCHAR     UNIQUE NOT NULL     -- e.g., 'time-tracking', 'attendance'
label           VARCHAR     NOT NULL            -- Display text
parent_key      VARCHAR     NULLABLE            -- NULL = top-level group, otherwise FK to parent's key
route           VARCHAR     NULLABLE            -- Router path (null for groups that only expand)
sort_order      INT         DEFAULT 0           -- Controls display order within parent
required_feature VARCHAR    NULLABLE            -- FK → feature_catalog.key (null = always visible)
admin_only      BOOLEAN     DEFAULT false       -- Only visible to admin/owner roles
```

### `navigation_role_overrides` — Per-role label or visibility overrides

```
id              UUID        PRIMARY KEY
navigation_key  VARCHAR     FK → navigation_items.key
role            VARCHAR     NOT NULL            -- 'admin' | 'manager' | 'member'
label_override  VARCHAR     NULLABLE            -- e.g., 'My Tasks' instead of 'Task Management'
hidden          BOOLEAN     DEFAULT false       -- Hide this item for this role
```

---

## 3. How Navigation Is Built (Logic)

When the frontend requests the sidebar config, the backend must:

### Step 1: Get the user's organization and role

```
user → organization_id, role
```

### Step 2: Get the organization's enabled features

```sql
SELECT feature_key
FROM organization_features
WHERE organization_id = :org_id
  AND enabled = true
```

Result: a set like `{ 'full_time_tracking', 'project_task_management', 'attendance_tracking', ... }`

### Step 3: Filter navigation items

```sql
SELECT n.*
FROM navigation_items n
WHERE (
    n.required_feature IS NULL                              -- Always visible (Dashboard, Settings, etc.)
    OR n.required_feature IN (:enabled_features)            -- Feature is enabled for this org
)
AND (
    n.admin_only = false                                    -- Visible to everyone
    OR :user_role IN ('admin', 'owner')                     -- Or user is admin
)
ORDER BY n.sort_order
```

### Step 4: Apply role overrides

```sql
SELECT *
FROM navigation_role_overrides
WHERE role = :user_role
```

- If `hidden = true` → remove the item
- If `label_override` is set → replace the label

### Step 5: Build the tree

Assemble the flat rows into a nested tree:

1. Collect all items where `parent_key IS NULL` → these are top-level groups
2. For each group, find items where `parent_key = group.key` → these are children
3. Recursively nest (if deeper nesting is needed)
4. Remove any group that has no children AND no route (empty groups shouldn't show)

### Step 6: Return the response

---

## 4. API Contract

### Endpoint

```
GET /api/v1/navigation/sidebar
```

**Authentication:** Required (Bearer token)

**Headers:**
```
Authorization: Bearer <token>
```

### Response (200 OK)

```json
{
  "role": "admin",
  "organization_id": "uuid-here",
  "navigation": [
    {
      "key": "dashboard",
      "label": "Dashboard",
      "route": "/dashboard"
    },
    {
      "key": "teams",
      "label": "Teams",
      "children": [
        {
          "key": "general",
          "label": "General",
          "route": "/dashboard/teams/general"
        },
        {
          "key": "work-policies",
          "label": "Work Policies",
          "route": "/dashboard/teams/work-policies"
        },
        {
          "key": "features",
          "label": "Features",
          "route": "/dashboard/teams/features"
        },
        {
          "key": "privacy",
          "label": "Privacy",
          "route": "/dashboard/teams/privacy"
        }
      ]
    },
    {
      "key": "projects",
      "label": "Projects",
      "route": "/dashboard/projects",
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
      "key": "reports",
      "label": "Reports",
      "route": "/dashboard/reports",
      "children": [
        {
          "key": "analytics",
          "label": "Analytics",
          "route": "/dashboard/reports/analytics"
        },
        {
          "key": "documents",
          "label": "Documents",
          "route": "/dashboard/reports/documents"
        }
      ]
    },
    {
      "key": "time-tracking",
      "label": "Time Tracking",
      "route": "/dashboard/time-tracking",
      "children": [
        {
          "key": "attendance",
          "label": "Attendance",
          "route": "/dashboard/time-tracking/attendance"
        },
        {
          "key": "leave",
          "label": "Leave",
          "route": "/dashboard/time-tracking/leave"
        }
      ]
    },
    {
      "key": "payroll",
      "label": "Payroll",
      "route": "/dashboard/payroll"
    },
    {
      "key": "notifications",
      "label": "Notifications",
      "route": "/dashboard/notifications",
      "children": [
        {
          "key": "announcements",
          "label": "Announcements",
          "route": "/dashboard/notifications/announcements"
        }
      ]
    },
    {
      "key": "settings",
      "label": "Settings",
      "children": [
        {
          "key": "general",
          "label": "General",
          "route": "/dashboard/settings/general"
        },
        {
          "key": "work-policies",
          "label": "Work Policies",
          "route": "/dashboard/settings/work-policies"
        },
        {
          "key": "features",
          "label": "Features",
          "route": "/dashboard/settings/features"
        },
        {
          "key": "privacy",
          "label": "Privacy",
          "route": "/dashboard/settings/privacy"
        }
      ]
    },
    {
      "key": "sync",
      "label": "Sync",
      "route": "/dashboard/sync"
    }
  ]
}
```

### Response Shape Rules

- `key` — **required** on every item. Must be unique within its siblings. Used by the frontend for icon mapping and tracking.
- `label` — **required**. The display text.
- `route` — **optional**. If present, the frontend navigates here when clicked. If absent, the item only expands to show children.
- `children` — **optional**. If present and non-empty, the item is a group that expands. If absent or empty, the item is a leaf.
- Do NOT return empty `children: []`. Omit the field entirely for leaf items.

### Error Responses

```json
// 401 — Not authenticated
{ "error": "UNAUTHORIZED", "message": "Authentication required" }

// 403 — User has no organization
{ "error": "NO_ORGANIZATION", "message": "User is not part of any organization" }
```

---

## 5. Feature-to-Navigation Mapping

This is the critical mapping — which features control which nav items.

### Always Visible (no feature required)

These items appear for every user regardless of configuration:

| Nav Key | Label | Type |
|---------|-------|------|
| `dashboard` | Dashboard | Leaf (direct route) |
| `settings` | Settings | Group |
| `settings > general` | General | Child |
| `settings > privacy` | Privacy | Child |
| `notifications` | Notifications | Group |
| `notifications > announcements` | Announcements | Child |

### Time Tracking features

| Feature Key | Enables Nav Items |
|-------------|-------------------|
| `start_stop_timer` | `time-tracking` group, `time-tracking > attendance` |
| `manual_time_entry` | `time-tracking > attendance` |
| `basic_project_assignment` | `projects` group, `projects > tasks` |
| `weekly_monthly_reports` | `reports` group, `reports > analytics` |

### Project Management features

| Feature Key | Enables Nav Items |
|-------------|-------------------|
| `full_time_tracking` | `time-tracking` group, all time-tracking children |
| `project_task_management` | `projects` group, `projects > tasks`, `projects > calendar` |
| `deadlines_priorities` | `projects > tasks` (enhances existing) |
| `performance_insights` | `reports > performance`, `reports > analytics` |
| `team_collaboration` | `teams` group, `teams > general` |

### Workforce Management features

| Feature Key | Enables Nav Items |
|-------------|-------------------|
| `mandatory_clock_in_out` | `time-tracking > attendance` |
| `attendance_tracking` | `time-tracking > attendance`, `time-tracking > leave` |
| `leave_management` | `time-tracking > leave`, `time-tracking > approvals` |
| `shift_scheduling` | `time-tracking > attendance` (adds shift view) |

### Admin-Only Nav Items

These items only appear for admin/owner roles:

| Nav Key | Label |
|---------|-------|
| `settings > work-policies` | Work Policies |
| `settings > features` | Features |
| `teams > work-policies` | Work Policies |
| `teams > features` | Features |
| `teams > privacy` | Privacy |
| `teams > employees` | Employees |
| `teams > departments` | Departments |
| `payroll` | Payroll |
| `sync` | Sync |
| `reports > documents` | Documents |

### Role-Based Label Overrides

| Nav Key | Admin Label | Member Label |
|---------|-------------|--------------|
| `projects > tasks` | Task Management | My Tasks |
| `time-tracking > leave` | Leave | Leave Requests |
| `settings > general` | General | Profile |

---

## 6. Feature Toggle API

For the admin to enable/disable features after onboarding.

### Get organization features

```
GET /api/v1/organizations/:org_id/features
```

**Response:**
```json
{
  "selected_package": "project_management",
  "features": [
    {
      "key": "full_time_tracking",
      "name": "Full Time Tracking",
      "package": "project_management",
      "enabled": true,
      "enabled_at": "2026-01-15T10:00:00Z"
    },
    {
      "key": "attendance_tracking",
      "name": "Attendance Tracking",
      "package": "workforce_management",
      "enabled": false,
      "enabled_at": null
    }
  ]
}
```

### Toggle a feature

```
PATCH /api/v1/organizations/:org_id/features/:feature_key
```

**Body:**
```json
{
  "enabled": true
}
```

**Response (200):**
```json
{
  "key": "attendance_tracking",
  "enabled": true,
  "enabled_at": "2026-02-24T11:00:00Z",
  "enabled_by": "user-uuid"
}
```

**Important:** After toggling a feature, the sidebar navigation response will change on the next request. The frontend does NOT need to be told what changed — it just re-fetches the sidebar config and renders whatever the backend returns.

---

## 7. Onboarding Package Selection API

When the admin completes the onboarding template step.

### Select a package

```
POST /api/v1/organizations/:org_id/package
```

**Body:**
```json
{
  "package": "project_management"
}
```

**What the backend does:**

1. Look up all features belonging to the selected package in `feature_catalog`
2. Insert them into `organization_features` with `enabled = true`
3. If `workforce_management` is selected, also insert all `project_management` features (since it includes everything from PM)

**Response (201):**
```json
{
  "package": "project_management",
  "features_enabled": 5,
  "features": [
    "full_time_tracking",
    "project_task_management",
    "deadlines_priorities",
    "performance_insights",
    "team_collaboration"
  ]
}
```

---

## 8. Seeding the Navigation Items

The `navigation_items` table should be seeded with all possible nav items. Here is the complete seed data:

```
key                  | label             | parent_key     | route                                    | sort_order | required_feature          | admin_only
---------------------|-------------------|----------------|------------------------------------------|------------|---------------------------|----------
dashboard            | Dashboard         | NULL           | /dashboard                               | 1          | NULL                      | false
teams                | Teams             | NULL           | NULL                                     | 2          | team_collaboration        | false
general              | General           | teams          | /dashboard/teams/general                 | 1          | team_collaboration        | false
work-policies        | Work Policies     | teams          | /dashboard/teams/work-policies           | 2          | team_collaboration        | true
features             | Features          | teams          | /dashboard/teams/features                | 3          | team_collaboration        | true
privacy              | Privacy           | teams          | /dashboard/teams/privacy                 | 4          | team_collaboration        | true
employees            | Employees         | teams          | /dashboard/teams/employees               | 5          | team_collaboration        | true
departments          | Departments       | teams          | /dashboard/teams/departments             | 6          | team_collaboration        | true
projects             | Projects          | NULL           | /dashboard/projects                      | 3          | basic_project_assignment  | false
task-management      | Task Management   | projects       | /dashboard/projects/tasks                | 1          | basic_project_assignment  | false
calendar             | Calendar          | projects       | /dashboard/projects/calendar             | 2          | project_task_management   | false
reports              | Reports           | NULL           | /dashboard/reports                       | 4          | weekly_monthly_reports    | false
analytics            | Analytics         | reports        | /dashboard/reports/analytics             | 1          | weekly_monthly_reports    | false
documents            | Documents         | reports        | /dashboard/reports/documents             | 2          | weekly_monthly_reports    | true
performance          | Performance       | reports        | /dashboard/reports/performance           | 3          | performance_insights      | false
time-tracking        | Time Tracking     | NULL           | /dashboard/time-tracking                 | 5          | start_stop_timer          | false
attendance           | Attendance        | time-tracking  | /dashboard/time-tracking/attendance      | 1          | start_stop_timer          | false
leave                | Leave             | time-tracking  | /dashboard/time-tracking/leave           | 2          | leave_management          | false
approvals            | Approvals         | time-tracking  | /dashboard/time-tracking/approvals       | 3          | leave_management          | true
payroll              | Payroll           | NULL           | /dashboard/payroll                       | 6          | full_time_tracking        | true
notifications        | Notifications     | NULL           | /dashboard/notifications                 | 7          | NULL                      | false
announcements        | Announcements     | notifications  | /dashboard/notifications/announcements   | 1          | NULL                      | false
settings             | Settings          | NULL           | NULL                                     | 8          | NULL                      | false
settings-general     | General           | settings       | /dashboard/settings/general              | 1          | NULL                      | false
settings-work-pol    | Work Policies     | settings       | /dashboard/settings/work-policies        | 2          | NULL                      | true
settings-features    | Features          | settings       | /dashboard/settings/features             | 3          | NULL                      | true
settings-privacy     | Privacy           | settings       | /dashboard/settings/privacy              | 4          | NULL                      | false
sync                 | Sync              | NULL           | /dashboard/sync                          | 9          | NULL                      | true
```

Note: Settings children use unique keys (`settings-general`, `settings-work-pol`) to avoid collision with teams children that have the same labels.

---

## 9. Example Scenarios

### Scenario A: Admin picks "Time Tracking" package

Enabled features: `start_stop_timer`, `manual_time_entry`, `basic_project_assignment`, `weekly_monthly_reports`

Admin sees:
- Dashboard
- Projects → Task Management
- Reports → Analytics, Documents
- Time Tracking → Attendance
- Payroll (admin-only, requires `full_time_tracking` — **NOT shown** since only basic features)
- Notifications → Announcements
- Settings → General, Work Policies, Features, Privacy
- Sync

Member sees:
- Dashboard
- Projects → My Tasks
- Reports → Analytics
- Time Tracking → Attendance
- Notifications → Announcements
- Settings → Profile, Privacy

### Scenario B: Admin picks "Project Management" then later enables `attendance_tracking`

Initially enabled: `full_time_tracking`, `project_task_management`, `deadlines_priorities`, `performance_insights`, `team_collaboration`

Then adds: `attendance_tracking`, `leave_management`

Admin now sees:
- Dashboard
- Teams → General, Work Policies, Features, Privacy, Employees, Departments
- Projects → Task Management, Calendar
- Reports → Analytics, Documents, Performance
- Time Tracking → Attendance, Leave, Approvals
- Payroll
- Notifications → Announcements
- Settings → General, Work Policies, Features, Privacy
- Sync

### Scenario C: Member in a "Workforce Management" org

All features enabled. Member sees:
- Dashboard
- Teams → General
- Projects → My Tasks, Calendar
- Reports → Analytics, Performance
- Time Tracking → Attendance, Leave Requests
- Notifications → Announcements
- Settings → Profile, Privacy

Note: No Payroll, Sync, Documents, Approvals, Employees, Departments, Work Policies, Features (all admin-only).

---

## 10. Implementation Checklist

- [ ] Create `feature_catalog` table and seed with all features across 3 packages
- [ ] Create `organization_features` table
- [ ] Create `navigation_items` table and seed with full nav tree (section 8)
- [ ] Create `navigation_role_overrides` table and seed role-specific label overrides
- [ ] Implement `POST /api/v1/organizations/:org_id/package` (onboarding)
- [ ] Implement `GET /api/v1/navigation/sidebar` (main endpoint the frontend calls)
- [ ] Implement `GET /api/v1/organizations/:org_id/features` (settings page)
- [ ] Implement `PATCH /api/v1/organizations/:org_id/features/:feature_key` (toggle)
- [ ] Apply role-based label overrides (Task Management → My Tasks for members)
- [ ] Strip empty groups from response (group with no visible children should be omitted)
- [ ] Cache the navigation response per user (invalidate when features are toggled)

---

## 11. Frontend Integration Notes

The frontend currently uses mock data in `src/app/core/data/sidebar-mock-data.ts`. Once the backend is ready:

1. Update `SidebarService.getNavigation()` in `src/app/core/services/sidebar.service.ts`
2. Replace the mock `of(getSidebarConfigByRole(role))` with:
   ```typescript
   return this.http.get<SidebarConfig>(`${environment.apiUrl}/navigation/sidebar`);
   ```
3. Delete `src/app/core/data/sidebar-mock-data.ts`
4. No component changes needed — the frontend renders whatever the backend returns

The frontend TypeScript interfaces the response must match:

```typescript
interface SidebarNavItem {
  key: string;
  label: string;
  icon?: string;      // Optional — frontend handles icon mapping from key
  route?: string;
  children?: SidebarNavItem[];
}

interface SidebarNavGroup {
  key: string;
  label: string;
  icon?: string;
  route?: string;
  children?: SidebarNavItem[];
}

interface SidebarConfig {
  role: string;
  navigation: SidebarNavGroup[];
}
```

The response must use these exact field names. Do not add extra fields — the frontend ignores them but keep the contract clean.
