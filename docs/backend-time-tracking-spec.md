# Time Tracking Backend Contract

This document defines the API contract for the new **Time Tracking** feature so the backend can plug into the frontend without reshaping the UI models.

## Base URL

`/api/v1/organizations/:orgId/time-tracking`

## Authentication

- `Authorization: Bearer <accessToken>`
- Same cookie and org access rules already used by other dashboard endpoints.

## Frontend-aligned models

### TimeTrackingMetric

```json
{
  "id": "projects",
  "label": "Total Active Projects",
  "value": "4",
  "icon": "pi-briefcase",
  "accentClass": "text-rose-500"
}
```

### TimeTrackingEntry

```json
{
  "id": "entry-1",
  "projectName": "3123-Nigeria Integrated System",
  "taskSummary": "Build a website for the Nigeria integrated system operator",
  "duration": "02:43",
  "billingType": "Non Billable",
  "status": "running"
}
```

### TimeTrackingSummary

```json
{
  "breadcrumbs": ["Today", "Summary"],
  "description": "Stay on top of your active tasks, logged hours, and project activity for today.",
  "currentDateLabel": "Tuesday, 28 October 2025",
  "metrics": [],
  "quickActions": [],
  "taskViews": [],
  "startTaskProjects": [],
  "entries": [],
  "ctaTitle": "Make sure to fill your timesheet today John",
  "ctaDescription": "We will send a project request to your organization",
  "ctaActionLabel": "Request a Project"
}
```

### LeaveBalance

```json
{
  "id": "annual",
  "label": "Annual Leave",
  "totalDays": 18,
  "usedDays": 6,
  "accentClass": "bg-emerald-100 text-emerald-700"
}
```

### LeaveRequest

```json
{
  "id": "leave-1",
  "leaveType": "Annual Leave",
  "dateRange": "12 Nov 2025 - 15 Nov 2025",
  "durationLabel": "4 days",
  "status": "Approved",
  "approver": "Grace Adeyemi"
}
```

### LeaveOverview

```json
{
  "breadcrumbs": ["Time Tracking", "Leave"],
  "description": "Monitor leave balances, upcoming time away, and request approvals in one place.",
  "balances": [],
  "requests": [],
  "leaveTypes": []
}
```

### ApprovalItem

```json
{
  "id": "approval-1",
  "employeeName": "Deborah Johnson",
  "department": "Marketing",
  "requestType": "Timesheet",
  "submittedAt": "Today, 09:42 AM",
  "summary": "Missing 2.5 hours on campaign planning task",
  "status": "Pending"
}
```

### ApprovalsOverview

```json
{
  "breadcrumbs": ["Time Tracking", "Approvals"],
  "description": "Review timesheets, overtime, and leave requests that require manager action.",
  "metrics": [],
  "requests": []
}
```

### TimeTrackingOption

```json
{
  "value": "summary",
  "label": "Summary"
}
```

## Endpoints

### 1. Get Time Tracking Summary

- `GET /api/v1/organizations/:orgId/time-tracking/summary`

Response `200 OK`

```json
{
  "breadcrumbs": ["Today", "Summary"],
  "description": "Stay on top of your active tasks, logged hours, and project activity for today.",
  "currentDateLabel": "Tuesday, 28 October 2025",
  "metrics": [
    {
      "id": "projects",
      "label": "Total Active Projects",
      "value": "4",
      "icon": "pi-briefcase"
    }
  ],
  "quickActions": [
    {
      "value": "quick-actions",
      "label": "Quick Actions"
    }
  ],
  "taskViews": [
    {
      "value": "list",
      "label": "List"
    }
  ],
  "startTaskProjects": [
    {
      "value": "wazi-marketing-site",
      "label": "Google-Marketing Development"
    }
  ],
  "entries": [
    {
      "id": "entry-1",
      "projectName": "3123-Nigeria Integrated System",
      "taskSummary": "Build a website for the Nigeria integrated system operator",
      "duration": "02:43",
      "billingType": "Non Billable",
      "status": "running"
    }
  ],
  "ctaTitle": "Make sure to fill your timesheet today John",
  "ctaDescription": "We will send a project request to your organization",
  "ctaActionLabel": "Request a Project"
}
```

### 2. Get Leave Overview

- `GET /api/v1/organizations/:orgId/time-tracking/leave`

Response `200 OK`

```json
{
  "breadcrumbs": ["Time Tracking", "Leave"],
  "description": "Monitor leave balances, upcoming time away, and request approvals in one place.",
  "balances": [
    {
      "id": "annual",
      "label": "Annual Leave",
      "totalDays": 18,
      "usedDays": 6,
      "accentClass": "bg-emerald-100 text-emerald-700"
    }
  ],
  "leaveTypes": [
    {
      "value": "annual",
      "label": "Annual Leave"
    }
  ],
  "requests": [
    {
      "id": "leave-1",
      "leaveType": "Annual Leave",
      "dateRange": "12 Nov 2025 - 15 Nov 2025",
      "durationLabel": "4 days",
      "status": "Approved",
      "approver": "Grace Adeyemi"
    }
  ]
}
```

### 3. Get Approvals Overview

- `GET /api/v1/organizations/:orgId/time-tracking/approvals`

Response `200 OK`

```json
{
  "breadcrumbs": ["Time Tracking", "Approvals"],
  "description": "Review timesheets, overtime, and leave requests that require manager action.",
  "metrics": [
    {
      "id": "pending",
      "label": "Pending approvals",
      "value": "12",
      "icon": "pi-inbox"
    }
  ],
  "requests": [
    {
      "id": "approval-1",
      "employeeName": "Deborah Johnson",
      "department": "Marketing",
      "requestType": "Timesheet",
      "submittedAt": "Today, 09:42 AM",
      "summary": "Missing 2.5 hours on campaign planning task",
      "status": "Pending"
    }
  ]
}
```

### 4. Create Leave Request

- `POST /api/v1/organizations/:orgId/time-tracking/leave/requests`

Request body

```json
{
  "leaveType": "annual",
  "startDate": "2025-11-12",
  "endDate": "2025-11-15",
  "reason": "Family travel"
}
```

Response `201 Created`

```json
{
  "id": "leave-9",
  "leaveType": "Annual Leave",
  "dateRange": "12 Nov 2025 - 15 Nov 2025",
  "durationLabel": "4 days",
  "status": "Pending",
  "approver": "Grace Adeyemi"
}
```

## Validation Notes

- `billingType` should be one of: `Billable`, `Non Billable`
- `status` for entries should be one of: `idle`, `running`
- `status` for leave requests should be one of: `Approved`, `Pending`, `Needs Review`, `Rejected`
- `requestType` should be one of: `Timesheet`, `Leave Request`, `Overtime`
- `status` for approvals should be one of: `Pending`, `Escalated`
- `leaveType` in the create payload should use the option `value`, not the display `label`
- `accentClass` and `icon` are currently frontend-friendly tokens; if backend prefers pure semantic keys instead, we can switch both sides together before live integration.

## Relationship to Project Management
The aggregate `loggedTime` snapshots (day/week/month) returned in the **Project Management API** should be derived from the individual `TimeTrackingEntry` logs managed here. The backend is responsible for maintaining consistency between these two data points.

## Recommended Error Responses

- `400 Bad Request` for validation failures
- `401 Unauthorized` for missing or invalid auth
- `403 Forbidden` for org or role access restrictions
- `404 Not Found` when organization or resource does not exist
- `409 Conflict` when a submitted request conflicts with existing business rules
- `500 Internal Server Error` for unexpected failures
