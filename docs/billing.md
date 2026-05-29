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

### 7.4 Get plans
```
GET /billing/plans
```
Returns array of `BillingPlan` objects. Must include `allowedConfigs` per plan — this field drives workspace switching gating on the frontend.

### 7.5 Get available packs
```
GET /billing/packs
```
Returns all `FeaturePack` objects. Frontend filters by workspace rank.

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

## 10. Frontend Stubs — Replace When Backend Is Ready

| File | Method | What to replace with |
|------|--------|----------------------|
| `billing.service.ts` | `getSubscription()` | `this.http.get<OrgSubscription>(...)` |
| `billing.service.ts` | `getInvoices()` | `this.http.get<Invoice[]>(...)` |
| `billing.service.ts` | `getAvailablePacks()` | `this.http.get<FeaturePack[]>(...)` — remove client-side rank filter |
| `billing.service.ts` | `getPlans()` | `this.http.get<BillingPlan[]>(...)` |
| `features.service.ts` | `getCatalogue()` | `this.http.get<CatalogueFeature[]>(...)` |
| `features.service.ts` | `toggleCatalogueFeature()` | Merge with `toggleFeature()` — single PATCH endpoint |
| `upgrade-slide-over.ts` | `confirm()` | `this.billingService.createSubscription(...)` after card tokenisation |
| `billing.service.ts` | `MOCK_WORKSPACE` constant | Read from `getSubscription()` response `.workspaceConfig` |
| `features.service.ts` | `MOCK_WORKSPACE` constant | Same — inject `BillingService` and read live subscription |
