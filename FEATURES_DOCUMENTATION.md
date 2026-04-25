# Audit Log & Data Privacy Features - Backend Implementation Guide

## Table of Contents
1. [Overview](#overview)
2. [Audit Log Feature](#audit-log-feature)
3. [Data Privacy Feature](#data-privacy-feature)
4. [Database Schema](#database-schema)
5. [API Endpoints](#api-endpoints)
6. [Business Logic](#business-logic)
7. [Security & Compliance](#security--compliance)
8. [Integration Points](#integration-points)

---

## Overview

This document provides comprehensive guidance for implementing two critical features for the Afronix Wazi platform:

### 1. **Audit Log System**
A comprehensive system for tracking all system activities, user actions, and security events with filtering, pagination, and export capabilities.

### 2. **Data Privacy Management**
A complete privacy control system allowing users to manage their personal data, request exports/deletions, monitor third-party access, and view access activity.

Both features are required for GDPR compliance, regulatory requirements, and security auditing.

---

## Audit Log Feature

### Purpose
The Audit Log system tracks all significant activities within the platform, enabling:
- Security event monitoring and investigation
- Compliance auditing (SOC 2, GDPR, HIPAA)
- User activity tracking
- System health monitoring
- Regulatory requirement fulfillment

### Data Model

```
AuditLogEntry {
  id: string (UUID)
  timestamp: datetime (UTC, indexed)
  organizationId: string (UUID, indexed)
  userId: string (UUID, indexed)
  actor: {
    id: string
    name: string
    email: string
    type: "user" | "system" | "api" (enum)
  }
  action: string (enum: CREATE, UPDATE, DELETE, LOGIN, LOGOUT, EXPORT, IMPORT, DOWNLOAD, UPLOAD, SHARE, PERMISSION_CHANGE, SETTINGS_CHANGE)
  resourceType: string (enum: User, Project, Task, Team, Department, Settings, Integration, API Key)
  resourceId: string (UUID, nullable - for specific resource references)
  resourceName: string (human-readable name of the resource)
  status: "success" | "failure" (enum, indexed)
  severity: "low" | "medium" | "high" | "critical" (enum, indexed)
  description: string (optional, detailed description of the action)
  changes: {
    before?: Record<string, any> (previous values, optional)
    after?: Record<string, any> (new values, optional)
  } (JSON field)
  ipAddress: string (IPv4 or IPv6, indexed)
  userAgent: string (browser/client information)
  metadata: Record<string, any> (JSON field for additional context)
  retentionUntil: datetime (for compliance/deletion)
}
```

### Key Fields Explanation

| Field | Purpose | Notes |
|-------|---------|-------|
| `id` | Unique identifier | Must be immutable, use UUID v4 |
| `timestamp` | When action occurred | Always UTC, required for chronological ordering |
| `organizationId` | Data isolation | Multi-tenant requirement |
| `actor` | Who performed the action | Can be user, system, or API token |
| `action` | Type of activity | Enum for consistent filtering |
| `resourceType` | What was affected | Enum for consistent categorization |
| `status` | Success/Failure | Critical for security analysis |
| `severity` | Impact level | Used for alerting and escalation |
| `changes` | What changed | Store before/after for audit trails |
| `ipAddress` | Source of request | For security analysis and fraud detection |
| `metadata` | Context data | Flexible JSON for future extensions |
| `retentionUntil` | Data lifecycle | For GDPR right to forget compliance |

### Indexing Strategy
```sql
-- Primary indexes for query performance
CREATE INDEX idx_audit_logs_org_timestamp ON audit_logs(organization_id, timestamp DESC);
CREATE INDEX idx_audit_logs_user_timestamp ON audit_logs(user_id, timestamp DESC);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_resource_type ON audit_logs(resource_type);
CREATE INDEX idx_audit_logs_status ON audit_logs(status);
CREATE INDEX idx_audit_logs_severity ON audit_logs(severity);

-- Composite indexes for common queries
CREATE INDEX idx_audit_logs_filters ON audit_logs(
  organization_id, 
  timestamp DESC, 
  action, 
  status, 
  severity
);
```

### API Endpoints

#### 1. GET /api/v1/audit-logs
**Purpose**: Retrieve paginated audit log entries with filtering

**Query Parameters**:
```
page: number (default: 1, minimum: 1)
pageSize: number (default: 20, minimum: 1, maximum: 500)
action: string (optional, exact match)
resourceType: string (optional, exact match)
status: "success" | "failure" (optional)
severity: "low" | "medium" | "high" | "critical" (optional)
actor: string (optional, email or name substring search)
dateFrom: ISO8601 datetime (optional)
dateTo: ISO8601 datetime (optional)
```

**Response**:
```json
{
  "success": true,
  "data": {
    "entries": [
      {
        "id": "uuid",
        "timestamp": "2024-04-25T10:30:00Z",
        "actor": {
          "id": "user-uuid",
          "name": "John Doe",
          "email": "john@example.com",
          "type": "user"
        },
        "action": "CREATE",
        "resourceType": "Project",
        "resourceName": "New Marketing Project",
        "status": "success",
        "severity": "low",
        "ipAddress": "192.168.1.1"
      }
    ],
    "total": 1500,
    "page": 1,
    "pageSize": 20,
    "totalPages": 75
  }
}
```

#### 2. GET /api/v1/audit-logs/:id
**Purpose**: Get details of a single audit log entry

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "timestamp": "2024-04-25T10:30:00Z",
    "organizationId": "org-uuid",
    "userId": "user-uuid",
    "actor": { /* actor object */ },
    "action": "UPDATE",
    "resourceType": "Project",
    "resourceId": "project-uuid",
    "resourceName": "Marketing Project",
    "status": "success",
    "severity": "medium",
    "description": "Updated project configuration",
    "changes": {
      "before": { "name": "Marketing", "budget": 10000 },
      "after": { "name": "Marketing Campaign Q2", "budget": 15000 }
    },
    "ipAddress": "192.168.1.1",
    "userAgent": "Mozilla/5.0...",
    "metadata": { "sessionId": "session-uuid" }
  }
}
```

#### 3. GET /api/v1/audit-logs/export
**Purpose**: Export filtered audit logs as CSV

**Query Parameters**: Same as GET /api/v1/audit-logs (except pagination)

**Response**: Binary CSV file with headers:
```
Timestamp,User Name,User Email,Action,Resource Type,Resource Name,Status,Severity,IP Address,Description
2024-04-25 10:30:00,John Doe,john@example.com,CREATE,Project,Marketing Project,Success,Low,192.168.1.1,Created new project
```

#### 4. GET /api/v1/audit-logs/available-actions
**Purpose**: Get list of available action types for filtering

**Response**:
```json
{
  "success": true,
  "data": [
    "CREATE",
    "UPDATE",
    "DELETE",
    "LOGIN",
    "LOGOUT",
    "EXPORT",
    "IMPORT",
    "DOWNLOAD",
    "UPLOAD",
    "SHARE",
    "PERMISSION_CHANGE",
    "SETTINGS_CHANGE"
  ]
}
```

#### 5. GET /api/v1/audit-logs/available-resource-types
**Purpose**: Get list of available resource types for filtering

**Response**:
```json
{
  "success": true,
  "data": [
    "User",
    "Project",
    "Task",
    "Team",
    "Department",
    "Settings",
    "Integration",
    "API Key"
  ]
}
```

### Creating Audit Log Entries

All significant system actions should create audit log entries. This should be done via an `AuditLogService` or middleware.

**Example Entry Creation Patterns**:

```typescript
// User login
auditLogService.log({
  action: 'LOGIN',
  actor: { id: user.id, name: user.name, email: user.email, type: 'user' },
  resourceType: 'User',
  resourceId: user.id,
  status: 'success',
  severity: 'low',
  description: `User ${user.email} logged in`
});

// Project creation
auditLogService.log({
  action: 'CREATE',
  actor: { id: user.id, name: user.name, email: user.email, type: 'user' },
  resourceType: 'Project',
  resourceId: project.id,
  resourceName: project.name,
  status: 'success',
  severity: 'medium',
  description: `Created project: ${project.name}`,
  changes: { after: { name: project.name, budget: project.budget } }
});

// Permission change
auditLogService.log({
  action: 'PERMISSION_CHANGE',
  actor: { id: user.id, name: user.name, email: user.email, type: 'user' },
  resourceType: 'User',
  resourceId: targetUser.id,
  resourceName: targetUser.name,
  status: 'success',
  severity: 'high',
  description: `Changed permissions for ${targetUser.email}`,
  changes: {
    before: { role: 'viewer' },
    after: { role: 'editor' }
  }
});
```

### Performance Considerations

1. **Asynchronous Logging**: Log entries should be created asynchronously to avoid blocking main operations
2. **Batch Inserts**: For high-volume operations (imports, migrations), batch audit log creation
3. **Retention Policy**: Implement automatic deletion of logs older than retention period (default: 2 years)
4. **Archive Strategy**: Archive older logs to separate storage before deletion for compliance

---

## Data Privacy Feature

### Purpose
The Data Privacy system enables users to:
- Request and download their personal data (GDPR Article 15)
- Request permanent data deletion (GDPR Article 17 - Right to be Forgotten)
- Monitor third-party application access
- View access activity logs
- Manage consent preferences

### Data Models

#### DataExportRequest
```
DataExportRequest {
  id: string (UUID)
  organizationId: string (UUID, indexed)
  userId: string (UUID, indexed)
  status: "pending" | "processing" | "ready" | "expired" | "failed" (enum, indexed)
  requestedAt: datetime (UTC)
  startedAt: datetime (nullable)
  completedAt: datetime (nullable)
  expiresAt: datetime (24 hours from completion)
  downloadUrl: string (nullable, signed URL)
  fileSize: number (bytes, nullable)
  dataIncluded: string[] (array of data categories: users, projects, tasks, settings, etc.)
  format: "csv" | "json" (default: json)
  requestReason: string (optional)
  ipAddress: string
}
```

#### DataDeletionRequest
```
DataDeletionRequest {
  id: string (UUID)
  organizationId: string (UUID, indexed)
  userId: string (UUID, indexed)
  status: "pending" | "processing" | "completed" | "failed" (enum, indexed)
  requestedAt: datetime (UTC)
  startedAt: datetime (nullable)
  completedAt: datetime (nullable)
  confirmationToken: string (unique, for verification)
  confirmationExpiresAt: datetime (7 days from request)
  isConfirmed: boolean
  dataDeletedAt: datetime (nullable, when deletion completed)
  deletedRecords: {
    userProfiles: number
    projects: number
    tasks: number
    files: number
    [key: string]: number
  }
  ipAddress: string
}
```

#### ThirdPartyIntegration
```
ThirdPartyIntegration {
  id: string (UUID)
  userId: string (UUID, indexed)
  organizationId: string (UUID, indexed)
  appId: string (third-party app identifier)
  appName: string
  appLogo: string (URL, nullable)
  accessLevel: "read" | "write" | "admin" (enum)
  scope: string[] (array of requested permissions)
  authorizedAt: datetime (UTC)
  lastAccessedAt: datetime (nullable)
  expiresAt: datetime (nullable, for limited tokens)
  oauthToken: string (encrypted, stored securely)
  refreshToken: string (encrypted, nullable)
  revokedAt: datetime (nullable, nullable if active)
  metadata: Record<string, any> (additional OAuth metadata)
}
```

#### DataAccessLog
```
DataAccessLog {
  id: string (UUID)
  organizationId: string (UUID, indexed)
  userId: string (UUID, indexed)
  timestamp: datetime (UTC, indexed)
  accessedBy: string (user_id, system, integration_id)
  accessType: "read" | "write" | "delete" (enum)
  dataCategory: string (users, projects, tasks, etc.)
  applicationName: string
  ipAddress: string
  status: "success" | "denied" (enum)
  reason: string (why was it accessed)
  changedFields: string[] (which fields were accessed/modified)
}
```

### API Endpoints

#### 1. POST /api/v1/privacy/export
**Purpose**: Request a data export

**Request Body**:
```json
{
  "format": "json",
  "dataCategories": ["profile", "projects", "tasks", "documents"]
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "requestId": "export-uuid",
    "status": "pending",
    "estimatedCompletionTime": "2024-04-26T10:30:00Z",
    "message": "Your data export has been requested. You will receive an email when it's ready."
  }
}
```

#### 2. GET /api/v1/privacy/export/status
**Purpose**: Get status of data export requests

**Response**:
```json
{
  "success": true,
  "data": {
    "lastExportDate": "2024-04-20T15:00:00Z",
    "exports": [
      {
        "id": "export-uuid",
        "status": "ready",
        "createdAt": "2024-04-20T10:30:00Z",
        "expiresAt": "2024-04-21T10:30:00Z",
        "downloadUrl": "https://...",
        "fileSize": 1024000,
        "format": "json"
      }
    ]
  }
}
```

#### 3. POST /api/v1/privacy/delete
**Purpose**: Request permanent data deletion (GDPR Right to be Forgotten)

**Request Body**:
```json
{
  "confirmationToken": null,
  "requestReason": "User choosing to leave platform"
}
```

**Response (Step 1 - Initial Request)**:
```json
{
  "success": true,
  "data": {
    "requestId": "deletion-uuid",
    "status": "pending",
    "message": "Deletion request submitted. Please check your email to confirm.",
    "confirmationRequired": true,
    "confirmationExpiresAt": "2024-05-02T10:30:00Z"
  }
}
```

**Response (Step 2 - After Email Confirmation)**:
```json
{
  "success": true,
  "data": {
    "requestId": "deletion-uuid",
    "status": "processing",
    "message": "Your data is being deleted.",
    "deletedRecords": {
      "userProfile": 1,
      "projects": 5,
      "tasks": 47,
      "files": 12
    }
  }
}
```

#### 4. GET /api/v1/privacy/access-logs
**Purpose**: Get access activity logs for user's data

**Query Parameters**:
```
page: number (default: 1)
pageSize: number (default: 10)
accessType: "read" | "write" | "delete" (optional)
applicationName: string (optional, substring search)
dateFrom: ISO8601 (optional)
dateTo: ISO8601 (optional)
```

**Response**:
```json
{
  "success": true,
  "data": {
    "logs": [
      {
        "id": "log-uuid",
        "timestamp": "2024-04-25T10:30:00Z",
        "applicationName": "Analytics Integrator",
        "accessType": "read",
        "dataCategory": "projects",
        "ipAddress": "192.168.1.1",
        "status": "success",
        "changedFields": ["name", "budget", "status"]
      }
    ],
    "total": 156,
    "page": 1,
    "pageSize": 10,
    "totalPages": 16
  }
}
```

#### 5. GET /api/v1/privacy/integrations
**Purpose**: Get list of third-party applications with access

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "integration-uuid",
      "appId": "slack-workspace",
      "name": "Slack Integration",
      "logo": "https://...",
      "accessLevel": "read",
      "scope": ["users.read", "projects.read"],
      "authorizedAt": "2024-03-15T10:00:00Z",
      "lastAccessedAt": "2024-04-25T09:00:00Z",
      "expiresAt": null
    }
  ]
}
```

#### 6. POST /api/v1/privacy/integrations/:integrationId/revoke
**Purpose**: Revoke access for a specific third-party application

**Response**:
```json
{
  "success": true,
  "data": {
    "message": "Access revoked successfully",
    "revokedAt": "2024-04-25T10:30:00Z"
  }
}
```

#### 7. GET /api/v1/privacy/consent
**Purpose**: Get user's consent preferences

**Response**:
```json
{
  "success": true,
  "data": {
    "marketing": false,
    "analytics": true,
    "thirdPartySharing": false,
    "profilingForPersonalization": true,
    "updatedAt": "2024-04-20T10:00:00Z"
  }
}
```

#### 8. PUT /api/v1/privacy/consent
**Purpose**: Update consent preferences

**Request Body**:
```json
{
  "marketing": true,
  "analytics": false,
  "thirdPartySharing": false,
  "profilingForPersonalization": true
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "message": "Consent preferences updated"
  }
}
```

---

## Database Schema

### Audit Logs Table

```sql
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL,
  user_id UUID NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  actor_id UUID,
  actor_name VARCHAR(255),
  actor_email VARCHAR(255),
  actor_type VARCHAR(50), -- 'user', 'system', 'api'
  
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(100) NOT NULL,
  resource_id UUID,
  resource_name VARCHAR(500),
  
  status VARCHAR(50) NOT NULL, -- 'success', 'failure'
  severity VARCHAR(50) NOT NULL, -- 'low', 'medium', 'high', 'critical'
  
  description TEXT,
  changes JSONB, -- { before: {...}, after: {...} }
  
  ip_address INET,
  user_agent TEXT,
  metadata JSONB,
  
  retention_until TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX idx_audit_logs_org_timestamp ON audit_logs(organization_id, timestamp DESC);
CREATE INDEX idx_audit_logs_user_timestamp ON audit_logs(user_id, timestamp DESC);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_status ON audit_logs(status);
CREATE INDEX idx_audit_logs_severity ON audit_logs(severity);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_logs_filters ON audit_logs(
  organization_id, timestamp DESC, action, status, severity
) WHERE timestamp > CURRENT_TIMESTAMP - INTERVAL '90 days';
```

### Data Export Requests Table

```sql
CREATE TABLE data_export_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL,
  user_id UUID NOT NULL,
  
  status VARCHAR(50) NOT NULL, -- 'pending', 'processing', 'ready', 'expired', 'failed'
  requested_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE,
  
  download_url TEXT,
  file_size BIGINT,
  data_included TEXT[], -- array of data categories
  format VARCHAR(20) DEFAULT 'json',
  request_reason TEXT,
  ip_address INET,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_data_exports_user ON data_export_requests(user_id, created_at DESC);
CREATE INDEX idx_data_exports_status ON data_export_requests(status);
CREATE INDEX idx_data_exports_expires ON data_export_requests(expires_at) 
  WHERE status = 'ready';
```

### Data Deletion Requests Table

```sql
CREATE TABLE data_deletion_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL,
  user_id UUID NOT NULL,
  
  status VARCHAR(50) NOT NULL, -- 'pending', 'processing', 'completed', 'failed'
  requested_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  
  confirmation_token VARCHAR(255) UNIQUE,
  confirmation_expires_at TIMESTAMP WITH TIME ZONE,
  is_confirmed BOOLEAN DEFAULT FALSE,
  
  data_deleted_at TIMESTAMP WITH TIME ZONE,
  deleted_records JSONB, -- { userProfiles: 1, projects: 5, ... }
  ip_address INET,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_deletion_requests_user ON data_deletion_requests(user_id);
CREATE INDEX idx_deletion_requests_status ON data_deletion_requests(status);
CREATE INDEX idx_deletion_requests_token ON data_deletion_requests(confirmation_token);
```

### Third-Party Integrations Table

```sql
CREATE TABLE third_party_integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL,
  user_id UUID NOT NULL,
  
  app_id VARCHAR(255) NOT NULL,
  app_name VARCHAR(255) NOT NULL,
  app_logo TEXT,
  
  access_level VARCHAR(50) NOT NULL, -- 'read', 'write', 'admin'
  scope TEXT[], -- array of permissions
  
  authorized_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_accessed_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE,
  revoked_at TIMESTAMP WITH TIME ZONE,
  
  oauth_token TEXT NOT NULL, -- ENCRYPTED
  refresh_token TEXT, -- ENCRYPTED
  
  metadata JSONB,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_integrations_user ON third_party_integrations(user_id);
CREATE INDEX idx_integrations_revoked ON third_party_integrations(revoked_at)
  WHERE revoked_at IS NULL;
```

### Data Access Logs Table

```sql
CREATE TABLE data_access_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL,
  user_id UUID NOT NULL,
  
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  accessed_by VARCHAR(255), -- user_id, 'system', integration_id
  access_type VARCHAR(50) NOT NULL, -- 'read', 'write', 'delete'
  data_category VARCHAR(100),
  application_name VARCHAR(255),
  
  ip_address INET,
  status VARCHAR(50), -- 'success', 'denied'
  reason TEXT,
  changed_fields TEXT[],
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_access_logs_user_timestamp ON data_access_logs(user_id, timestamp DESC);
CREATE INDEX idx_access_logs_accessed_by ON data_access_logs(accessed_by);
```

---

## Business Logic

### Audit Logging Requirements

#### What Should Be Logged?

1. **User Authentication Events**
   - Login success/failure
   - Logout
   - Password changes
   - Two-factor authentication changes
   - Session creation/termination

2. **User & Team Management**
   - User creation/deletion
   - User role changes
   - Team creation/modification
   - Team member additions/removals
   - Permission changes

3. **Data Operations**
   - Create/Update/Delete for all major resources (Projects, Tasks, etc.)
   - Bulk operations
   - File uploads/downloads
   - Data imports/exports

4. **System & Security Events**
   - Settings changes
   - Integration authorizations
   - API key creation/revocation
   - Security policy changes

5. **Access & Sharing**
   - Share creation
   - Permission changes
   - Public link creation
   - Access grant/revocation

#### Logging Implementation Pattern

Every action that modifies data or performs security-relevant operations should:

1. Execute the main operation
2. Create an audit log entry with:
   - Who performed the action (actor)
   - What action was taken
   - What resource was affected
   - Success/failure status
   - Timestamp and IP address
   - Before/after state for updates

```typescript
// Example implementation
async function createProject(userId: string, projectData: any, ipAddress: string) {
  try {
    const project = await db.projects.create(projectData);
    
    // Log the action
    await auditLogService.log({
      organizationId: projectData.organizationId,
      userId: userId,
      actor: { id: userId, name: user.name, email: user.email, type: 'user' },
      action: 'CREATE',
      resourceType: 'Project',
      resourceId: project.id,
      resourceName: project.name,
      status: 'success',
      severity: 'medium',
      description: `Created project: ${project.name}`,
      changes: { after: { name: project.name, budget: project.budget } },
      ipAddress: ipAddress
    });
    
    return project;
  } catch (error) {
    // Log the failure
    await auditLogService.log({
      organizationId: projectData.organizationId,
      userId: userId,
      action: 'CREATE',
      resourceType: 'Project',
      status: 'failure',
      severity: 'high',
      description: `Failed to create project: ${error.message}`,
      ipAddress: ipAddress
    });
    
    throw error;
  }
}
```

### Data Privacy Requirements

#### Data Export Process

1. **Request Validation**
   - Verify user identity
   - Validate authorization
   - Check export request rate limits (max 1 per week)

2. **Data Collection**
   - Gather user profile data
   - Collect all user-owned projects
   - Include tasks and documents
   - Gather settings and preferences
   - Export in requested format (JSON/CSV)

3. **File Generation**
   - Encrypt the exported file
   - Store in secure temporary location
   - Generate signed download URL (24-hour expiration)
   - Send email with download link

4. **Cleanup**
   - Delete the file after 24 hours
   - Mark request as expired

```typescript
// Example export logic
async function requestDataExport(userId: string, format: 'json' | 'csv') {
  // Create export request
  const exportRequest = await db.dataExportRequests.create({
    userId,
    status: 'pending',
    format
  });

  // Queue async job
  queue.push({
    type: 'data_export',
    userId,
    exportId: exportRequest.id,
    format
  });

  return { requestId: exportRequest.id, status: 'pending' };
}

// In background worker
async function performExport(userId: string, exportId: string) {
  const user = await db.users.findById(userId);
  const projects = await db.projects.find({ ownerId: userId });
  const tasks = await db.tasks.find({ userId: userId });
  
  const data = {
    profile: sanitize(user),
    projects: projects.map(sanitize),
    tasks: tasks.map(sanitize)
  };

  const file = await generateFile(data, format);
  const downloadUrl = await uploadToSecureStorage(file);
  
  await db.dataExportRequests.update(exportId, {
    status: 'ready',
    downloadUrl,
    completedAt: new Date()
  });

  // Send email notification
  await emailService.send({
    to: user.email,
    subject: 'Your Data Export is Ready',
    body: `Download your data: ${downloadUrl}`
  });
}
```

#### Data Deletion Process

1. **Request Submission**
   - Create deletion request
   - Generate confirmation token
   - Send verification email

2. **Confirmation**
   - User clicks confirmation link
   - Verify token hasn't expired
   - Mark request as confirmed

3. **Deletion**
   - Queue deletion job
   - Delete all user data (except audit logs)
   - Record what was deleted
   - Complete deletion request

4. **Verification**
   - Send completion email
   - Provide deletion report

```typescript
// Example deletion logic
async function requestDataDeletion(userId: string, ipAddress: string) {
  const token = generateSecureToken();
  
  const deletionRequest = await db.dataDeletedRequests.create({
    userId,
    status: 'pending',
    confirmationToken: token,
    confirmationExpiresAt: addDays(new Date(), 7),
    ipAddress
  });

  await emailService.send({
    to: user.email,
    subject: 'Confirm Data Deletion Request',
    body: `Confirm deletion: ${baseUrl}/confirm-deletion?token=${token}`
  });

  return { requestId: deletionRequest.id, status: 'pending' };
}

// When user confirms
async function confirmDataDeletion(token: string) {
  const deletionRequest = await db.dataDeletedRequests.findOne({
    confirmationToken: token
  });

  if (!deletionRequest || deletionRequest.confirmationExpiresAt < new Date()) {
    throw new Error('Token invalid or expired');
  }

  deletionRequest.isConfirmed = true;
  await deletionRequest.save();

  // Queue deletion job
  queue.push({
    type: 'data_deletion',
    deletionRequestId: deletionRequest.id
  });
}

// In background worker
async function performDeletion(deletionRequestId: string) {
  const deletionRequest = await db.dataDeletedRequests.findById(deletionRequestId);
  const userId = deletionRequest.userId;

  const deleted = {
    projects: await db.projects.deleteMany({ ownerId: userId }),
    tasks: await db.tasks.deleteMany({ userId }),
    files: await db.files.deleteMany({ ownerId: userId }),
    integrations: await db.thirdPartyIntegrations.deleteMany({ userId })
    // Note: User profile might be anonymized instead of deleted
  };

  deletionRequest.status = 'completed';
  deletionRequest.dataDeletedAt = new Date();
  deletionRequest.deletedRecords = deleted;
  await deletionRequest.save();

  // Send completion email
  await emailService.send({
    to: user.email,
    subject: 'Data Deletion Completed',
    body: `Your data has been permanently deleted. Report: ${JSON.stringify(deleted)}`
  });
}
```

---

## Security & Compliance

### GDPR Compliance

#### Article 15 - Right of Access
- **Implementation**: Data export feature
- **Requirement**: Provide all personal data in structured, commonly used, machine-readable format
- **Timeline**: 30 days

#### Article 17 - Right to be Forgotten
- **Implementation**: Data deletion feature
- **Requirement**: Erase personal data upon request
- **Exceptions**: Keep for legal obligations, audit trails
- **Timeline**: 30 days

#### Article 6 - Legal Basis
- Document consent for data processing
- Provide clear consent mechanisms
- Allow withdrawal of consent

### Data Security

1. **Encryption**
   - Encrypt OAuth tokens at rest
   - Use HTTPS for all API calls
   - Encrypt data exports in transit

2. **Access Control**
   - Users can only access their own data
   - Admins can access organization data with logging
   - Implement rate limiting on privacy endpoints

3. **Audit Trail**
   - Log all data access
   - Maintain immutable audit logs
   - Retain for 2+ years

4. **Data Retention**
   - Store audit logs for minimum 2 years
   - Delete exports after 24 hours
   - Delete deletion confirmation tokens after 7 days
   - Purge old data based on retention policies

### Rate Limiting

```
- Data export requests: 1 per week per user
- Data deletion requests: 1 per account (confirmation expires in 7 days)
- Access log API: 60 requests per hour
- General API calls: 1000 per hour per user
```

### Monitoring & Alerting

1. **Alert on**:
   - Multiple failed login attempts
   - Deletion requests
   - Critical permission changes
   - Data exports
   - Unusual access patterns

2. **Monitor**:
   - Audit log table growth
   - Slow queries on large datasets
   - Export job failures
   - Deletion confirmation timeouts

---

## Integration Points

### Required Integrations

1. **Authentication Service**
   - Verify user identity before privacy operations
   - Enforce rate limiting per user

2. **Email Service**
   - Send data export notifications
   - Send deletion confirmation requests
   - Send completion notifications

3. **File Storage Service**
   - Store exported data files
   - Generate signed download URLs
   - Cleanup expired files

4. **OAuth/Integration Service**
   - Track third-party app authorizations
   - Manage token lifecycle
   - Revoke access for apps

### Event Publishing

Audit logs should integrate with:
- **Event Bus**: Publish audit events for real-time processing
- **Analytics**: Track user behaviors
- **Security Monitoring**: Alert on suspicious activities
- **Compliance Reporting**: Feed into compliance dashboards

### Middleware/Decorator Pattern

```typescript
// Example audit logging decorator
@AuditLog({ 
  action: 'UPDATE',
  resourceType: 'Project',
  severity: 'medium'
})
async updateProject(id: string, data: any, user: User) {
  // Implementation
}

// The decorator would:
// 1. Capture the user making the request
// 2. Execute the method
// 3. Capture before/after state
// 4. Log to audit trail
```

---

## Testing Requirements

### Unit Tests
- Audit log creation with all field combinations
- Data export request flow
- Data deletion confirmation logic
- Integration revocation

### Integration Tests
- End-to-end data export process
- End-to-end data deletion with confirmation
- Third-party integration management
- Access log tracking

### Performance Tests
- Audit log query performance with large datasets (10M+ records)
- Export generation time for large data volumes
- Pagination performance

### Security Tests
- Verify users can only see own data
- Verify deletion request tokens expire
- Verify OAuth tokens are encrypted
- Verify audit logs cannot be deleted

---

## Deployment Considerations

### Pre-Deployment
1. Create database tables and indexes
2. Set up file storage for exports
3. Configure email templates
4. Set up monitoring/alerting

### Migration Path
1. Deploy backend services
2. Enable audit logging for new operations
3. Backfill audit logs for historical operations (optional)
4. Enable privacy features

### Configuration
```javascript
// Environment variables needed
PRIVACY_EXPORT_RETENTION_HOURS=24
PRIVACY_DELETION_CONFIRMATION_DAYS=7
AUDIT_LOG_RETENTION_DAYS=730 // 2 years
DELETION_CONFIRMATION_URL=https://app.example.com/confirm-deletion
EXPORT_DOWNLOAD_URL_EXPIRATION=24 // hours
```

---

## Maintenance

### Regular Tasks
1. **Weekly**: Monitor audit log table size
2. **Monthly**: Review deletion request completion rates
3. **Quarterly**: Analyze audit log data for insights
4. **Annually**: Review retention policies for compliance

### Database Maintenance
```sql
-- Periodically clean up expired exports
DELETE FROM data_export_requests 
WHERE status = 'expired' AND expires_at < NOW() - INTERVAL '30 days';

-- Archive old audit logs (before deletion)
INSERT INTO audit_logs_archive 
SELECT * FROM audit_logs 
WHERE retention_until < NOW();

DELETE FROM audit_logs 
WHERE retention_until < NOW();

-- Reindex for performance
REINDEX TABLE audit_logs;
```

---

## References & Standards

- **GDPR**: https://gdpr-info.eu/
- **HIPAA Privacy Rule**: https://www.hhs.gov/hipaa/
- **SOC 2 Trust Principles**: https://www.aicpa.org/soc2
- **ISO 27001**: https://www.iso.org/isoiec-27001-information-security-management.html

---

**Document Version**: 1.0  
**Last Updated**: April 25, 2024  
**Prepared For**: Backend Development Team  
**Status**: Ready for Implementation
