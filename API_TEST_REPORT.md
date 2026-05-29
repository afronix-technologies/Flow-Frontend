# API Endpoint Test Report
**Base URL:** `https://devflow.afronix.com:8443/api/v1`  
**Tested:** 2026-05-29  
**Account:** john.ossai@energy-mrc.com  
**Organization:** JohnTech (`b61958a2-aa2c-4be5-b2a3-3e96d523e680`)  
**Role:** admin

---

## Summary

| Category       | Total | ✅ Pass | ❌ Fail |
|----------------|-------|---------|---------|
| Auth           | 1     | 1       | 0       |
| Projects       | 6     | 6       | 0       |
| Tasks          | 4     | 4       | 0       |
| Team/Depts     | 7     | 0       | 7       |
| User Profile   | 2     | 0       | 2       |
| **TOTAL**      | **20**| **11**  | **9**   |

---

## Auth

| # | Method | Endpoint | Status | Result | Notes |
|---|--------|----------|--------|--------|-------|
| 1 | POST | `/auth/login` | **201** | ✅ Pass | Returns `accessToken`, `refreshToken`, `sessionId`, `user`, `organization` |

---

## Projects

| # | Method | Endpoint | Status | Result | Notes |
|---|--------|----------|--------|--------|-------|
| 2 | GET | `/organizations/:orgId/projects` | **200** | ✅ Pass | Returns array of projects |
| 3 | GET | `/organizations/:orgId/projects/:id` | **200** | ✅ Pass | Returns single project with `tasks: []` |
| 4 | GET | `/organizations/:orgId/projects/stats` | **200** | ✅ Pass | Returns totals by status, health, category |
| 5 | POST | `/organizations/:orgId/projects` | **201** | ✅ Pass | Creates project — **`projectCode` is required** |
| 6 | PATCH | `/organizations/:orgId/projects/:id` | **200** | ✅ Pass | Updates project fields |
| 7 | DELETE | `/organizations/:orgId/projects/:id` | **204** | ✅ Pass | Deletes project, returns no body |

### Known Issue — POST /projects
The frontend `create-project` form does **not** include `projectCode` in the payload (see [project.repository.ts](src/app/core/services/projects/project.repository.ts:119)).  
The backend requires `projectCode` as a non-empty string.  
**Without it:** `400 Bad Request — "projectCode should not be empty"`.  
Action required: add `projectCode` to the create-project form and DTO.

---

## Tasks (nested under Projects)

| # | Method | Endpoint | Status | Result | Notes |
|---|--------|----------|--------|--------|-------|
| 8 | GET | `/organizations/:orgId/projects/:projId/tasks` | **200** | ✅ Pass | Returns array (empty if no tasks) |
| 9 | POST | `/organizations/:orgId/projects/:projId/tasks` | **201** | ✅ Pass | Creates task with `title`, `status`, `priority` |
| 10 | PATCH | `/organizations/:orgId/projects/:projId/tasks/:taskId` | **200** | ✅ Pass | Updates task fields |
| 11 | DELETE | `/organizations/:orgId/projects/:projId/tasks/:taskId` | **204** | ✅ Pass | Deletes task, returns no body |

---

## Team / Departments

| # | Method | Endpoint | Status | Result | Notes |
|---|--------|----------|--------|--------|-------|
| 12 | GET | `/organizations/:orgId/departments` | **404** | ❌ Fail | Route does not exist on backend |
| 13 | GET | `/organizations/:orgId/department-managers` | **404** | ❌ Fail | Route does not exist on backend |
| 14 | POST | `/organizations/:orgId/departments` | **404** | ❌ Fail | Route does not exist on backend |
| 15 | PATCH | `/organizations/:orgId/departments/:id/status` | **404** | ❌ Fail | Route does not exist on backend |
| 16 | GET | `/organizations/:orgId/departments/:id/members` | **404** | ❌ Fail | Route does not exist on backend |
| 17 | POST | `/organizations/:orgId/members` | **404** | ❌ Fail | Route does not exist on backend |
| 18 | GET | `/organizations/:orgId/teams` | **404** | ❌ Fail | Route does not exist on backend |

### Analysis
All team/department endpoints return `404 Not Found` — the backend has **not implemented** these routes yet.  
Frontend service: [team-management.repository.ts](src/app/core/services/teams/team-management.repository.ts)  
All 6 methods in `ApiTeamManagementRepository` will fail at runtime.

---

## User Profile

| # | Method | Endpoint | Status | Result | Notes |
|---|--------|----------|--------|--------|-------|
| 19 | GET | `/users/me` | **401** | ❌ Fail | `Invalid or expired session` |
| 20 | GET | `/users/organizations` | **401** | ❌ Fail | `Invalid or expired session` |

### Analysis
These routes return **401** even with a valid JWT that works on project endpoints.  
The backend appears to use **session-based validation** (not just JWT) for `/users/*` routes.  
The project/org-scoped routes (`/organizations/:orgId/...`) only check the JWT claim, while `/users/*` also validates the session server-side.  
This suggests the session record is not being persisted or looked up correctly in the dev environment.  
The frontend sends `withCredentials: true` (see [auth.interceptor.ts](src/app/core/auth.interceptor.ts:26)) — but from a CLI/curl context there are no browser cookies.  
**In the running app** this may work if the session cookie is properly set. Needs browser-level testing to confirm.

---

## Action Items

| Priority | Issue | File to Fix |
|----------|-------|-------------|
| 🔴 High | All team/dept endpoints return 404 — backend not implemented | Backend team |
| 🔴 High | `/users/me` and `/users/organizations` return 401 — session validation issue | Backend team |
| 🟡 Medium | `createProject` payload missing `projectCode` — will always fail | [create-page.ts](src/app/features/dashboard/projects/create-page/create-page.ts) |
| 🟢 Low | `POST /projects` first attempt returned 400 (missing projectCode) — validated correct behavior | None — by design |

---

## Passing Endpoints (Quick Reference)

```
POST   /api/v1/auth/login                                         201
GET    /api/v1/organizations/:orgId/projects                      200
GET    /api/v1/organizations/:orgId/projects/stats                200
GET    /api/v1/organizations/:orgId/projects/:id                  200
POST   /api/v1/organizations/:orgId/projects                      201 (requires projectCode)
PATCH  /api/v1/organizations/:orgId/projects/:id                  200
DELETE /api/v1/organizations/:orgId/projects/:id                  204
GET    /api/v1/organizations/:orgId/projects/:id/tasks            200
POST   /api/v1/organizations/:orgId/projects/:id/tasks            201
PATCH  /api/v1/organizations/:orgId/projects/:id/tasks/:taskId    200
DELETE /api/v1/organizations/:orgId/projects/:id/tasks/:taskId    204
```

## Failing Endpoints (Quick Reference)

```
GET    /api/v1/users/me                                                    401 Invalid session
GET    /api/v1/users/organizations                                          401 Invalid session
GET    /api/v1/organizations/:orgId/departments                             404 Not Found
GET    /api/v1/organizations/:orgId/department-managers                     404 Not Found
POST   /api/v1/organizations/:orgId/departments                             404 Not Found
PATCH  /api/v1/organizations/:orgId/departments/:id/status                  404 Not Found
GET    /api/v1/organizations/:orgId/departments/:id/members                 404 Not Found
POST   /api/v1/organizations/:orgId/members                                 404 Not Found
GET    /api/v1/organizations/:orgId/teams                                   404 Not Found
```
