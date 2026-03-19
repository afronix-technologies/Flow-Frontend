# Wazi Features & Navigation Mapping

This document aligns the features and navigations identified in the `UX RESEARCH FOR WAZI.docx` document with the existing `backend-sidebar-navigation-spec.md` in the current codebase. It identifies what is currently "Known" (already in our spec) and what is "Unknown" (new requirements).

## 1. Features Mapping

### Module 1: Time Tracking
| UX Research Feature | Current Codebase Status | Existing Feature Key (if applicable) | Notes |
|---------------------|-------------------------|--------------------------------------|-------|
| Start/Stop Timer | **Known** | `start_stop_timer` | |
| Manual Time Entry | **Known** | `manual_time_entry` | |
| Offline Time Logging| **Unknown** | - | New architecture/feature requirement. |
| Daily Time Summary | **Unknown** | - | Mentioned as reporting, needs a dedicated dashboard component or feature toggle. |
| Project/Task Time Allocation | **Known** | `basic_project_assignment` | |

### Module 2: Task Management
| UX Research Feature | Current Codebase Status | Existing Feature Key (if applicable) | Notes |
|---------------------|-------------------------|--------------------------------------|-------|
| Create/Assign Tasks | **Known** | `project_task_management` | |
| Task Status (To Do, In Progress, Done) | **Known** | `project_task_management` | Inherent to task routing. |
| My Tasks View | **Known** | `project_task_management` | Role-based override changes 'Task Management' to 'My Tasks'. |
| Task Priority | **Known** | `deadlines_priorities` | |
| Task Comments | **Unknown** | - | Communication layer missing in current spec features. |

### Module 3: Project Management
| UX Research Feature | Current Codebase Status | Existing Feature Key (if applicable) | Notes |
|---------------------|-------------------------|--------------------------------------|-------|
| Create Projects / Dashboard | **Known** | `project_task_management` | |
| Team Assignment | **Known** | `team_collaboration` | |
| Project Status | **Known** | `project_task_management` | |
| Simple Budget Tracking | **Unknown** | - | Major new feature missing in current specifications. |

### Module 4: Reporting
| UX Research Feature | Current Codebase Status | Existing Feature Key (if applicable) | Notes |
|---------------------|-------------------------|--------------------------------------|-------|
| Weekly Time Report | **Known** | `weekly_monthly_reports` | |
| Project Status Report | **Known** | `weekly_monthly_reports` | |
| Staff Performance Summary| **Known** | `performance_insights` | |
| Export to PDF/Excel | **Unknown** | - | Functional requirement missing in reporting tools. |
| Automated Email Reports | **Unknown** | - | Backend cron/automation feature missing. |

### Module 5: User Management
| UX Research Feature | Current Codebase Status | Existing Feature Key (if applicable) | Notes |
|---------------------|-------------------------|--------------------------------------|-------|
| User Accounts & Roles | **Known** | N/A (Core) | Implicit in backend schema and role mappings. |
| Team/Dept Structure | **Known** | `team_collaboration` | |
| Permissions Management| **Unknown** | - | Basic roles exist, but granular permissions might be needed. |
| User Invitation (SMS/WhatsApp) | **Unknown** | - | Currently implicit, but SMS/WhatsApp invitation is a specific new requirement. |

---

## 2. Navigation Structure Mapping

The UX research calls for specific Web App (Manager/Admin) navigation structures. Here is how they align with our current `navigation_items` database seed.

### Dashboard
*   **UX Doc Requirement:** Overview, My Tasks, Team Activity, Notifications
*   **Current Codebase Status:** **Known/Partial**. We have `dashboard`, `projects > tasks` (My Tasks for members), and `notifications`.
*   **Missing/Unknown:** We may need specific sub-routes for `dashboard/team-activity`.

### Projects
*   **UX Doc Requirement:** All Projects, Active, On Hold, Completed, New Project
*   **Current Codebase Status:** **Unknown/Partial**. Currently, we only route to `/dashboard/projects/tasks` and `/dashboard/projects/calendar`.
*   **Missing/Unknown:** We need project lifecycle views (`/dashboard/projects/active`, `/dashboard/projects/on-hold`, `/dashboard/projects/completed`) as sidebar children or tabs within the Project Dashboard.

### Team
*   **UX Doc Requirement:** All Members, By Department, Attendance, Performance, Add Member
*   **Current Codebase Status:** **Known**. We map well with `teams > employees`, `teams > departments`, and `reports > performance`, `time-tracking > attendance`.
*   **Missing/Unknown:** "Add Member" as a quick-action or nested route might be needed, rather than just a button on the employees page.

### Reports
*   **UX Doc Requirement:** Time Reports (Weekly/Monthly/By Project/By Staff), Project Reports (Status/Budget/Task Completion), Performance Reports, Schedule Report, Export Data
*   **Current Codebase Status:** **Known/Partial**. We have `reports > analytics`, `reports > documents`, `reports > performance`. 
*   **Missing/Unknown:** The current structure is very generic ("Analytics"). We lack the specific reporting drill-downs like `Budget Analysis`, `By Staff`, `By Project`, `Schedule Report`, and `Export Data` links in the sidebar or as sub-tabs.

### Mobile App Navigation (Staff Primary Interface)
*   **UX Doc Requirement:** Bottom Navigation Tabs: Home, Tasks, Timer, Stats, Me.
*   **Current Codebase Status:** **Unknown**. Current specifications focus entirely on the Web App Left Sidebar (`navigation_items`). A mobile-specific interface map doesn't exist yet in the backend spec.

## Next Steps to Align Codebase:
1. Update `backend-sidebar-navigation-spec.md` with new feature toggles like `offline_mode`, `budget_tracking`, `task_comments`, and `automated_reports`.
2. Expand the `navigation_items` seed to include granular project status views (Active, Completed) and specific reporting views (Budget Analysis, Scheduling).
3. Draft a matching mobile-navigation schema for the Bottom Navigation.
