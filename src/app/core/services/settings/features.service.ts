import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { OrgFeature, OrgFeaturesResponse, ToggleFeatureResponse } from '@core/models/organization-settings.models';
import { CatalogueFeature } from '@core/models/billing.models';

@Injectable({ providedIn: 'root' })
export class FeaturesService {
  private readonly http    = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  getFeatures(orgId: string): Observable<OrgFeature[]> {
    return this.http
      .get<OrgFeaturesResponse>(`${this.baseUrl}/organizations/${orgId}/features`)
      .pipe(map(res => res.features));
  }

  getCatalogue(orgId: string): Observable<CatalogueFeature[]> {
    return this.http.get<CatalogueFeature[]>(`${this.baseUrl}/organizations/${orgId}/features/catalogue`);
  }

  toggleFeature(orgId: string, featureKey: string, enabled: boolean): Observable<ToggleFeatureResponse> {
    return this.http.patch<ToggleFeatureResponse>(
      `${this.baseUrl}/organizations/${orgId}/features/${featureKey}`,
      { enabled },
    );
  }
}
