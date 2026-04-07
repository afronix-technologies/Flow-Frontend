import { RoleDefinition, RoleName } from './role.types';

// ─────────────────────────────────────────────────────────────
// Role dictionary — single source of truth for all role config
// ─────────────────────────────────────────────────────────────
export const ROLE_DICTIONARY: Readonly<Record<RoleName, RoleDefinition>> = {

  // ── Employee ───────────────────────────────────────────────
  employee: {
    name: 'employee',
    displayName: 'Employee',
    description: 'Can track their own time and view personal reports.',
    level: 1,
    capabilities: {
      trackOwnTime:              true,
      viewTeamTime:              false,
      viewOrgTime:               false,
      approveTimesheets:         false,
      exportTimesheets:          false,

      viewTeamAttendance:        false,
      viewOrgAttendance:         false,
      flagAttendanceConflicts:   false,

      manageProjects:            false,
      assignToProjects:          false,
      viewProjectReports:        false,

      manageUsers:               false,
      manageDepartments:         false,

      viewOwnReports:            true,
      viewTeamReports:           false,
      viewOrgReports:            false,
      viewBillingSummary:        false,

      manageOrgSettings:         false,
      manageRolesAndPermissions: false,
    },
    summaryPage: {
      metricSet:              'personal',
      showTeamLivePanel:      false,
      showPendingApprovals:   false,
      showAttendanceSnapshot: false,
      showBillingSummary:     false,
      showComplianceAlerts:   false,
      showProjectHealth:      false,
      showOrgProductivityMetrics: false,
      showUserManagementShortcuts: false,
    },
  },

  // ── Manager ────────────────────────────────────────────────
  manager: {
    name: 'manager',
    displayName: 'Manager',
    description: 'Oversees a team, approves timesheets, and tracks team productivity.',
    level: 2,
    capabilities: {
      trackOwnTime:              true,
      viewTeamTime:              true,
      viewOrgTime:               false,
      approveTimesheets:         true,
      exportTimesheets:          true,

      viewTeamAttendance:        true,
      viewOrgAttendance:         false,
      flagAttendanceConflicts:   false,

      manageProjects:            false,
      assignToProjects:          true,
      viewProjectReports:        true,

      manageUsers:               false,
      manageDepartments:         false,

      viewOwnReports:            true,
      viewTeamReports:           true,
      viewOrgReports:            false,
      viewBillingSummary:        true,

      manageOrgSettings:         false,
      manageRolesAndPermissions: false,
    },
    summaryPage: {
      metricSet:              'team',
      showTeamLivePanel:      true,
      showPendingApprovals:   true,
      showAttendanceSnapshot: false,
      showBillingSummary:     true,
      showComplianceAlerts:   true,
      showProjectHealth:      true,
      showOrgProductivityMetrics: false,
      showUserManagementShortcuts: false,
    },
  },

  // ── HR ─────────────────────────────────────────────────────
  hr: {
    name: 'hr',
    displayName: 'HR',
    description: 'Monitors org-wide attendance, leave, and workforce compliance.',
    level: 3,
    capabilities: {
      trackOwnTime:              true,
      viewTeamTime:              true,
      viewOrgTime:               true,
      approveTimesheets:         true,
      exportTimesheets:          true,

      viewTeamAttendance:        true,
      viewOrgAttendance:         true,
      flagAttendanceConflicts:   true,

      manageProjects:            false,
      assignToProjects:          false,
      viewProjectReports:        true,

      manageUsers:               true,
      manageDepartments:         true,

      viewOwnReports:            true,
      viewTeamReports:           true,
      viewOrgReports:            true,
      viewBillingSummary:        false,

      manageOrgSettings:         false,
      manageRolesAndPermissions: false,
    },
    summaryPage: {
      metricSet:              'org',
      showTeamLivePanel:      false,
      showPendingApprovals:   true,
      showAttendanceSnapshot: true,
      showBillingSummary:     false,
      showComplianceAlerts:   true,
      showProjectHealth:      false,
      showOrgProductivityMetrics: false,
      showUserManagementShortcuts: false,
    },
  },

  // ── Admin ──────────────────────────────────────────────────
  admin: {
    name: 'admin',
    displayName: 'Admin',
    description: 'Full access — manages users, settings, billing, and all org data.',
    level: 4,
    capabilities: {
      trackOwnTime:              true,
      viewTeamTime:              true,
      viewOrgTime:               true,
      approveTimesheets:         true,
      exportTimesheets:          true,

      viewTeamAttendance:        true,
      viewOrgAttendance:         true,
      flagAttendanceConflicts:   true,

      manageProjects:            true,
      assignToProjects:          true,
      viewProjectReports:        true,

      manageUsers:               true,
      manageDepartments:         true,

      viewOwnReports:            true,
      viewTeamReports:           true,
      viewOrgReports:            true,
      viewBillingSummary:        true,

      manageOrgSettings:         true,
      manageRolesAndPermissions: true,
    },
    summaryPage: {
      metricSet:              'org',
      showTeamLivePanel:      true,
      showPendingApprovals:   true,
      showAttendanceSnapshot: true,
      showBillingSummary:     true,
      showComplianceAlerts:   true,
      showProjectHealth:      true,
      showOrgProductivityMetrics: true,
      showUserManagementShortcuts: true,
    },
  },

};
