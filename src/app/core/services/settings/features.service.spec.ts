import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';

import { FeaturesService } from './features.service';
import { environment } from '../../../../environments/environment';
import { OrgFeature, OrgFeaturesResponse, ToggleFeatureResponse } from '@core/models/organization-settings.models';
import { CatalogueFeature } from '@core/models/billing.models';

describe('FeaturesService', () => {
  let service: FeaturesService;
  let httpMock: HttpTestingController;
  const base = environment.apiUrl;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(FeaturesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getFeatures should GET the org features and unwrap the response envelope', () => {
    const mockFeatures: OrgFeature[] = [{ key: 'k1', name: 'Feature 1', enabled: true }];
    const mockResponse: OrgFeaturesResponse = { organization_id: 'org_1', features: mockFeatures };

    service.getFeatures('org_1').subscribe(features => expect(features).toEqual(mockFeatures));

    const req = httpMock.expectOne(`${base}/organizations/org_1/features`);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('getCatalogue should GET the org feature catalogue', () => {
    const mockCatalogue: CatalogueFeature[] = [];

    service.getCatalogue('org_1').subscribe(catalogue => expect(catalogue).toEqual(mockCatalogue));

    const req = httpMock.expectOne(`${base}/organizations/org_1/features/catalogue`);
    expect(req.request.method).toBe('GET');
    req.flush(mockCatalogue);
  });

  it('toggleFeature should PATCH the enabled state for a feature key', () => {
    const mockResponse: ToggleFeatureResponse = { key: 'k1', enabled: true, enabledAt: '2026-01-01T00:00:00.000Z', enabledBy: 'user_1' };

    service.toggleFeature('org_1', 'k1', true).subscribe(feature => expect(feature).toEqual(mockResponse));

    const req = httpMock.expectOne(`${base}/organizations/org_1/features/k1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ enabled: true });
    req.flush(mockResponse);
  });

  it('toggleFeature should send enabled: false when disabling', () => {
    service.toggleFeature('org_1', 'k1', false).subscribe();

    const req = httpMock.expectOne(`${base}/organizations/org_1/features/k1`);
    expect(req.request.body).toEqual({ enabled: false });
    req.flush({ key: 'k1', enabled: false, enabledAt: null, enabledBy: 'user_1' });
  });
});
