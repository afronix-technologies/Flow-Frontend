# Team Management API Specification

> Base URL: `https://staging.flow.afronix.com:8443/api/v1`
> Auth: `Authorization: Bearer <token>`
> Scope: all write endpoints are organization-scoped
> Roles: read endpoints may be available to broader staff roles; write endpoints should require `ADMIN`, `OWNER`, or an allowed manager role based on backend policy

This spec is designed to align with the current frontend implementation for:

- Teams and Departments listing
- Department creation
- Department manager lookup
- Team member creation / invite flow

The frontend currently uses the departments page and two modals:

- `Add Department`
- `Add Member`

## 1. Department Models

### TeamManager

```json
{
  "id": "mgr-2",
  "fullName": "James Paul",
  "roleTitle": "Engineering Manager",
  "email": "james@afronix.com",
  "avatarColor": "#2563eb"
}
```

| Field | Type | Required | Notes |
|---|---|---:|---|
| `id` | `string` | yes | Unique user/staff identifier |
| `fullName` | `string` | yes | Already formatted full name |
| `roleTitle` | `string` | yes | e.g. `Engineering Manager` |
| `email` | `string` | yes | Valid email |
| `avatarColor` | `string` | yes | Hex color used by the frontend avatar fallback |

### DepartmentMemberPreview

```json
{
  "id": "mem-8",
  "fullName": "Peace Udo",
  "avatarColor": "#f97316"
}
```

| Field | Type | Required | Notes |
|---|---|---:|---|
| `id` | `string` | yes | Member identifier |
| `fullName` | `string` | yes | Used for initials |
| `avatarColor` | `string` | yes | Hex color for avatar fallback |

### Department

```json
{
  "id": "dept-2",
  "name": "Engineering",
  "description": "Builds and maintains the core product and internal platform systems.",
  "manager": {
    "id": "mgr-2",
    "fullName": "James Paul",
    "roleTitle": "Engineering Manager",
    "email": "james@afronix.com",
    "avatarColor": "#2563eb"
  },
  "membersCount": 18,
  "activeProjectsCount": 6,
  "weeklyHours": 1420,
  "membersPreview": [
    { "id": "mem-5", "fullName": "Blessing Obi", "avatarColor": "#2563eb" },
    { "id": "mem-6", "fullName": "David Lawal", "avatarColor": "#0ea5e9" },
    { "id": "mem-7", "fullName": "Victor James", "avatarColor": "#8b5cf6" },
    { "id": "mem-8", "fullName": "Peace Udo", "avatarColor": "#f97316" }
  ],
  "extraMembersCount": 14,
  "createdAt": "2026-01-04T10:00:00.000Z"
}
```

| Field | Type | Required | Notes |
|---|---|---:|---|
| `id` | `string` | yes | Department identifier |
| `name` | `string` | yes | Department name |
| `description` | `string` | no | Optional summary |
| `manager` | `TeamManager` | yes | Department lead/manager |
| `membersCount` | `number` | yes | Total number of members |
| `activeProjectsCount` | `number` | yes | Count shown in UI |
| `weeklyHours` | `number` | yes | Hours shown in UI |
| `membersPreview` | `DepartmentMemberPreview[]` | yes | First few member avatars |
| `extraMembersCount` | `number` | yes | Remaining member count beyond preview |
| `createdAt` | `string` | yes | ISO datetime |

---

## 2. Department Endpoints

### GET `/organizations/{orgId}/departments`

Returns all departments for the organization.

**Response 200**

```json
[
  {
    "id": "dept-1",
    "name": "Human Resources",
    "description": "Oversees recruitment, employee relations, and people operations.",
    "manager": {
      "id": "mgr-1",
      "fullName": "Grace Adeyemi",
      "roleTitle": "Human Resources Manager",
      "email": "grace@afronix.com",
      "avatarColor": "#f97316"
    },
    "membersCount": 6,
    "activeProjectsCount": 1,
    "weeklyHours": 1420,
    "membersPreview": [
      { "id": "mem-1", "fullName": "Ada Nwosu", "avatarColor": "#2563eb" }
    ],
    "extraMembersCount": 2,
    "createdAt": "2026-01-08T10:00:00.000Z"
  }
]
```

### GET `/organizations/{orgId}/department-managers`

Returns eligible managers for the Add Department modal.

**Response 200**

```json
[
  {
    "id": "mgr-1",
    "fullName": "Grace Adeyemi",
    "roleTitle": "Human Resources Manager",
    "email": "grace@afronix.com",
    "avatarColor": "#f97316"
  }
]
```

### POST `/organizations/{orgId}/departments`

Creates a new department.

**Request body**

```json
{
  "name": "Engineering",
  "managerId": "mgr-2",
  "description": "Builds and maintains the core product."
}
```

**Validation**

- `name`: required, min 2 chars, recommended unique per organization
- `managerId`: required, must reference a valid user in the same organization
- `description`: optional, max 500 chars

**Response 201**

Returns the created `Department` object in the exact same shape as the list endpoint.

### PATCH `/organizations/{orgId}/departments/{departmentId}/status`

Used for the `Suspend department` card action.

**Request body**

```json
{
  "status": "suspended"
}
```

**Allowed values**

- `active`
- `suspended`

**Response 200**

```json
{
  "id": "dept-2",
  "status": "suspended"
}
```

---

## 3. Add Member Flow

The Add Member experience is now a staged modal on the frontend:

- Step 1: basic information
- Step 2: work details
- Step 3: access and permissions (UI placeholder exists, but current frontend payload stops at Step 2 fields)

The frontend now supports opening the Add Member modal in two ways:

- from the page header: generic team member creation
- from a specific department card: department-scoped member creation

To support both flows cleanly, the backend payload should allow an optional `departmentId`.

### TeamMemberCreateDto

```json
{
  "fullName": "John Ossai",
  "phone": "+234192090190922",
  "email": "john@afronix.com",
  "dateOfBirth": "1996-03-12",
  "gender": "male",
  "address": "12 Admiralty Way, Lekki, Lagos",
  "departmentId": "dept-2",
  "userRole": "manager",
  "projectAccess": "google-marketing-development",
  "notificationSettings": {
    "taskAssignments": true,
    "deadlineReminders": true,
    "dailySummary": true,
    "weeklyReport": false,
    "teamUpdates": false
  }
}
```

| Field | Type | Required | Notes |
|---|---|---:|---|
| `fullName` | `string` | yes | Shown as one field in the modal |
| `phone` | `string` | yes | Store in E.164-compatible form if possible |
| `email` | `string` | yes | Must be unique inside org if desired by business rule |
| `dateOfBirth` | `string` | yes | `YYYY-MM-DD` |
| `gender` | `string` | yes | Enum below |
| `address` | `string` | no | Optional free text |
| `departmentId` | `string` | no | Optional for global Add Member, present for department-specific add |
| `userRole` | `string` | yes | Enum below |
| `projectAccess` | `string` | no | Optional selected project id / key |
| `notificationSettings` | `object` | yes | Notification toggles collected in Step 2 |

**Recommended gender enum**

- `male`
- `female`
- `non-binary`
- `prefer-not`

**Recommended role enum**

- `staff`
- `manager`
- `administration`
- `team-lead`

### TeamMemberResponse

```json
{
  "id": "mem-34",
  "fullName": "John Ossai",
  "phone": "+234192090190922",
  "email": "john@afronix.com",
  "dateOfBirth": "1996-03-12",
  "gender": "male",
  "address": "12 Admiralty Way, Lekki, Lagos",
  "departmentId": "dept-2",
  "departmentName": "Engineering",
  "userRole": "manager",
  "projectAccess": "google-marketing-development",
  "notificationSettings": {
    "taskAssignments": true,
    "deadlineReminders": true,
    "dailySummary": true,
    "weeklyReport": false,
    "teamUpdates": false
  },
  "status": "pending_invite",
  "createdAt": "2026-04-06T14:45:00.000Z"
}
```

### POST `/organizations/{orgId}/members`

Creates or invites a new team member.

This is the recommended single endpoint for the Add Member modal.

**Request body**

```json
{
  "fullName": "John Ossai",
  "phone": "+234192090190922",
  "email": "john@afronix.com",
  "dateOfBirth": "1996-03-12",
  "gender": "male",
  "address": "12 Admiralty Way, Lekki, Lagos",
  "departmentId": "dept-2",
  "userRole": "manager",
  "projectAccess": "google-marketing-development",
  "notificationSettings": {
    "taskAssignments": true,
    "deadlineReminders": true,
    "dailySummary": true,
    "weeklyReport": false,
    "teamUpdates": false
  }
}
```

**Validation**

- `fullName`: required, min 2 chars
- `phone`: required, min 6 chars, backend should normalize where possible
- `email`: required, valid email
- `dateOfBirth`: required, `YYYY-MM-DD`
- `gender`: required, one of the allowed enum values
- `address`: optional
- `departmentId`: optional, but if provided must belong to the same organization
- `userRole`: required, one of `staff`, `manager`, `administration`, `team-lead`
- `projectAccess`: optional, if provided should reference a valid project for the same organization
- `notificationSettings.taskAssignments`: required boolean
- `notificationSettings.deadlineReminders`: required boolean
- `notificationSettings.dailySummary`: required boolean
- `notificationSettings.weeklyReport`: required boolean
- `notificationSettings.teamUpdates`: required boolean

**Response 201**

```json
{
  "id": "mem-34",
  "fullName": "John Ossai",
  "phone": "+234192090190922",
  "email": "john@afronix.com",
  "dateOfBirth": "1996-03-12",
  "gender": "male",
  "address": "12 Admiralty Way, Lekki, Lagos",
  "departmentId": "dept-2",
  "departmentName": "Engineering",
  "userRole": "manager",
  "projectAccess": "google-marketing-development",
  "notificationSettings": {
    "taskAssignments": true,
    "deadlineReminders": true,
    "dailySummary": true,
    "weeklyReport": false,
    "teamUpdates": false
  },
  "status": "pending_invite",
  "createdAt": "2026-04-06T14:45:00.000Z"
}
```

### GET `/organizations/{orgId}/departments/{departmentId}/members`

Used for the `View members` action in the department card menu.

**Response 200**

```json
[
  {
    "id": "mem-34",
    "fullName": "John Ossai",
    "phone": "+234192090190922",
    "email": "john@afronix.com",
    "dateOfBirth": "1996-03-12",
    "gender": "male",
    "address": "12 Admiralty Way, Lekki, Lagos",
    "departmentId": "dept-2",
    "departmentName": "Engineering",
    "userRole": "manager",
    "projectAccess": "google-marketing-development",
    "notificationSettings": {
      "taskAssignments": true,
      "deadlineReminders": true,
      "dailySummary": true,
      "weeklyReport": false,
      "teamUpdates": false
    },
    "status": "active",
    "createdAt": "2026-04-06T14:45:00.000Z"
  }
]
```

---

## 4. Recommended Error Statuses

| Status | When |
|---|---|
| `400` | Validation failure |
| `401` | Missing / invalid auth token |
| `403` | User lacks org permission |
| `404` | Org / department / manager not found |
| `409` | Duplicate department or duplicate member email |
| `500` | Unexpected server error |

---

## 5. Frontend Alignment Notes

- The frontend expects the department list payload to already include `manager`, summary counters, and avatar preview data.
- The Add Department modal uses only `name`, `managerId`, and `description`.
- The Add Member modal currently uses:
  - `fullName`
  - `phone`
  - `email`
  - `dateOfBirth`
  - `gender`
  - `address`
  - `userRole`
  - `projectAccess`
  - `notificationSettings`
  - optional `departmentId`
- If the backend prefers invite-based creation, it can still use the same `POST /members` endpoint and return `status: "pending_invite"`.
- If department assignment is required for all members, then the frontend should later be updated to include a department selector when launched from the top-level `Add Member` button.
