export interface AccessLog {
  id: string;
  timestamp: string;
  applicationName: string;
  accessType: 'read' | 'write' | 'delete';
  dataCategory?: string;
  ipAddress: string;
  status: 'success' | 'denied';
  changedFields?: string[];
}

export interface ThirdPartyApp {
  id: string;
  appId: string;
  name: string;
  logo?: string;
  accessLevel: 'read' | 'write' | 'admin';
  scope?: string[];
  authorizedAt: string;
  lastAccessedAt?: string | null;
  expiresAt?: string | null;
}

export interface ExportStatus {
  id: string;
  status: 'pending' | 'processing' | 'ready' | 'expired' | 'failed';
  createdAt: string;
  downloadUrl?: string;
  fileSize?: number;
  format?: 'csv' | 'json';
  expiresAt?: string;
}

export interface AccessLogsResponse {
  logs: AccessLog[];
  total: number;
}

export interface DataExportStatusResponse {
  lastExportDate: string | null;
  exports: ExportStatus[];
}

export interface AccessLogsOptions {
  page?: number;
  pageSize?: number;
}

export interface ConsentSettings {
  marketing: boolean;
  analytics: boolean;
  thirdPartySharing: boolean;
  profilingForPersonalization: boolean;
  updatedAt?: string;
}
