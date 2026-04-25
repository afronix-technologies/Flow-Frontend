/**
 * Data Privacy Service
 *
 * Handles user data privacy operations including exports, deletions,
 * access logs, and third-party integrations management.
 */

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DataPrivacyService {
  private readonly apiUrl = '/api/v1/privacy';

  constructor(private readonly http: HttpClient) {}

  /**
   * Request a data export
   * Backend will generate a CSV/JSON of all user data
   */
  requestDataExport(): Observable<{ requestId: string; status: string }> {
    return this.http.post<{ requestId: string; status: string }>(`${this.apiUrl}/export`, {});
  }

  /**
   * Get status of data exports
   */
  getDataExportStatus(): Observable<{ lastExportDate: string | null; exports: any[] }> {
    return this.http.get<{ lastExportDate: string | null; exports: any[] }>(`${this.apiUrl}/export/status`);
  }

  /**
   * Request permanent data deletion
   * User must confirm this action as it cannot be undone
   */
  requestDataDeletion(): Observable<{ requestId: string; status: string }> {
    return this.http.post<{ requestId: string; status: string }>(`${this.apiUrl}/delete`, {});
  }

  /**
   * Get access activity logs - shows when and where data was accessed
   */
  getAccessLogs(page: number = 1, pageSize: number = 10): Observable<{ logs: any[]; total: number }> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    return this.http.get<{ logs: any[]; total: number }>(`${this.apiUrl}/access-logs`, { params });
  }

  /**
   * Get list of third-party applications with access
   */
  getThirdPartyApps(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/integrations`);
  }

  /**
   * Revoke access for a specific third-party application
   */
  revokeAppAccess(appId: string): Observable<{ success: boolean }> {
    return this.http.post<{ success: boolean }>(`${this.apiUrl}/integrations/${appId}/revoke`, {});
  }

  /**
   * Get user's consent preferences
   */
  getConsentSettings(): Observable<any> {
    return this.http.get(`${this.apiUrl}/consent`);
  }

  /**
   * Update consent preferences
   */
  updateConsentSettings(settings: any): Observable<{ success: boolean }> {
    return this.http.put<{ success: boolean }>(`${this.apiUrl}/consent`, settings);
  }
}
