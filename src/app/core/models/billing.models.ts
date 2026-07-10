export type PlanName           = 'Free' | 'Starter' | 'Professional' | 'Enterprise';
export type BillingCycle       = 'monthly' | 'annual';
export type SubscriptionStatus = 'active' | 'trialing' | 'past_due' | 'cancelled';
export type WorkspaceConfigKey = 'time-tracking' | 'project-management' | 'workforce';
export type FeatureSource      = 'plan' | 'pack';
export type PaymentMethod      = 'card' | 'flutterwave' | 'paystack';

export interface BillingPlan {
  name:           PlanName;
  tagline:        string;
  pricePerSeat:   number;
  annualDiscount: number;
  seatLimit:      number | null;
  allowedConfigs: WorkspaceConfigKey[];
  highlights:     string[];
  order:          number;
}

export interface FeaturePack {
  id:           string;
  name:         string;
  sourceConfig: WorkspaceConfigKey;
  description:  string;
  features:     string[];
  pricePerSeat: number;
  // Backend returns `active`, not `isActive` — see apps/settings-service billing.service.ts toPackPayload().
  active:       boolean;
  minimumPlan?: PlanName;
}

export interface OrgSubscription {
  // Backend's toSubscriptionPayload() currently omits id/organizationId/paymentMethod/createdAt/updatedAt.
  id?:              string;
  organizationId?:  string;
  planName:         PlanName;
  workspaceConfig:  WorkspaceConfigKey;
  workspaceLabel:   string;
  seatCount:        number;
  seatLimit:        number | null;
  billingCycle:     BillingCycle;
  status:           SubscriptionStatus;
  paymentMethod?:   PaymentMethod;
  currentPeriodEnd: string;
  monthlyTotal:     number;
  currency:         string;
  currencySymbol:   string;
  activePacks:      FeaturePack[];
  createdAt?:       string;
  updatedAt?:       string;
}

export interface CreateSubscriptionPayload {
  planName:      PlanName;
  seatCount:     number;
  billingCycle:  BillingCycle;
  paymentMethod: PaymentMethod;
  cardToken?:    string;
}

export interface CreateSubscriptionResponse extends OrgSubscription {
  redirectUrl?: string;
}

export interface Invoice {
  id:              string;
  organizationId?: string;
  date:            string;
  description:     string;
  amount:          number;
  currency:        string;
  status:          'paid' | 'open' | 'void';
  pdfUrl?:         string;
  createdAt?:      string;
}

export interface CatalogueFeature {
  key:             string;
  name:            string;
  description:     string;
  package?:        string;
  sourceConfig:    WorkspaceConfigKey;
  minimumPlan:     PlanName;
  enabled:         boolean;
  source:          FeatureSource;
  packId:          string | null;
  isDefault?:      boolean;
  requiresUpgrade: boolean;
}

export interface PaymentConfig {
  countryCode:    string;
  currency:       string;
  currencySymbol: string;
  paymentMethods: PaymentMethod[];
  isFallback:     boolean;
}
