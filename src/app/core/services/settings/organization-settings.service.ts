import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  GeneralConfig,
  UpdateGeneralConfigDto,
  ContactInfo,
  UpdateContactInfoDto,
  RegionalSettings,
  UpdateRegionalSettingsDto,
  UploadLogoResponse,
} from '@core/models/organization-settings.models';

@Injectable({ providedIn: 'root' })
export class OrganizationSettingsService {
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

  uploadLogo(file: File): Observable<UploadLogoResponse> {
    const formData = new FormData();
    formData.append('logo', file);
    return this.http.post<UploadLogoResponse>(`${this.baseUrl}/general/logo`, formData);
  }

  removeLogo(): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/general/logo`);
  }
}
