/**
 * Audit Log Service
 *
 * Handles fetching, filtering, and managing audit log entries
 * from the backend. Separates business logic from UI concerns.
 */

import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { AuditLogEntry, AuditLogFilter, AuditLogResponse } from '@core/models/audit-log.models';
import { environment } from '../../../environments/environment';

// The backend wraps every JSON response in this envelope.
interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}

interface AuditLogPage {
  entries: AuditLogEntry[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root',
})
export class AuditLogService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/audit-logs`;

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

    return this.http.get<ApiEnvelope<AuditLogPage>>(this.apiUrl, { params }).pipe(
      map(({ data }) => ({
        entries: data.entries,
        total: data.total,
        page: data.page,
        pageSize: data.pageSize,
        hasMore: data.page < data.totalPages,
      })),
    );
  }

  /**
   * Get a single audit log entry by ID
   */
  getEntry(id: string): Observable<AuditLogEntry> {
    return this.http
      .get<ApiEnvelope<AuditLogEntry>>(`${this.apiUrl}/${id}`)
      .pipe(map(({ data }) => data));
  }

  /**
   * Export audit logs as CSV
   */
  exportToCSV(filter?: AuditLogFilter): Observable<Blob> {
    let params = new HttpParams();

    if (filter?.action) params = params.set('action', filter.action);
    if (filter?.actor) params = params.set('actor', filter.actor);
    if (filter?.resourceType) params = params.set('resourceType', filter.resourceType);
    if (filter?.severity) params = params.set('severity', filter.severity);
    if (filter?.status) params = params.set('status', filter.status);

    return this.http.get(`${this.apiUrl}/export`, {
      params,
      responseType: 'blob',
    });
  }

  /**
   * Get available actions for dropdown filter
   */
  getAvailableActions(): Observable<string[]> {
    return this.http
      .get<ApiEnvelope<string[]>>(`${this.apiUrl}/available-actions`)
      .pipe(map(({ data }) => data));
  }

  /**
   * Get available resource types for dropdown filter
   */
  getAvailableResourceTypes(): Observable<string[]> {
    return this.http
      .get<ApiEnvelope<string[]>>(`${this.apiUrl}/available-resource-types`)
      .pipe(map(({ data }) => data));
  }
}
