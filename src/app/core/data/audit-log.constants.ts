/**
 * Audit Log Constants
 *
 * Centralized configuration for audit log filters and display options.
 * All filter options and their mappings are defined here for maintainability.
 */

export const AUDIT_LOG_STATUS_OPTIONS = [
  { label: 'Success', value: 'success' },
  { label: 'Failure', value: 'failure' },
];

export const AUDIT_LOG_SEVERITY_OPTIONS = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
  { label: 'Critical', value: 'critical' },
];

export const AUDIT_LOG_ACTIONS = [
  'CREATE',
  'UPDATE',
  'DELETE',
  'VIEW',
  'LOGIN',
  'LOGOUT',
  'EXPORT',
  'IMPORT',
  'DOWNLOAD',
  'UPLOAD',
  'SHARE',
  'PERMISSION_CHANGE',
  'SETTINGS_CHANGE',
];

export const AUDIT_LOG_RESOURCE_TYPES = [
  'User',
  'Project',
  'Task',
  'Team',
  'Department',
  'Settings',
  'Integration',
  'API Key',
];

export const AUDIT_LOG_ACTION_COLOR_MAP: Record<string, string> = {
  DELETE: 'bg-rose-50 text-rose-700',
  CREATE: 'bg-emerald-50 text-emerald-700',
  UPDATE: 'bg-blue-50 text-blue-700',
  LOGIN: 'bg-slate-50 text-slate-700',
  LOGOUT: 'bg-slate-50 text-slate-700',
};

export const AUDIT_LOG_SEVERITY_COLOR_MAP: Record<string, string> = {
  critical: 'bg-rose-50 text-rose-700',
  high: 'bg-orange-50 text-orange-700',
  medium: 'bg-amber-50 text-amber-700',
  low: 'bg-slate-50 text-slate-600',
};

export const AUDIT_LOG_STATUS_COLOR_MAP: Record<string, string> = {
  success: 'bg-emerald-50 text-emerald-700',
  failure: 'bg-rose-50 text-rose-700',
};

export const DEFAULT_PAGE_SIZE = 20;
