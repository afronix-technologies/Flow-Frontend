import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { OrgSubscription, Invoice, FeaturePack, BillingPlan, WorkspaceConfigKey } from '@core/models/billing.models';

// Ordered lowest → highest; packs from configs at or below the current rank are included in plan
const WORKSPACE_RANK: WorkspaceConfigKey[] = ['time-tracking', 'project-management', 'workforce'];

// Mock current workspace — replace with real API value when backend is ready
const MOCK_WORKSPACE: WorkspaceConfigKey = 'time-tracking';

export const BILLING_PLANS: BillingPlan[] = [
  {
    name: 'Free',
    tagline: 'Get started at no cost',
    pricePerSeat: 0,
    annualDiscount: 0,
    seatLimit: 3,
    allowedConfigs: ['time-tracking'],
    highlights: ['Up to 3 seats', 'Time Tracking only', 'Community support', 'No feature packs'],
  },
  {
    name: 'Starter',
    tagline: 'For small teams getting started',
    pricePerSeat: 5,
    annualDiscount: 0,
    seatLimit: 10,
    allowedConfigs: ['time-tracking', 'project-management'],
    highlights: ['Up to 10 seats', 'Time Tracking or Project Management', 'Community support', 'No feature packs'],
  },
  {
    name: 'Professional',
    tagline: 'For growing teams that need flexibility',
    pricePerSeat: 12,
    annualDiscount: 0.20,
    seatLimit: 50,
    allowedConfigs: ['time-tracking', 'project-management', 'workforce'],
    highlights: ['Up to 50 seats', 'Any workspace config', 'Feature packs à la carte', 'Priority support', 'Save 20% annually'],
  },
  {
    name: 'Enterprise',
    tagline: 'For large orgs with custom needs',
    pricePerSeat: 0,
    annualDiscount: 0.20,
    seatLimit: null,
    allowedConfigs: ['time-tracking', 'project-management', 'workforce'],
    highlights: ['Unlimited seats', 'All workspace configs', 'All packs included', 'SSO & SAML', 'Dedicated success manager'],
  },
];

export const AVAILABLE_PACKS: FeaturePack[] = [
  {
    id: 'time-pack',
    name: 'Time Tracking Pack',
    sourceConfig: 'time-tracking',
    description: 'Simple time tracking for accurate payroll and client billing. Perfect for teams that value trust and autonomy.',
    features: ['start_stop_timer', 'manual_time_entry', 'basic_project_assignment', 'weekly_monthly_reports'],
    pricePerSeat: 3,
    active: false,
  },
  {
    id: 'workforce-pack',
    name: 'Workforce Pack',
    sourceConfig: 'workforce',
    description: 'Comprehensive team oversight with mandatory attendance tracking, shift management, and workforce coordination.',
    features: ['attendance_tracking', 'leave_management', 'shift_scheduling'],
    pricePerSeat: 4,
    active: false,
  },
];

const MOCK_SUBSCRIPTION: OrgSubscription = {
  planName: 'Free',
  workspaceConfig: 'time-tracking',
  workspaceLabel: 'Time Tracking',
  seatCount: 2,
  seatLimit: 3,
  billingCycle: 'monthly',
  status: 'active',
  currentPeriodEnd: '2025-06-29T00:00:00.000Z',
  monthlyTotal: 0,
  activePacks: [],
};

const MOCK_INVOICES: Invoice[] = [
  { id: 'inv_001', date: '2025-05-01', description: 'Professional Plan — May 2025', amount: 96, currency: 'USD', status: 'paid' },
  { id: 'inv_002', date: '2025-04-01', description: 'Professional Plan — Apr 2025', amount: 96, currency: 'USD', status: 'paid' },
  { id: 'inv_003', date: '2025-03-01', description: 'Professional Plan — Mar 2025', amount: 96, currency: 'USD', status: 'paid' },
];

@Injectable({ providedIn: 'root' })
export class BillingService {
  getSubscription(_orgId: string): Observable<OrgSubscription> {
    return of(MOCK_SUBSCRIPTION);
  }

  getInvoices(_orgId: string): Observable<Invoice[]> {
    return of(MOCK_INVOICES);
  }

  getAvailablePacks(): Observable<FeaturePack[]> {
    const currentRank = WORKSPACE_RANK.indexOf(MOCK_WORKSPACE);
    const packs = AVAILABLE_PACKS.filter(p => WORKSPACE_RANK.indexOf(p.sourceConfig) > currentRank);
    return of(packs);
  }

  getPlans(): Observable<BillingPlan[]> {
    return of(BILLING_PLANS);
  }
}
