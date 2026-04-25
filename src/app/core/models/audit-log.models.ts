/**
 * Audit Log Models
 *
 * Defines the data structures for system activity tracking,
 * compliance records, and audit trails.
 */

export type AuditLogAction =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'VIEW'
  | 'LOGIN'
  | 'LOGOUT'
  | 'EXPORT'
  | 'IMPORT'
  | 'DOWNLOAD'
  | 'UPLOAD'
  | 'SHARE'
  | 'PERMISSION_CHANGE'
  | 'SETTINGS_CHANGE';

export type AuditLogSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: AuditLogAction;
  actor: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  resourceType: string;
  resourceId: string;
  resourceName: string;
  changes?: {
    field: string;
    oldValue: string | null;
    newValue: string | null;
  }[];
  ipAddress: string;
  userAgent: string;
  status: 'success' | 'failure';
  errorMessage?: string;
  severity: AuditLogSeverity;
  metadata?: Record<string, unknown>;
}

export interface AuditLogFilter {
  action?: AuditLogAction;
  actor?: string;
  resourceType?: string;
  dateFrom?: Date;
  dateTo?: Date;
  severity?: AuditLogSeverity;
  status?: 'success' | 'failure';
}

export interface AuditLogResponse {
  entries: AuditLogEntry[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}
