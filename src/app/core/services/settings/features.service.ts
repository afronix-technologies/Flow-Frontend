import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { OrgFeature } from '@core/models/organization-settings.models';
import { CatalogueFeature } from '@core/models/billing.models';

@Injectable({ providedIn: 'root' })
export class FeaturesService {
  private readonly http    = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  getFeatures(orgId: string): Observable<OrgFeature[]> {
    return this.http.get<OrgFeature[]>(`${this.baseUrl}/organizations/${orgId}/features`);
  }

  getCatalogue(orgId: string): Observable<CatalogueFeature[]> {
    return this.http.get<CatalogueFeature[]>(`${this.baseUrl}/organizations/${orgId}/features/catalogue`);
  }

  toggleFeature(orgId: string, featureKey: string, enabled: boolean): Observable<OrgFeature> {
    return this.http.patch<OrgFeature>(
      `${this.baseUrl}/organizations/${orgId}/features/${featureKey}`,
      { enabled },
    );
  }
}
