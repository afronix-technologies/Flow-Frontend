# API Issues & Backend Concerns

> Last updated: 2026-06-14  
> Base URL: `https://devflow.afronix.com:8443/api/v1`

---

## OPEN ISSUES

---

### [BUG-001] GET /organizations/:orgId/workspace — 503 Service Unavailable

**Status:** Resolved (backend fix deployed)  
**Severity:** High — blocks core UI on General Settings page

**Endpoint**
```
GET /organizations/{orgId}/workspace
```

**Called from**
- `src/app/core/services/settings/workspace.service.ts` → `getOrgWorkspace(orgId)`
- Triggered on load of: General Settings page (`/dashboard/settings/general`)
- Also called inside workspace-config-modal on modal open
- Also called inside workspace-config-modal when the current plan is loaded (to pre-select the active config)

**Expected response shape**
```json
{
  "packageKey": "time-tracking" | "project-management" | "workforce",
  "name": "string"
}
```
TypeScript model: `OrgWorkspace` — `src/app/core/models/organization-settings.models.ts`

**Observed**
- HTTP 503 Service Unavailable
- No response body

**Impact**
- General Settings banner falls back to "No Configuration Set" — the current workspace config title and description are never shown
- Workspace config modal cannot pre-select the currently active package on open
- `workspace-config-modal` calls this endpoint every time it opens; repeated 503s flood the network log

**Steps to reproduce**
1. Log in to `https://test-flow.afronix.com`
2. Navigate to **Settings → Organization Settings**
3. Open DevTools → Network tab
4. Observe the failed request to `/api/v1/organizations/{orgId}/workspace` with status 503

---

## RESOLVED ENDPOINTS — Implemented by backend (2026-06-14)

All endpoints below are now live. Frontend mocks have been replaced with real HTTP calls.

| Ref | Endpoint | Frontend file |
|-----|----------|---------------|
| MISSING-001 | GET /organizations/:orgId/subscription | `billing.service.ts → getSubscription()` |
| MISSING-002 | POST /organizations/:orgId/subscription | `billing.service.ts → createSubscription()` |
| MISSING-003 | GET /organizations/:orgId/invoices | `billing.service.ts → getInvoices()` |
| MISSING-004 | GET /billing/plans | `billing.service.ts → getPlans()` |
| MISSING-005 | GET /billing/packs | `billing.service.ts → getPublicPacks()` |
| MISSING-005a | GET /organizations/:orgId/billing/packs | `billing.service.ts → getAvailablePacks()` |
| MISSING-006 | GET /organizations/:orgId/features/catalogue | `features.service.ts → getCatalogue()` |
| MISSING-007 | PATCH /organizations/:orgId/features/:featureKey | `features.service.ts → toggleFeature()` |
| MISSING-008 | POST /organizations/:orgId/subscription/packs/:packId | `billing.service.ts → addRemovePack()` |
| NEW | GET /organizations/:orgId/billing/payment-config | `billing.service.ts → getPaymentConfig()` |

---

## ARCHIVED — Previous missing endpoint details

---

### [MISSING-001] GET /organizations/:orgId/subscription

**Called from:** `src/app/core/services/settings/billing.service.ts` → `getSubscription(orgId)`  
**Used on:** Billing page, workspace-config-modal (to load current plan for workspace gating)

**Expected response**
```json
{
  "planName": "Free" | "Starter" | "Professional" | "Enterprise",
  "workspaceConfig": "time-tracking" | "project-management" | "workforce",
  "workspaceLabel": "string",
  "seatCount": 2,
  "seatLimit": 3,
  "billingCycle": "monthly" | "annual",
  "status": "active" | "trialing" | "past_due" | "cancelled",
  "currentPeriodEnd": "2025-06-29T00:00:00.000Z",
  "monthlyTotal": 0,
  "activePacks": [
    {
      "id": "string",
      "name": "string",
      "sourceConfig": "time-tracking" | "project-management" | "workforce",
      "description": "string",
      "features": ["string"],
      "pricePerSeat": 0,
      "active": true
    }
  ]
}
```

**Notes**
- `seatLimit: null` means unlimited (Enterprise)
- `activePacks` is the array of packs the org is currently subscribed to — not all available packs
- `monthlyTotal` should reflect the actual billed amount including packs: `(plan.pricePerSeat + sum(pack.pricePerSeat)) * seatCount`

---

### [MISSING-002] POST /organizations/:orgId/subscription

**Called from:** `upgrade-slide-over` component → `confirm()` (currently a `setTimeout` stub)  
**Used when:** User completes upgrade/downgrade checkout flow

**Request body**
```json
{
  "planName": "Starter" | "Professional" | "Enterprise",
  "seatCount": 5,
  "billingCycle": "monthly" | "annual",
  "paymentMethod": "card" | "flutterwave" | "paystack",
  "cardToken": "tok_xxxx"
}
```

**Notes**
- `cardToken` is only required when `paymentMethod === "card"`. The frontend never sends raw card numbers — card data must be tokenised client-side via the payment processor SDK (Stripe/Flutterwave/Paystack) before this call is made.
- For `flutterwave` and `paystack`, `cardToken` is omitted. These are manual-billing methods — the backend must trigger a payment link via the respective provider and return a redirect URL.
- Expected success response: updated `OrgSubscription` object (same shape as MISSING-001)
- Expected error responses:
  - `402` — payment failed / card declined
  - `409` — seat count exceeds plan limit
  - `422` — invalid plan transition (e.g. downgrading below current seat count)

---

### [MISSING-003] GET /organizations/:orgId/invoices

**Called from:** `billing.service.ts` → `getInvoices(orgId)`  
**Used on:** Billing page — Invoice History section

**Expected response** (array)
```json
[
  {
    "id": "inv_001",
    "date": "2025-05-01",
    "description": "Professional Plan — May 2025",
    "amount": 96,
    "currency": "USD",
    "status": "paid" | "open" | "void",
    "pdfUrl": "https://..."
  }
]
```

**Notes**
- `pdfUrl` is optional — the download button in the UI is already wired; it just needs a real URL
- Sort order: newest first

---

### [MISSING-004] GET /billing/plans

**Called from:** `billing.service.ts` → `getPlans()`  
**Used on:** Billing page plan comparison section

**Expected response** (array)
```json
[
  {
    "name": "Free" | "Starter" | "Professional" | "Enterprise",
    "tagline": "string",
    "pricePerSeat": 0,
    "annualDiscount": 0.20,
    "seatLimit": 50,
    "allowedConfigs": ["time-tracking", "project-management"],
    "highlights": ["string"]
  }
]
```

**Notes**
- `seatLimit: null` = unlimited
- `annualDiscount` is a fraction (0.20 = 20%)
- `allowedConfigs` drives the workspace gating logic in the frontend — this must be accurate

---

### [MISSING-005] GET /billing/packs

**Called from:** `billing.service.ts` → `getAvailablePacks()`  
**Used on:** Billing page Feature Packs section

**Expected response** (array)
```json
[
  {
    "id": "time-pack",
    "name": "Time Tracking Pack",
    "sourceConfig": "time-tracking",
    "description": "string",
    "features": ["start_stop_timer", "manual_time_entry", "basic_project_assignment", "weekly_monthly_reports"],
    "pricePerSeat": 3,
    "active": false
  }
]
```

**Notes**
- The frontend filters this list client-side by workspace rank — packs whose `sourceConfig` is at or below the org's current workspace are hidden (they're already included in the plan). The backend does not need to do this filtering but should return all packs regardless.
- Feature keys in `features[]` must exactly match the keys used in the features catalogue (see MISSING-006)

---

### [MISSING-006] GET /organizations/:orgId/features/catalogue

**Called from:** `features.service.ts` → `getCatalogue(orgId)`  
**Used on:** Features settings page

**Expected response** (array)
```json
[
  {
    "key": "start_stop_timer",
    "name": "Start / Stop Timer",
    "description": "string",
    "sourceConfig": "time-tracking",
    "minimumPlan": "Starter",
    "enabled": true,
    "source": "plan" | "pack",
    "packId": "time-pack",
    "requiresUpgrade": false
  }
]
```

**Feature key registry** (must match exactly — these drive navigation visibility too):

| Key | Config | Min Plan |
|-----|--------|----------|
| `start_stop_timer` | time-tracking | Starter |
| `manual_time_entry` | time-tracking | Starter |
| `basic_project_assignment` | time-tracking | Starter |
| `weekly_monthly_reports` | time-tracking | Starter |
| `project_task_management` | project-management | Starter |
| `team_collaboration` | project-management | Starter |
| `deadlines_priorities` | project-management | Starter |
| `performance_insights` | project-management | Professional |
| `attendance_tracking` | workforce | Professional |
| `leave_management` | workforce | Professional |
| `shift_scheduling` | workforce | Professional |

**Critical note:** These same keys are referenced in `navigation_routes.required_feature` on the backend. Any mismatch between the catalogue keys and the nav route keys will silently break sidebar navigation visibility.

---

### [MISSING-007] PATCH /organizations/:orgId/features/:featureKey

**Called from:** `features.service.ts` → `toggleFeature(orgId, featureKey, enabled)`  
**Used on:** Features settings page toggle switches

**Request body**
```json
{ "enabled": true }
```

**Expected response:** Updated single `OrgFeature` object

**Notes**
- The frontend currently has two toggle methods: `toggleFeature` (hits the real API) and `toggleCatalogueFeature` (mock only). Once MISSING-006 is implemented, `toggleCatalogueFeature` should be replaced with `toggleFeature`.

---

### [MISSING-008] POST /organizations/:orgId/subscription/packs/:packId

**Called from:** Billing page "Add Pack" button (currently no-op)  
**Used when:** User adds a feature pack à la carte

**Request body**
```json
{ "action": "add" | "remove" }
```

**Expected response:** Updated `OrgSubscription` object

---

### [MISSING-009] Manual billing reminder system (Flutterwave / Paystack)

**This is a backend responsibility — no frontend endpoint needed, but the behaviour must be implemented.**

When an org's subscription was created with `paymentMethod: "flutterwave"` or `paymentMethod: "paystack"`:

1. **7 days before** `currentPeriodEnd` — send an email/in-app notification to the org owner with a payment link
2. **On** `currentPeriodEnd` — if `status` is still not `"active"`, automatically downgrade the org to the Free plan:
   - Set `planName: "Free"`
   - Set `workspaceConfig: "time-tracking"` (Free only allows Time Tracking)
   - Set `seatLimit: 3`
   - Disable all feature packs
3. The frontend already informs users of this behaviour in the checkout flow — the backend must honour it

---

## FRONTEND-SIDE STUBS TO REPLACE WHEN BACKEND IS READY

| File | What to replace |
|------|----------------|
| `billing.service.ts` | `getSubscription()`, `getInvoices()`, `getAvailablePacks()`, `getPlans()` — all return `of(mock)` |
| `features.service.ts` | `getCatalogue()`, `toggleCatalogueFeature()` — return mock data |
| `upgrade-slide-over.ts` | `confirm()` method — currently a `setTimeout` stub, needs real `POST /subscription` call |
| `billing.service.ts` | `MOCK_WORKSPACE` constant — must be replaced with value from `getSubscription()` response |
| `features.service.ts` | `MOCK_WORKSPACE` constant — same as above |
