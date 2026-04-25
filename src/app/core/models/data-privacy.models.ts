export interface AccessLog {
  id: string;
  timestamp: string;
  applicationName: string;
  accessType: 'read' | 'write' | 'admin';
  ipAddress: string;
  status: 'active' | 'pending' | 'revoked';
}

export interface ThirdPartyApp {
  id: string;
  name: string;
  logo?: string;
  accessLevel: 'read' | 'write' | 'admin';
  authorizedAt: string;
}

export interface ExportStatus {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: string;
  downloadUrl?: string;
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
