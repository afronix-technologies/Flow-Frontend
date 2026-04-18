# Backend API Specification: Project Management Module

This document outlines the required API endpoints and data structures to support the Project Management module of the Wazi platform.

## Base URL
`${environment.apiUrl}/organizations/{orgId}/projects`

## Data Models

### Project
```typescript
interface Project {
  id: string;
  projectCode: string;          // e.g., 'ADMIN-001', 'PROJ-XYZ'
  name: string;
  description?: string;
  clientName?: string;
  category: 'Billable' | 'Internal';
  status: 'Active' | 'On Hold' | 'Completed' | 'Archived';
  health: 'On Track' | 'At Risk' | 'Critical';
  isDefault: boolean;
  timeEstimateAmount?: number;
  timeEstimateUnit?: 'Days' | 'Weeks' | 'Months' | 'Years';
  budget?: number;
  budgetCurrency?: string;      // ISO 4217 code (e.g., NGN)
  loggedTime?: {
    day: string;
    week: string;
    month: string;
  };
  teamMemberCount: number;
  completionPercentage: number;
  lastActivityAt: string;       // ISO 8601
}
```

### ProjectTask
```typescript
interface ProjectTask {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: 'Todo' | 'In Progress' | 'Done';
  priority: 'Low' | 'Medium' | 'High';
  assigneeId: string;
  assigneeName: string;
  dueDate?: string;             // ISO 8601
  createdAt: string;            // ISO 8601
}
```

## Endpoints

### 1. Project Management

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/` | List all projects (optionally filter by `category`). |
| **POST** | `/` | Create a new project or internal category. |
| **GET** | `/{projectId}` | Retrieve full details for a specific project. |
| **PATCH** | `/{projectId}` | Update project properties (status, health, etc). |
| **DELETE** | `/{projectId}` | Permanently remove a project and its tasks. |

### 2. Task Management (Nested)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/{projectId}/tasks` | List all tasks associated with a project. |
| **POST** | `/{projectId}/tasks` | Create a new task within a project. |
| **GET** | `/{projectId}/tasks/{taskId}` | Retrieve details for a specific task. |
| **PATCH** | `/{projectId}/tasks/{taskId}` | Update task details (title, status, assignee, etc). |
| **DELETE** | `/{projectId}/tasks/{taskId}` | Remove a task from a project. |

### 3. Analytics & Stats

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/stats` | Aggregate dashboard metrics (total projects, health counts). |

---

## Request/Response Examples

### Create Task
**POST** `${baseUrl}/{projectId}/tasks`
```json
{
  "title": "Core Architecture Review",
  "status": "Todo",
  "priority": "High",
  "assigneeId": "user_284",
  "dueDate": "2026-05-15T12:00:00Z"
}
```

### Update Project Health
**PATCH** `${baseUrl}/{projectId}`
```json
{
  "health": "At Risk",
  "completionPercentage": 45
}
```

## Implementation Rules

1. **Dashboard Split**: The `category` field is critical. 'Billable' projects drive the main dashboard cards; 'Internal' projects are grouped in the operations sidebar.
2. **Standard Defaults**: On organization creation, the backend must seed:
    - `ADMIN-001` (General Administration)
    - `TRAIN-002` (Training & Development)
    - `SALES-003` (Business Development)
    - `SUPPORT-004` (Internal Operations)
3. **Time Calculations**: `loggedTime` fields should be calculated server-side by summing related `TimeTrackingEntry` records for the current period.
4. **Validation**: 
    - `projectCode` must be unique per organization.
    - Status transitions should target valid `ProjectStatus` / `TaskStatus` values.
