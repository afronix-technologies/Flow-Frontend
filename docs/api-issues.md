# API Issues Log

## [2026-05-29] GET /organizations/:orgId/workspace — 503 Service Unavailable

**Endpoint**
```
GET https://devflow.afronix.com:8443/api/v1/organizations/{orgId}/workspace
```

**Called from**
- `src/app/core/services/settings/workspace.service.ts` → `getOrgWorkspace(orgId)`
- Triggered on load of: General Settings page (`/dashboard/settings/general`)
- Also called inside `workspace-config-modal` on modal open

**Expected response**
```json
{
  "packageKey": "time-tracking" | "project-management" | "workforce",
  "name": "string"
}
```
*(Model: `OrgWorkspace` — `src/app/core/models/organization-settings.models.ts`)*

**Observed**
- HTTP 503 Service Unavailable
- The general settings banner falls back to "No Configuration Set" because the signal never receives a value

**Impact**
- General Settings page cannot display the current workspace configuration
- Workspace config modal cannot pre-select the active package on open
- Billing page `configLabel()` will show a blank/default value if it depends on this endpoint downstream

**Steps to reproduce**
1. Log in to the app at `https://test-flow.afronix.com`
2. Navigate to **Settings → Organization Settings**
3. Open browser DevTools → Network tab
4. Observe the failed request to `/api/v1/organizations/{orgId}/workspace` with status 503
