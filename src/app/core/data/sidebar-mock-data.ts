/**
 * Sidebar Mock Data
 *
 * Placeholder navigation configurations for each user role.
 * These mock objects implement the `SidebarConfig` interface and will be
 * replaced by real backend data once the endpoint is available.
 *
 * To swap in real data:
 * 1. Build the backend endpoint that returns `SidebarConfig`
 * 2. Update `SidebarService.getNavigation()` to call the endpoint
 * 3. Delete this file
 */

import { SidebarConfig } from '@core/models/sidebar.models';

// =============================================================================
// ADMIN SIDEBAR CONFIGURATION
// =============================================================================

export const ADMIN_SIDEBAR_CONFIG: SidebarConfig = {
  role: 'admin',
  navigation: [
    {
      key: 'dashboard',
      label: 'Dashboard',
      route: '/dashboard',
    },
    {
      key: 'teams',
      label: 'Teams',
      children: [
        { key: 'general', label: 'General', route: '/dashboard/teams/general' },
        { key: 'work-policies', label: 'Work Policies', route: '/dashboard/teams/work-policies' },
        { key: 'features', label: 'Features', route: '/dashboard/teams/features' },
        { key: 'privacy', label: 'Privacy', route: '/dashboard/teams/privacy' },
      ],
    },
    {
      key: 'projects',
      label: 'Projects',
      route: '/dashboard/projects',
      children: [
        { key: 'overview', label: 'Overview', route: '/dashboard/projects/overview' },
        { key: 'task-management', label: 'Task Management', route: '/dashboard/projects/tasks' },
        { key: 'calendar', label: 'Calendar', route: '/dashboard/projects/calendar' },
        { key: 'reports', label: 'Reports', route: '/dashboard/projects/reports' },
      ],
    },
    {
      key: 'reports',
      label: 'Reports',
      route: '/dashboard/reports',
      children: [
        { key: 'analytics', label: 'Analytics', route: '/dashboard/reports/analytics' },
        { key: 'documents', label: 'Documents', route: '/dashboard/reports/documents' },
      ],
    },
    {
      key: 'time-tracking',
      label: 'Time Tracking',
      route: '/dashboard/time-tracking',
      children: [
        { key: 'summary', label: 'Summary', route: '/dashboard/time-tracking/summary' },
        {
          key: 'quick-actions',
          label: 'Quick Actions',
          route: '/dashboard/time-tracking/quick-actions',
        },
        {
          key: 'upcoming-deadlines',
          label: 'Upcoming Deadlines',
          route: '/dashboard/time-tracking/upcoming-deadlines',
        },
      ],
    },
    {
      key: 'payroll',
      label: 'Payroll',
      route: '/dashboard/payroll',
    },
    {
      key: 'notifications',
      label: 'Notifications',
      route: '/dashboard/notifications',
      children: [
        {
          key: 'announcements',
          label: 'Announcements',
          route: '/dashboard/notifications/announcements',
        },
      ],
    },
    {
      key: 'settings',
      label: 'Settings',
      children: [
        { key: 'general', label: 'General', route: '/dashboard/settings/general' },
        {
          key: 'work-policies',
          label: 'Work Policies',
          route: '/dashboard/settings/work-policies',
        },
        { key: 'features', label: 'Features', route: '/dashboard/settings/features' },
        { key: 'privacy', label: 'Privacy', route: '/dashboard/settings/privacy' },
        { key: 'billing', label: 'Billing', route: '/dashboard/settings/billing' },
        { key: 'configurations', label: 'Configurations', route: '/dashboard/settings/configurations' },
        { key: 'notifications', label: 'Notifications', route: '/dashboard/settings/notifications' },
        { key: 'integrations', label: 'Integrations', route: '/dashboard/settings/integrations' },
        { key: 'audit-log', label: 'Audit Log', route: '/dashboard/settings/audit-log' },
        { key: 'api-keys', label: 'API Keys', route: '/dashboard/settings/api-keys' },
        { key: 'security', label: 'Security', route: '/dashboard/settings/security' },
        { key: 'data-privacy', label: 'Data & Privacy', route: '/dashboard/settings/data-privacy' },
      ],
    },
    {
      key: 'sync',
      label: 'Sync',
      route: '/dashboard/sync',
    },
  ],
};

// =============================================================================
// HRM EMPLOYEE SIDEBAR CONFIGURATION
// =============================================================================

export const HRM_EMPLOYEE_SIDEBAR_CONFIG: SidebarConfig = {
  role: 'hrm_employee',
  navigation: [
    {
      key: 'dashboard',
      label: 'Dashboard',
      route: '/dashboard',
    },
    {
      key: 'time-tracking',
      label: 'Time Tracking',
      route: '/dashboard/time-tracking',
      children: [
        { key: 'summary', label: 'Summary', route: '/dashboard/time-tracking/summary' },
        {
          key: 'quick-actions',
          label: 'Quick Actions',
          route: '/dashboard/time-tracking/quick-actions',
        },
        {
          key: 'upcoming-deadlines',
          label: 'Upcoming Deadlines',
          route: '/dashboard/time-tracking/upcoming-deadlines',
        },
      ],
    },
    {
      key: 'projects',
      label: 'Projects',
      route: '/dashboard/projects',
      children: [
        { key: 'overview', label: 'Overview', route: '/dashboard/projects/overview' },
        { key: 'task-management', label: 'My Tasks', route: '/dashboard/projects/tasks' },
        { key: 'calendar', label: 'Calendar', route: '/dashboard/projects/calendar' },
      ],
    },
    {
      key: 'reports',
      label: 'Reports',
      route: '/dashboard/reports',
    },
    {
      key: 'notifications',
      label: 'Notifications',
      route: '/dashboard/notifications',
    },
    {
      key: 'settings',
      label: 'Settings',
      route: '/dashboard/settings',
      children: [{ key: 'general', label: 'Profile', route: '/dashboard/settings/profile' }],
    },
  ],
};

// =============================================================================
// MANAGEMENT SIDEBAR CONFIGURATION
// =============================================================================

export const MANAGEMENT_SIDEBAR_CONFIG: SidebarConfig = {
  role: 'management',
  navigation: [
    {
      key: 'dashboard',
      label: 'Dashboard',
      route: '/dashboard',
    },
    {
      key: 'teams',
      label: 'Teams',
      children: [
        { key: 'employees', label: 'Employees', route: '/dashboard/teams/employees' },
        { key: 'departments', label: 'Departments', route: '/dashboard/teams/departments' },
      ],
    },
    {
      key: 'projects',
      label: 'Projects',
      route: '/dashboard/projects',
      children: [
        { key: 'overview', label: 'Overview', route: '/dashboard/projects/overview' },
        { key: 'task-management', label: 'Task Management', route: '/dashboard/projects/tasks' },
        { key: 'calendar', label: 'Calendar', route: '/dashboard/projects/calendar' },
        { key: 'reports', label: 'Reports', route: '/dashboard/projects/reports' },
      ],
    },
    {
      key: 'reports',
      label: 'Reports',
      route: '/dashboard/reports',
      children: [
        { key: 'analytics', label: 'Analytics', route: '/dashboard/reports/analytics' },
        { key: 'performance', label: 'Performance', route: '/dashboard/reports/performance' },
      ],
    },
    {
      key: 'time-tracking',
      label: 'Time Tracking',
      route: '/dashboard/time-tracking',
      children: [
        { key: 'summary', label: 'Summary', route: '/dashboard/time-tracking/summary' },
        {
          key: 'quick-actions',
          label: 'Quick Actions',
          route: '/dashboard/time-tracking/quick-actions',
        },
        {
          key: 'upcoming-deadlines',
          label: 'Upcoming Deadlines',
          route: '/dashboard/time-tracking/upcoming-deadlines',
        },
      ],
    },
    {
      key: 'notifications',
      label: 'Notifications',
      route: '/dashboard/notifications',
      children: [
        {
          key: 'announcements',
          label: 'Announcements',
          route: '/dashboard/notifications/announcements',
        },
      ],
    },
    {
      key: 'settings',
      label: 'Settings',
      children: [
        { key: 'general', label: 'General', route: '/dashboard/settings/general' },
        {
          key: 'work-policies',
          label: 'Work Policies',
          route: '/dashboard/settings/work-policies',
        },
        { key: 'privacy', label: 'Privacy', route: '/dashboard/settings/privacy' },
      ],
    },
    {
      key: 'sync',
      label: 'Sync',
      route: '/dashboard/sync',
    },
  ],
};

/**
 * Resolves the appropriate sidebar config for a given user role.
 *
 * @param role - The user's role string (e.g. 'ADMIN', 'MEMBER', etc.)
 * @returns The matching `SidebarConfig`, defaults to HRM employee config
 */
export function getSidebarConfigByRole(role: string): SidebarConfig {
  const normalised = role.toLowerCase();

  if (normalised.includes('admin') || normalised.includes('owner')) {
    return ADMIN_SIDEBAR_CONFIG;
  }
  if (normalised.includes('management') || normalised.includes('manager')) {
    return MANAGEMENT_SIDEBAR_CONFIG;
  }

  // Default fallback for regular employees
  return HRM_EMPLOYEE_SIDEBAR_CONFIG;
}
