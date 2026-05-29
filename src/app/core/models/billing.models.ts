export type PlanName = 'Free' | 'Starter' | 'Professional' | 'Enterprise';
export type BillingCycle = 'monthly' | 'annual';
export type SubscriptionStatus = 'active' | 'trialing' | 'past_due' | 'cancelled';
export type WorkspaceConfigKey = 'time-tracking' | 'project-management' | 'workforce';
export type FeatureSource = 'plan' | 'pack';

export interface BillingPlan {
  name: PlanName;
  tagline: string;
  pricePerSeat: number;
  annualDiscount: number;
  seatLimit: number | null;
  allowedConfigs: WorkspaceConfigKey[];
  highlights: string[];
}

export interface FeaturePack {
  id: string;
  name: string;
  sourceConfig: WorkspaceConfigKey;
  description: string;
  features: string[];
  pricePerSeat: number;
  active: boolean;
}

export interface OrgSubscription {
  planName: PlanName;
  workspaceConfig: WorkspaceConfigKey;
  workspaceLabel: string;
  seatCount: number;
  seatLimit: number | null;
  billingCycle: BillingCycle;
  status: SubscriptionStatus;
  currentPeriodEnd: string;
  monthlyTotal: number;
  activePacks: FeaturePack[];
}

export interface Invoice {
  id: string;
  date: string;
  description: string;
  amount: number;
  currency: string;
  status: 'paid' | 'open' | 'void';
  pdfUrl?: string;
}

export interface CatalogueFeature {
  key: string;
  name: string;
  description: string;
  sourceConfig: WorkspaceConfigKey;
  minimumPlan: PlanName;
  enabled: boolean;
  source: FeatureSource;
  packId?: string;
  requiresUpgrade: boolean;
}
