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
  organizationId: string;
  userId: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorEmail: string;
  actorType: string;
  action: AuditLogAction;
  resourceType: string;
  resourceId: string;
  resourceName: string;
  changes?: {
    field: string;
    oldValue: string | null;
    newValue: string | null;
  }[] | null;
  ipAddress: string;
  userAgent: string;
  status: 'success' | 'failure';
  errorMessage?: string;
  severity: AuditLogSeverity;
  description: string;
  metadata?: Record<string, unknown> | null;
  retentionUntil: string;
  createdAt: string;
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
