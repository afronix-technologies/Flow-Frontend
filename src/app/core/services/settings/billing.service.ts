import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  OrgSubscription,
  CreateSubscriptionPayload,
  CreateSubscriptionResponse,
  Invoice,
  FeaturePack,
  BillingPlan,
  PaymentConfig,
} from '@core/models/billing.models';

@Injectable({ providedIn: 'root' })
export class BillingService {
  private readonly http    = inject(HttpClient);
  private readonly base    = environment.apiUrl;

  // ── Plans & Packs (public, no auth) ──────────────────────────────────────

  getPlans(): Observable<BillingPlan[]> {
    return this.http.get<BillingPlan[]>(`${this.base}/billing/plans`);
  }

  getPublicPacks(): Observable<FeaturePack[]> {
    return this.http.get<FeaturePack[]>(`${this.base}/billing/packs`);
  }

  // ── Org-scoped (auth required) ────────────────────────────────────────────

  getSubscription(orgId: string): Observable<OrgSubscription> {
    return this.http.get<OrgSubscription>(`${this.base}/organizations/${orgId}/subscription`);
  }

  createSubscription(orgId: string, payload: CreateSubscriptionPayload): Observable<CreateSubscriptionResponse> {
    return this.http.post<CreateSubscriptionResponse>(`${this.base}/organizations/${orgId}/subscription`, payload);
  }

  getInvoices(orgId: string): Observable<Invoice[]> {
    return this.http.get<Invoice[]>(`${this.base}/organizations/${orgId}/invoices`);
  }

  getAvailablePacks(orgId: string): Observable<FeaturePack[]> {
    return this.http.get<FeaturePack[]>(`${this.base}/organizations/${orgId}/billing/packs`);
  }

  addRemovePack(orgId: string, packId: string, action: 'add' | 'remove'): Observable<OrgSubscription> {
    return this.http.post<OrgSubscription>(
      `${this.base}/organizations/${orgId}/subscription/packs/${packId}`,
      { action },
    );
  }

  getPaymentConfig(orgId: string): Observable<PaymentConfig> {
    return this.http.get<PaymentConfig>(`${this.base}/organizations/${orgId}/billing/payment-config`);
  }
}
