import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AccessLogsResponse, DataExportStatusResponse, ThirdPartyApp, AccessLogsOptions } from '@core/models/data-privacy.models';

@Injectable({
  providedIn: 'root',
})
export class DataPrivacyService {
  private readonly apiUrl = '/api/v1/privacy';

  constructor(private readonly http: HttpClient) {}

  requestDataExport(): Observable<{ requestId: string; status: string }> {
    return this.http.post<{ requestId: string; status: string }>(`${this.apiUrl}/export`, {});
  }

  getDataExportStatus(): Observable<DataExportStatusResponse> {
    return this.http.get<DataExportStatusResponse>(`${this.apiUrl}/export/status`);
  }

  requestDataDeletion(): Observable<{ requestId: string; status: string }> {
    return this.http.post<{ requestId: string; status: string }>(`${this.apiUrl}/delete`, {});
  }

  getAccessLogs(options: AccessLogsOptions = {}): Observable<AccessLogsResponse> {
    const { page = 1, pageSize = 10 } = options;
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    return this.http.get<AccessLogsResponse>(`${this.apiUrl}/access-logs`, { params });
  }

  getThirdPartyApps(): Observable<ThirdPartyApp[]> {
    return this.http.get<ThirdPartyApp[]>(`${this.apiUrl}/integrations`);
  }

  revokeAppAccess(appId: string): Observable<{ success: boolean }> {
    return this.http.post<{ success: boolean }>(`${this.apiUrl}/integrations/${appId}/revoke`, {});
  }

  getConsentSettings(): Observable<any> {
    return this.http.get(`${this.apiUrl}/consent`);
  }

  updateConsentSettings(settings: any): Observable<{ success: boolean }> {
    return this.http.put<{ success: boolean }>(`${this.apiUrl}/consent`, settings);
  }
}
