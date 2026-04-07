// ─────────────────────────────────────────────────────────────
// Role names — kept in sync with the API's role.name field
// ─────────────────────────────────────────────────────────────
export type RoleName = 'admin' | 'hr' | 'manager' | 'employee';

// ─────────────────────────────────────────────────────────────
// Granular capability flags
// ─────────────────────────────────────────────────────────────
export interface RoleCapabilities {
  // ── Time tracking ──────────────────────────────────────────
  /** Can log and track their own time entries */
  trackOwnTime: boolean;
  /** Can view time entries logged by their direct reports */
  viewTeamTime: boolean;
  /** Can view time entries across the entire organisation */
  viewOrgTime: boolean;
  /** Can approve or reject submitted timesheets */
  approveTimesheets: boolean;
  /** Can export timesheet reports (CSV / PDF) */
  exportTimesheets: boolean;

  // ── Attendance ─────────────────────────────────────────────
  /** Can see who on their team is clocked in right now */
  viewTeamAttendance: boolean;
  /** Can see org-wide clock-in / clock-out status */
  viewOrgAttendance: boolean;
  /** Can flag leave-vs-logged-time conflicts */
  flagAttendanceConflicts: boolean;

  // ── Projects ───────────────────────────────────────────────
  /** Can create, edit, and archive projects */
  manageProjects: boolean;
  /** Can assign employees to projects */
  assignToProjects: boolean;
  /** Can view project health and activity reports */
  viewProjectReports: boolean;

  // ── Team management ────────────────────────────────────────
  /** Can invite, deactivate, or manage users in the org */
  manageUsers: boolean;
  /** Can create and restructure departments / teams */
  manageDepartments: boolean;

  // ── Reports & analytics ────────────────────────────────────
  /** Can view their own personal reports */
  viewOwnReports: boolean;
  /** Can view aggregated reports for their team */
  viewTeamReports: boolean;
  /** Can view org-wide analytics and productivity metrics */
  viewOrgReports: boolean;
  /** Can view billable hours and client billing summaries */
  viewBillingSummary: boolean;

  // ── Settings ───────────────────────────────────────────────
  /** Can change org-level settings (workspace, holidays, etc.) */
  manageOrgSettings: boolean;
  /** Can configure roles, permissions and feature flags */
  manageRolesAndPermissions: boolean;
}

// ─────────────────────────────────────────────────────────────
// Summary page layout config per role
// ─────────────────────────────────────────────────────────────
export type MetricSet = 'personal' | 'team' | 'org';

export interface SummaryPageConfig {
  /** Which set of metric cards to display */
  metricSet: MetricSet;
  /** Show a live panel of team members currently clocked in */
  showTeamLivePanel: boolean;
  /** Show pending timesheet approval queue */
  showPendingApprovals: boolean;
  /** Show org-wide attendance snapshot */
  showAttendanceSnapshot: boolean;
  /** Show billable hours / billing summary section */
  showBillingSummary: boolean;
  /** Show overtime / compliance alerts */
  showComplianceAlerts: boolean;
  /** Show project health widget */
  showProjectHealth: boolean;
  /** Show org-wide billable vs non-billable productivity summary */
  showOrgProductivityMetrics: boolean;
  /** Show quick actions for staffing projects */
  showUserManagementShortcuts: boolean;
}

// ─────────────────────────────────────────────────────────────
// Full role definition
// ─────────────────────────────────────────────────────────────
export interface RoleDefinition {
  name: RoleName;
  displayName: string;
  description: string;
  /**
   * Hierarchy level — higher number = broader access.
   * Useful for "can this role act on behalf of that role?" checks.
   */
  level: 1 | 2 | 3 | 4;
  capabilities: RoleCapabilities;
  summaryPage: SummaryPageConfig;
}
