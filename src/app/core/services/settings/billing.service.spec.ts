import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';

import { BillingService } from './billing.service';
import { environment } from '../../../../environments/environment';
import {
  BillingPlan,
  CreateSubscriptionPayload,
  CreateSubscriptionResponse,
  FeaturePack,
  Invoice,
  OrgSubscription,
  PaymentConfig,
} from '@core/models/billing.models';

describe('BillingService', () => {
  let service: BillingService;
  let httpMock: HttpTestingController;
  const base = environment.apiUrl;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(BillingService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getPlans should GET /billing/plans', () => {
    const mockPlans: BillingPlan[] = [
      { name: 'Free', tagline: '', pricePerSeat: 0, annualDiscount: 0, seatLimit: 3, allowedConfigs: [], highlights: [], order: 0 },
    ];

    service.getPlans().subscribe(plans => expect(plans).toEqual(mockPlans));

    const req = httpMock.expectOne(`${base}/billing/plans`);
    expect(req.request.method).toBe('GET');
    req.flush(mockPlans);
  });

  it('getPublicPacks should GET /billing/packs', () => {
    const mockPacks: FeaturePack[] = [];

    service.getPublicPacks().subscribe(packs => expect(packs).toEqual(mockPacks));

    const req = httpMock.expectOne(`${base}/billing/packs`);
    expect(req.request.method).toBe('GET');
    req.flush(mockPacks);
  });

  it('getSubscription should GET the org subscription', () => {
    const mockSub = { id: 'sub_1' } as OrgSubscription;

    service.getSubscription('org_1').subscribe(sub => expect(sub).toEqual(mockSub));

    const req = httpMock.expectOne(`${base}/organizations/org_1/subscription`);
    expect(req.request.method).toBe('GET');
    req.flush(mockSub);
  });

  it('createSubscription should POST the payload to the org subscription endpoint', () => {
    const payload: CreateSubscriptionPayload = {
      planName: 'Starter',
      seatCount: 3,
      billingCycle: 'monthly',
      paymentMethod: 'card',
      cardToken: 'tok_123',
    };
    const mockResponse = { id: 'sub_2' } as CreateSubscriptionResponse;

    service.createSubscription('org_1', payload).subscribe(res => expect(res).toEqual(mockResponse));

    const req = httpMock.expectOne(`${base}/organizations/org_1/subscription`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(mockResponse);
  });

  it('getInvoices should GET the org invoices', () => {
    const mockInvoices: Invoice[] = [];

    service.getInvoices('org_1').subscribe(invoices => expect(invoices).toEqual(mockInvoices));

    const req = httpMock.expectOne(`${base}/organizations/org_1/invoices`);
    expect(req.request.method).toBe('GET');
    req.flush(mockInvoices);
  });

  it('getAvailablePacks should GET the org available packs', () => {
    const mockPacks: FeaturePack[] = [];

    service.getAvailablePacks('org_1').subscribe(packs => expect(packs).toEqual(mockPacks));

    const req = httpMock.expectOne(`${base}/organizations/org_1/billing/packs`);
    expect(req.request.method).toBe('GET');
    req.flush(mockPacks);
  });

  it('addRemovePack should POST the action for a pack', () => {
    const mockSub = { id: 'sub_1' } as OrgSubscription;

    service.addRemovePack('org_1', 'pack_1', 'add').subscribe(sub => expect(sub).toEqual(mockSub));

    const req = httpMock.expectOne(`${base}/organizations/org_1/subscription/packs/pack_1`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ action: 'add' });
    req.flush(mockSub);
  });

  it('addRemovePack should support the "remove" action', () => {
    service.addRemovePack('org_1', 'pack_1', 'remove').subscribe();

    const req = httpMock.expectOne(`${base}/organizations/org_1/subscription/packs/pack_1`);
    expect(req.request.body).toEqual({ action: 'remove' });
    req.flush({} as OrgSubscription);
  });

  it('getPaymentConfig should GET the org payment config', () => {
    const mockConfig: PaymentConfig = {
      countryCode: 'NG',
      currency: 'NGN',
      currencySymbol: '₦',
      paymentMethods: ['card', 'flutterwave'],
      isFallback: false,
    };

    service.getPaymentConfig('org_1').subscribe(config => expect(config).toEqual(mockConfig));

    const req = httpMock.expectOne(`${base}/organizations/org_1/billing/payment-config`);
    expect(req.request.method).toBe('GET');
    req.flush(mockConfig);
  });
});
