import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import {
  GeneralConfig,
  UpdateGeneralConfigDto,
  ContactInfo,
  UpdateContactInfoDto,
  RegionalSettings,
  UpdateRegionalSettingsDto,
  FileUploadResponse,
} from '@core/models/organization-settings.models';

@Injectable({ providedIn: 'root' })
export class OrganizationSettingsService {
  private readonly apiUrl  = environment.apiUrl;
  private readonly baseUrl = `${environment.apiUrl}/settings`;
  private http = inject(HttpClient);

  // --- General Configuration ---

  getGeneralConfig(): Observable<GeneralConfig> {
    return this.http.get<GeneralConfig>(`${this.baseUrl}/general`);
  }

  updateGeneralConfig(dto: UpdateGeneralConfigDto): Observable<GeneralConfig> {
    return this.http.put<GeneralConfig>(`${this.baseUrl}/general`, dto);
  }

  // --- Contact Information ---

  getContactInfo(): Observable<ContactInfo> {
    return this.http.get<ContactInfo>(`${this.baseUrl}/contact`);
  }

  updateContactInfo(dto: UpdateContactInfoDto): Observable<ContactInfo> {
    return this.http.put<ContactInfo>(`${this.baseUrl}/contact`, dto);
  }

  // --- Regional Settings ---

  getRegionalSettings(): Observable<RegionalSettings> {
    return this.http.get<RegionalSettings>(`${this.baseUrl}/regional`);
  }

  updateRegionalSettings(dto: UpdateRegionalSettingsDto): Observable<RegionalSettings> {
    return this.http.put<RegionalSettings>(`${this.baseUrl}/regional`, dto);
  }

  // --- Logo ---
  // settings-service has no dedicated logo endpoint; we upload via
  // file-service's generic endpoint and persist the returned URL through
  // the same PUT /settings/general used for the rest of the form.

  uploadLogo(file: File): Observable<string> {
    const formData = new FormData();
    formData.append('files', file);
    return this.http
      .post<FileUploadResponse>(`${this.apiUrl}/files/upload`, formData)
      .pipe(map(res => res.files[0].url));
  }

  removeLogo(): Observable<GeneralConfig> {
    return this.updateGeneralConfig({ logoUrl: '' });
  }
}
