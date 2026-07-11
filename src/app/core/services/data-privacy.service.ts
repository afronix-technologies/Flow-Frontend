import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  AccessLogsResponse,
  ConsentSettings,
  DataExportStatusResponse,
  ThirdPartyApp,
  AccessLogsOptions,
} from '@core/models/data-privacy.models';

// The backend wraps every JSON response in this envelope.
interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}

@Injectable({
  providedIn: 'root',
})
export class DataPrivacyService {
  private readonly apiUrl = '/api/v1/privacy';

  constructor(private readonly http: HttpClient) {}

  requestDataExport(): Observable<{ requestId: string; status: string; message: string }> {
    return this.http
      .post<ApiEnvelope<{ requestId: string; status: string; message: string }>>(`${this.apiUrl}/export`, {})
      .pipe(map(({ data }) => data));
  }

  getDataExportStatus(): Observable<DataExportStatusResponse> {
    return this.http
      .get<ApiEnvelope<DataExportStatusResponse>>(`${this.apiUrl}/export/status`)
      .pipe(map(({ data }) => data));
  }

  requestDataDeletion(): Observable<{ requestId: string; status: string; message: string }> {
    return this.http
      .post<ApiEnvelope<{ requestId: string; status: string; message: string }>>(`${this.apiUrl}/delete`, {})
      .pipe(map(({ data }) => data));
  }

  getAccessLogs(options: AccessLogsOptions = {}): Observable<AccessLogsResponse> {
    const { page = 1, pageSize = 10 } = options;
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    return this.http
      .get<ApiEnvelope<AccessLogsResponse>>(`${this.apiUrl}/access-logs`, { params })
      .pipe(map(({ data }) => data));
  }

  getThirdPartyApps(): Observable<ThirdPartyApp[]> {
    return this.http
      .get<ApiEnvelope<ThirdPartyApp[]>>(`${this.apiUrl}/integrations`)
      .pipe(map(({ data }) => data));
  }

  revokeAppAccess(appId: string): Observable<{ message: string; revokedAt: string }> {
    return this.http
      .post<ApiEnvelope<{ message: string; revokedAt: string }>>(`${this.apiUrl}/integrations/${appId}/revoke`, {})
      .pipe(map(({ data }) => data));
  }

  getConsentSettings(): Observable<ConsentSettings> {
    return this.http
      .get<ApiEnvelope<ConsentSettings>>(`${this.apiUrl}/consent`)
      .pipe(map(({ data }) => data));
  }

  updateConsentSettings(settings: Partial<ConsentSettings>): Observable<{ message: string }> {
    return this.http
      .put<ApiEnvelope<{ message: string }>>(`${this.apiUrl}/consent`, settings)
      .pipe(map(({ data }) => data));
  }
}
