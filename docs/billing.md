# Billing System — Complete Reference

> Last updated: 2026-05-29  
> Scope: Frontend implementation, data models, required backend endpoints, and security requirements

---

## 1. Overview

Flow uses a two-axis billing model:

| Axis | Description |
|------|-------------|
| **Plan** | Controls seat limits, support tier, and which features can be unlocked |
| **Workspace Configuration** | Controls which set of features the org operates on |

These are independent but gated: a plan determines which workspace configs are **allowed**. Switching workspace is blocked unless the current plan permits it.

---

## 2. Plans

| Plan | Price | Seats | Allowed Workspace Configs | Feature Packs | Annual Discount |
|------|-------|-------|--------------------------|---------------|-----------------|
| **Free** | $0 | 3 | Time Tracking only | None | — |
| **Starter** | $5 /seat/mo | 10 | Time Tracking, Project Management | None | — |
| **Professional** | $12 /seat/mo | 50 | All three | À la carte | 20% |
| **Enterprise** | Custom | Unlimited | All three | All included | 20% (custom) |

- Enterprise is never self-serve — "Contact Sales" in UI, no checkout flow
- Free plan is the fallback when a manual payment (Flutterwave/Paystack) lapses

---

## 3. Workspace Configuration Hierarchy

Workspace configs are cumulative. Each tier includes everything below it:

```
Time Tracking
  └─ start_stop_timer
  └─ manual_time_entry
  └─ basic_project_assignment
  └─ weekly_monthly_reports

Project Management  (includes all Time Tracking features +)
  └─ project_task_management
  └─ team_collaboration
  └─ deadlines_priorities
  └─ performance_insights

Workforce  (includes all Project Management features +)
  └─ attendance_tracking
  └─ leave_management
  └─ shift_scheduling
```

**Consequence for billing:** An org on Project Management does not need to buy a "Time Tracking Pack" — those features are already included. The frontend enforces this by filtering the available packs list and reclassifying inherited features as `source: 'plan'` rather than `source: 'pack'`.

---

## 4. Feature Packs

Packs allow an org to add features from a higher-tier workspace config à la carte, without switching their full workspace configuration.

| Pack | Features included | Price | Available to |
|------|------------------|-------|--------------|
| **Time Tracking Pack** | start_stop_timer, manual_time_entry, basic_project_assignment, weekly_monthly_reports | +$3 /seat/mo | Project Management orgs on Professional+ |
| **Workforce Pack** | attendance_tracking, leave_management, shift_scheduling | +$4 /seat/mo | Time Tracking or Project Management orgs on Professional+ |

**Pack availability rule:** A pack is only shown if its `sourceConfig` rank is strictly above the org's current workspace config rank.

---

## 5. Billing Page UI

**Route:** `/dashboard/settings/billing`

### Sections

#### 5.1 Current Plan
Shows the active plan name, status badge, workspace config badge, billing cycle, renewal date, and monthly total. A "Change Plan" button toggles an inline plan comparison list. A "Change Workspace" button links to General Settings.

#### 5.2 Plan Comparison (inline, toggled)
Compact row layout — one row per plan. Each row shows:
- Plan name + tagline
- Price (Free shown in emerald, Custom for Enterprise)
- Key highlights (inline chips)
- Action button:
  - Current plan → "Active" label (no button)
  - Higher plan → "Upgrade" (primary button, opens checkout slide-over)
  - Lower plan → "Downgrade" (ghost button, opens checkout slide-over)
  - Enterprise → "Contact Sales" (outline button, no slide-over)

#### 5.3 Seats & Usage
Seat count with progress bar. Bar colour: blue < 70%, yellow 70–89%, red ≥ 90%.

#### 5.4 Feature Packs
- Active packs shown with green "Active" badge
- Available-to-add packs shown with dashed border, feature badge list, price, and "Add Pack" button
- Packs that are included in the current workspace config are **never shown** here

#### 5.5 Invoice History
List of past invoices with date, description, amount, status (paid/open/void), and download button.

---

## 6. Upgrade / Downgrade Checkout Flow

Triggered when user clicks "Upgrade" or "Downgrade" on a plan row. Opens a right-side slide-over (52% width).

### Step 1 — Plan Confirmation
- Displays selected plan card with highlights
- Seat count stepper (+/−), capped at plan's `seatLimit`
- Billing cycle toggle (monthly / annual) — only shown if plan has `annualDiscount > 0`
- Live cost summary: seats × price, discount row (if annual), total

### Step 2 — Payment Details
User selects a payment method from three options:

#### Option A — Credit / Debit Card
- Card number (auto-formatted `XXXX XXXX XXXX XXXX`, Visa/Mastercard SVG logos)
- Expiry (auto-formatted `MM / YY`, validated against current month)
- CVC / CVV (3–4 digits)
- Cardholder name
- Billing address (street, city, country)
- Trust pills shown: "256-bit TLS", "PCI DSS Level 1", "Card not stored"

#### Option B — Flutterwave
- No card fields shown
- Placeholder: "You'll be redirected to complete payment after reviewing"
- ⓘ info button (and notice panel) explaining manual billing terms

#### Option C — Paystack
- Same as Flutterwave

**Manual billing notice (Flutterwave / Paystack):**
> We'll send you a reminder **7 days before** your plan renews. If payment isn't received by the renewal date, your plan will automatically revert to **Free**.

### Step 3 — Review & Confirm
- Order summary: plan, seats, billing cycle, payment method (masked card or provider name)
- Total charged today
- Legal authorisation text (card) or manual billing reminder (local providers)
- "Confirm & Pay" button with spinner during processing

### Success State
Full-panel confirmation with checkmark, plan name, and "Done" button.

---

## 7. Required Backend Endpoints

### 7.1 Get subscription
```
GET /organizations/{orgId}/subscription
```
Returns the org's current `OrgSubscription` object. Called on billing page load and after any plan change.

### 7.2 Create / update subscription (checkout)
```
POST /organizations/{orgId}/subscription
```
**Request body:**
```json
{
  "planName": "Starter" | "Professional" | "Enterprise",
  "seatCount": 5,
  "billingCycle": "monthly" | "annual",
  "paymentMethod": "card" | "flutterwave" | "paystack",
  "cardToken": "tok_xxxx"
}
```
- `cardToken` only present when `paymentMethod === "card"` — tokenised by the payment processor SDK client-side, raw card data is never sent to Flow's servers
- For `flutterwave` / `paystack`: return a redirect URL in the response for the frontend to redirect the user

**Response:** Updated `OrgSubscription`

**Error codes:**
| Code | Meaning |
|------|---------|
| `402` | Payment failed / card declined |
| `409` | Seat count exceeds plan limit |
| `422` | Invalid transition (e.g. downgrading below current seat count) |

### 7.3 Get invoices
```
GET /organizations/{orgId}/invoices
```
Returns array of `Invoice` objects, newest first.

### 7.4 Get all plans
```
GET /billing/plans
```
**Auth:** Public (no token required — plans are shown before login on marketing pages too)

Returns the complete, ordered list of billing plans. **This is the only source of truth for plan data — nothing is hardcoded on the frontend.**

The response must include everything the UI needs to render the plan comparison, calculate pricing, and gate workspace switching:

```json
[
  {
    "name": "Free",
    "tagline": "Get started at no cost",
    "pricePerSeat": 0,
    "annualDiscount": 0,
    "seatLimit": 3,
    "allowedConfigs": ["time-tracking"],
    "highlights": ["Up to 3 seats", "Time Tracking only", "Community support", "No feature packs"],
    "order": 0
  },
  {
    "name": "Starter",
    "tagline": "For small teams getting started",
    "pricePerSeat": 5,
    "annualDiscount": 0,
    "seatLimit": 10,
    "allowedConfigs": ["time-tracking", "project-management"],
    "highlights": ["Up to 10 seats", "Time Tracking or Project Management", "Community support", "No feature packs"],
    "order": 1
  },
  {
    "name": "Professional",
    "tagline": "For growing teams that need flexibility",
    "pricePerSeat": 12,
    "annualDiscount": 0.20,
    "seatLimit": 50,
    "allowedConfigs": ["time-tracking", "project-management", "workforce"],
    "highlights": ["Up to 50 seats", "Any workspace config", "Feature packs à la carte", "Priority support", "Save 20% annually"],
    "order": 2
  },
  {
    "name": "Enterprise",
    "tagline": "For large orgs with custom needs",
    "pricePerSeat": 0,
    "annualDiscount": 0.20,
    "seatLimit": null,
    "allowedConfigs": ["time-tracking", "project-management", "workforce"],
    "highlights": ["Unlimited seats", "All workspace configs", "All packs included", "SSO & SAML", "Dedicated success manager"],
    "order": 3
  }
]
```

**Critical fields:**
- `allowedConfigs` — drives workspace switching gate. If missing or wrong, users on Free will be able to select Workforce config.
- `order` — frontend uses this to determine upgrade vs downgrade direction. Must be monotonically increasing from Free → Enterprise.
- `pricePerSeat: 0` on Free means free. `pricePerSeat: 0` on Enterprise means "Custom / Contact Sales" — the frontend distinguishes these by `name`.
- `seatLimit: null` means unlimited.
- `annualDiscount` is a decimal fraction (0.20 = 20%). Used to compute savings display and effective monthly cost.

### 7.5 Get all feature packs
```
GET /billing/packs
```
**Auth:** Public (same as plans)

Returns all available feature packs. **Zero pack data is hardcoded on the frontend.** The frontend receives this list and filters it at render time based on the org's current workspace config.

```json
[
  {
    "id": "time-pack",
    "name": "Time Tracking Pack",
    "sourceConfig": "time-tracking",
    "description": "Simple time tracking for accurate payroll and client billing.",
    "features": [
      "start_stop_timer",
      "manual_time_entry",
      "basic_project_assignment",
      "weekly_monthly_reports"
    ],
    "pricePerSeat": 3,
    "minimumPlan": "Professional"
  },
  {
    "id": "workforce-pack",
    "name": "Workforce Pack",
    "sourceConfig": "workforce",
    "description": "Comprehensive team oversight with mandatory attendance tracking, shift management, and workforce coordination.",
    "features": [
      "attendance_tracking",
      "leave_management",
      "shift_scheduling"
    ],
    "pricePerSeat": 4,
    "minimumPlan": "Professional"
  }
]
```

**Critical fields:**
- `sourceConfig` — the frontend uses this to determine if a pack is already included in the org's current workspace (if `sourceConfig` rank ≤ current workspace rank, the pack is hidden).
- `features` — must exactly match the feature keys in the catalogue (see 7.7). Any mismatch will cause features to appear as both plan-included and add-on simultaneously.
- `minimumPlan` — packs should only be purchasable on plans that support them. Frontend enforces this visually; backend must enforce it server-side too.

### 7.5a Get org-specific available packs
```
GET /organizations/{orgId}/billing/packs
```
**Auth:** Required

Returns only packs that are available to add for this specific org — i.e. packs whose `sourceConfig` is above the org's current workspace config rank, and that are not already active. This is the preferred endpoint for the billing page "Available to add" section, as the backend can apply all the business rules without the frontend needing to filter.

```json
[
  {
    "id": "workforce-pack",
    "name": "Workforce Pack",
    "sourceConfig": "workforce",
    "description": "...",
    "features": ["attendance_tracking", "leave_management", "shift_scheduling"],
    "pricePerSeat": 4,
    "active": false
  }
]
```

### 7.6 Add / remove feature pack
```
POST /organizations/{orgId}/subscription/packs/{packId}
Body: { "action": "add" | "remove" }
```
Returns updated `OrgSubscription`.

### 7.7 Get features catalogue
```
GET /organizations/{orgId}/features/catalogue
```
Returns all `CatalogueFeature` objects resolved for this org's current workspace and plan.

### 7.8 Toggle feature
```
PATCH /organizations/{orgId}/features/{featureKey}
Body: { "enabled": true | false }
```
Returns updated `OrgFeature`.

### 7.9 Workspace (existing — currently 503)
```
GET  /organizations/{orgId}/workspace
POST /organizations/{orgId}/workspace   Body: { "packageKey": "..." }
GET  /workspaces/configs
```

---

## 8. Data Models (TypeScript — source of truth)

```typescript
// src/app/core/models/billing.models.ts

type PlanName           = 'Free' | 'Starter' | 'Professional' | 'Enterprise';
type BillingCycle       = 'monthly' | 'annual';
type SubscriptionStatus = 'active' | 'trialing' | 'past_due' | 'cancelled';
type WorkspaceConfigKey = 'time-tracking' | 'project-management' | 'workforce';
type FeatureSource      = 'plan' | 'pack';

interface BillingPlan {
  name:            PlanName;
  tagline:         string;
  pricePerSeat:    number;          // 0 = free or custom
  annualDiscount:  number;          // fraction: 0.20 = 20%
  seatLimit:       number | null;   // null = unlimited
  allowedConfigs:  WorkspaceConfigKey[];
  highlights:      string[];
}

interface FeaturePack {
  id:           string;
  name:         string;
  sourceConfig: WorkspaceConfigKey;
  description:  string;
  features:     string[];           // feature keys
  pricePerSeat: number;
  active:       boolean;
}

interface OrgSubscription {
  planName:         PlanName;
  workspaceConfig:  WorkspaceConfigKey;
  workspaceLabel:   string;
  seatCount:        number;
  seatLimit:        number | null;
  billingCycle:     BillingCycle;
  status:           SubscriptionStatus;
  currentPeriodEnd: string;         // ISO 8601
  monthlyTotal:     number;         // USD, actual billed amount
  activePacks:      FeaturePack[];
}

interface Invoice {
  id:          string;
  date:        string;              // ISO 8601 date
  description: string;
  amount:      number;
  currency:    string;              // ISO 4217
  status:      'paid' | 'open' | 'void';
  pdfUrl?:     string;
}

interface CatalogueFeature {
  key:             string;
  name:            string;
  description:     string;
  sourceConfig:    WorkspaceConfigKey;
  minimumPlan:     PlanName;
  enabled:         boolean;
  source:          FeatureSource;   // 'plan' = included, 'pack' = add-on
  packId?:         string;
  requiresUpgrade: boolean;
}
```

---

## 9. Security Requirements

### 9.1 Card data — never touch Flow's servers

**This is the most critical requirement.** The checkout form collects card fields but must never POST raw card numbers to Flow's API.

**Required implementation:**
1. Integrate Stripe.js (or equivalent) on the frontend
2. On "Confirm & Pay", call `stripe.createToken()` / `stripe.createPaymentMethod()` to tokenise the card client-side
3. Send only the resulting `cardToken` (e.g. `tok_xxxx`) to `POST /subscription`
4. Flow's backend passes the token to the payment processor — it never sees or stores raw card data

**Until this is implemented, the checkout form must not be wired to a real endpoint.** The current `setTimeout` stub in `upgrade-slide-over.ts → confirm()` is intentional.

### 9.2 PCI DSS compliance

The trust pills shown in the UI ("PCI DSS Level 1", "256-bit TLS", "Card not stored") are commitments to the user. The backend must honour them:

| Commitment | Backend requirement |
|-----------|---------------------|
| 256-bit TLS encryption | All API endpoints must be served over HTTPS with TLS 1.2+ and a strong cipher suite. HTTP must be rejected or redirected. |
| PCI DSS Level 1 | Do not store, log, or transmit raw PANs (card numbers), CVCs, or full magnetic stripe data anywhere in Flow's infrastructure. Use a PCI-compliant payment processor (Stripe, Flutterwave, Paystack) and only store their tokens. |
| Card data never stored | No raw card fields in request logs, database rows, analytics events, or error reports. Scrub card fields from any logging middleware. |

### 9.3 Transport security

- All billing API calls must be over HTTPS. The frontend base URL is `https://devflow.afronix.com:8443/api/v1` — confirm the certificate is valid and auto-renewing.
- Set `Strict-Transport-Security` (HSTS) header on all responses.
- Billing endpoints must reject `Content-Type` other than `application/json`.

### 9.4 Authentication & authorisation

- Every billing endpoint must require a valid session/JWT. Return `401` for unauthenticated requests.
- Org-scoped endpoints (`/organizations/{orgId}/...`) must verify the authenticated user belongs to that org. Return `403` if not.
- Only **admin/owner** roles should be able to:
  - Change the subscription plan
  - Add or remove feature packs
  - View invoices
- Member-level users should receive `403` on write operations.

### 9.5 Idempotency

- `POST /organizations/{orgId}/subscription` must be idempotent — duplicate submissions (e.g. user double-clicks) must not result in double charges. Use an idempotency key (send `Idempotency-Key` header from frontend, or generate server-side per-session).

### 9.6 Manual payment expiry (Flutterwave / Paystack)

- The 7-day reminder email and automatic downgrade to Free **must be processed server-side** — the frontend only informs the user of this policy, it does not enforce it.
- Downgrade on expiry must:
  1. Set `planName: "Free"`, `seatLimit: 3`, `workspaceConfig: "time-tracking"`
  2. Deactivate all feature packs
  3. If `seatCount > 3`, do NOT remove members — flag the org as over-limit (`status: "past_due"`) and notify the admin to reduce seats manually
  4. Emit an audit log event: `{ event: "plan_reverted_to_free", reason: "payment_lapsed", orgId }`

### 9.7 Webhook security (if using Flutterwave / Paystack webhooks)

- Verify webhook signatures before processing any payment event
- Flutterwave: validate `verif-hash` header against a secret stored server-side
- Paystack: validate `x-paystack-signature` (HMAC-SHA512 of raw request body)
- Reject unsigned or incorrectly-signed webhooks with `401`
- Process webhooks idempotently — the same event may be delivered more than once

### 9.8 Rate limiting

- Apply rate limiting to billing write endpoints to prevent abuse:
  - `POST /subscription`: max 5 requests per minute per org
  - `POST /subscription/packs/:packId`: max 10 requests per minute per org
- Return `429 Too Many Requests` with a `Retry-After` header when exceeded

### 9.9 Sensitive data in logs

- Never log the following fields: `cardNumber`, `cardCvc`, `cardExpiry`, `cardName`, `cardToken`
- Ensure APM/error tracking tools (Sentry, Datadog, etc.) have scrubbing rules for these field names

---

## 10. Nothing Hardcoded on the Frontend — Full Inventory

Every piece of billing data that is currently hardcoded in the frontend must be removed and served by the backend. The following is the complete inventory.

### 10.1 Data that must move entirely to the backend

| Data | Currently in | Must come from |
|------|-------------|----------------|
| Plan definitions (names, prices, seat limits, annual discounts, highlights, taglines) | `BILLING_PLANS` constant in `billing.service.ts` | `GET /billing/plans` |
| Which workspace configs each plan allows | `allowedConfigs` field in `BILLING_PLANS` | `GET /billing/plans` → `allowedConfigs` |
| Plan ordering (Free < Starter < Professional < Enterprise) | `planRank` object hardcoded in `billing-page.ts` and `workspace-config-modal.ts` | `GET /billing/plans` → `order` field |
| Feature pack definitions (names, prices, descriptions, feature key lists) | `AVAILABLE_PACKS` constant in `billing.service.ts` | `GET /billing/packs` |
| Which pack features belong to which pack | `features[]` array in `AVAILABLE_PACKS` | `GET /billing/packs` → `features[]` |
| Workspace config hierarchy (which config rank is higher) | `WORKSPACE_RANK` array hardcoded in `billing.service.ts` and `features.service.ts` | Implicit from `GET /billing/plans` → `allowedConfigs` ordering, or explicit from `GET /billing/workspace-configs` |
| Feature catalogue (all feature keys, names, descriptions, which config they belong to) | `ALL_FEATURES` constant in `features.service.ts` | `GET /organizations/{orgId}/features/catalogue` |
| Which workspace config the org is currently on | `MOCK_WORKSPACE` constant in `billing.service.ts` and `features.service.ts` | `GET /organizations/{orgId}/subscription` → `workspaceConfig` |
| Org's current subscription (plan, seats, status, renewal date, active packs) | `MOCK_SUBSCRIPTION` in `billing.service.ts` | `GET /organizations/{orgId}/subscription` |
| Invoice history | `MOCK_INVOICES` in `billing.service.ts` | `GET /organizations/{orgId}/invoices` |

### 10.2 Logic that must move to the backend

| Logic | Currently done | Must be done |
|-------|---------------|--------------|
| Filtering available packs by workspace rank | Client-side in `getAvailablePacks()` using `WORKSPACE_RANK` | Server-side: `GET /organizations/{orgId}/billing/packs` returns only eligible packs |
| Classifying features as `source: 'plan'` vs `source: 'pack'` | Client-side `buildCatalogue()` in `features.service.ts` | Server-side: catalogue response already has `source` resolved for this org |
| Determining if a workspace config is locked for the org's plan | Client-side `isLocked()` in `workspace-config-modal.ts` using hardcoded `PLAN_RANK` | Server-side field `locked: true` in the workspace config response, OR frontend derives from `allowedConfigs` from the plan API |
| Auto-downgrade to Free when manual payment lapses | Not implemented on frontend (just a UI notice) | Entirely server-side scheduled job |

### 10.3 Frontend stubs to replace

| File | What to replace | Replace with |
|------|----------------|--------------|
| `billing.service.ts` | `BILLING_PLANS` constant + `getPlans()` returning `of(...)` | `this.http.get<BillingPlan[]>('/billing/plans')` |
| `billing.service.ts` | `AVAILABLE_PACKS` constant + `getAvailablePacks()` returning `of(...)` | `this.http.get<FeaturePack[]>('/organizations/{orgId}/billing/packs')` — remove client-side filter entirely |
| `billing.service.ts` | `MOCK_SUBSCRIPTION` + `getSubscription()` | `this.http.get<OrgSubscription>('/organizations/{orgId}/subscription')` |
| `billing.service.ts` | `MOCK_INVOICES` + `getInvoices()` | `this.http.get<Invoice[]>('/organizations/{orgId}/invoices')` |
| `billing.service.ts` | `WORKSPACE_RANK` constant | Delete — no longer needed client-side |
| `billing.service.ts` | `MOCK_WORKSPACE` constant | Delete — read from subscription response |
| `features.service.ts` | `ALL_FEATURES` constant + `getCatalogue()` | `this.http.get<CatalogueFeature[]>('/organizations/{orgId}/features/catalogue')` |
| `features.service.ts` | `buildCatalogue()` function | Delete — server returns resolved catalogue |
| `features.service.ts` | `toggleCatalogueFeature()` mock | Merge into `toggleFeature()` — single `PATCH /organizations/{orgId}/features/{key}` |
| `features.service.ts` | `MOCK_WORKSPACE` + `WORKSPACE_RANK` constants | Delete |
| `billing-page.ts` | `planRank` private field | Derive from `order` field in plan API response |
| `workspace-config-modal.ts` | `PLAN_RANK` constant | Derive from `order` field in plan API response |
| `upgrade-slide-over.ts` | `confirm()` `setTimeout` stub | `this.http.post('/organizations/{orgId}/subscription', payload)` after card tokenisation |
