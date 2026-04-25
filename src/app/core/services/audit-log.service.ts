/**
 * Audit Log Service
 *
 * Handles fetching, filtering, and managing audit log entries
 * from the backend. Separates business logic from UI concerns.
 */

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

import { AuditLogEntry, AuditLogFilter, AuditLogResponse } from '@core/models/audit-log.models';

@Injectable({
  providedIn: 'root',
})
export class AuditLogService {
  private readonly apiUrl = '/api/v1/audit-logs';

  constructor(private readonly http: HttpClient) {}

  /**
   * Fetch paginated audit log entries
   *
   * @param page - Page number (1-indexed)
   * @param pageSize - Number of entries per page
   * @param filter - Optional filter criteria
   * @returns Observable of paginated audit log response
   */
  getEntries(page: number = 1, pageSize: number = 20, filter?: AuditLogFilter): Observable<AuditLogResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    if (filter?.action) params = params.set('action', filter.action);
    if (filter?.actor) params = params.set('actor', filter.actor);
    if (filter?.resourceType) params = params.set('resourceType', filter.resourceType);
    if (filter?.severity) params = params.set('severity', filter.severity);
    if (filter?.status) params = params.set('status', filter.status);
    if (filter?.dateFrom) params = params.set('dateFrom', filter.dateFrom.toISOString());
    if (filter?.dateTo) params = params.set('dateTo', filter.dateTo.toISOString());

    return this.http.get<AuditLogResponse>(this.apiUrl, { params });
  }

  /**
   * Get a single audit log entry by ID
   */
  getEntry(id: string): Observable<AuditLogEntry> {
    return this.http.get<AuditLogEntry>(`${this.apiUrl}/${id}`);
  }

  /**
   * Export audit logs as CSV
   */
  exportToCSV(filter?: AuditLogFilter): Observable<Blob> {
    let params = new HttpParams().set('format', 'csv');

    if (filter?.action) params = params.set('action', filter.action);
    if (filter?.actor) params = params.set('actor', filter.actor);
    if (filter?.resourceType) params = params.set('resourceType', filter.resourceType);
    if (filter?.severity) params = params.set('severity', filter.severity);

    return this.http.get(`${this.apiUrl}/export`, {
      params,
      responseType: 'blob',
    });
  }

  /**
   * Get available actions for dropdown filter
   */
  getAvailableActions(): Observable<string[]> {
    return of([
      'CREATE',
      'UPDATE',
      'DELETE',
      'LOGIN',
      'LOGOUT',
      'EXPORT',
      'IMPORT',
      'PERMISSION_CHANGE',
      'SETTINGS_CHANGE',
    ]);
  }

  /**
   * Get available resource types for dropdown filter
   */
  getAvailableResourceTypes(): Observable<string[]> {
    return of([
      'User',
      'Project',
      'Task',
      'Team',
      'Department',
      'Settings',
      'Integration',
      'API Key',
    ]);
  }
}
