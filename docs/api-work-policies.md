# Work Policies & Schedule — API Endpoint Specification

> **Base URL:** `https://staging.flow.afronix.com:8443/api/v1`
> **Auth:** All endpoints require `Authorization: Bearer <token>`
> **Scope:** All endpoints are organisation-scoped via `{org_id}` path parameter
> **Admin only:** PUT / POST / PATCH / DELETE endpoints require `ADMIN` or `OWNER` role

---

## 1. Work Schedule

### GET `/organizations/{org_id}/work-policies/schedule`
Returns the organisation's active work schedule.

**Response 200**
```json
{
  "workDays": ["mon", "tue", "wed", "thu", "fri"],
  "startTime": "08:00",
  "endTime": "17:30"
}
```

| Field | Type | Description |
|---|---|---|
| `workDays` | `string[]` | Active work days. Allowed values: `mon` `tue` `wed` `thu` `fri` `sat` `sun` |
| `startTime` | `string` | Work start time in `HH:mm` 24-hour format |
| `endTime` | `string` | Work end time in `HH:mm` 24-hour format |

---

### PUT `/organizations/{org_id}/work-policies/schedule`
Update the organisation's work schedule.

**Request body**
```json
{
  "workDays": ["mon", "tue", "wed", "thu", "fri"],
  "startTime": "08:00",
  "endTime": "17:30"
}
```

**Validation**
- `workDays` — required, min 1 day, each value must be one of `mon tue wed thu fri sat sun`
- `startTime` — required, `HH:mm` format, must be before `endTime`
- `endTime` — required, `HH:mm` format, must be after `startTime`

**Response 200** — returns updated schedule (same shape as GET)

---

## 2. Break Policy

### GET `/organizations/{org_id}/work-policies/break`
Returns the organisation's lunch / break policy.

**Response 200**
```json
{
  "includeLunchBreak": true,
  "durationMins": 30,
  "breakType": "unpaid"
}
```

| Field | Type | Description |
|---|---|---|
| `includeLunchBreak` | `boolean` | Whether a lunch break is enforced |
| `durationMins` | `number` | Break duration in minutes. Ignored when `includeLunchBreak` is `false` |
| `breakType` | `string` | `"paid"` or `"unpaid"` |

---

### PUT `/organizations/{org_id}/work-policies/break`
Update the break policy.

**Request body**
```json
{
  "includeLunchBreak": true,
  "durationMins": 30,
  "breakType": "unpaid"
}
```

**Validation**
- `includeLunchBreak` — required boolean
- `durationMins` — required when `includeLunchBreak` is `true`, integer, min `5`, max `180`
- `breakType` — required when `includeLunchBreak` is `true`, must be `"paid"` or `"unpaid"`

**Response 200** — returns updated break policy (same shape as GET)

---

## 3. Overtime Policy

### GET `/organizations/{org_id}/work-policies/overtime`
Returns the organisation's overtime policy.

**Response 200**
```json
{
  "enabled": true,
  "requireApproval": false,
  "weeklyThresholdHrs": 40,
  "rateMultiplier": 1.5
}
```

| Field | Type | Description |
|---|---|---|
| `enabled` | `boolean` | Whether overtime tracking is active |
| `requireApproval` | `boolean` | Whether overtime requires manager approval |
| `weeklyThresholdHrs` | `number` | Hours per week after which overtime kicks in |
| `rateMultiplier` | `number` | Pay rate multiplier for overtime hours (e.g. `1.5` = time-and-a-half) |

---

### PUT `/organizations/{org_id}/work-policies/overtime`
Update the overtime policy.

**Request body**
```json
{
  "enabled": true,
  "requireApproval": false,
  "weeklyThresholdHrs": 40,
  "rateMultiplier": 1.5
}
```

**Validation**
- `enabled` — required boolean
- `requireApproval` — required boolean
- `weeklyThresholdHrs` — required when `enabled` is `true`, number, min `1`, max `168`
- `rateMultiplier` — required when `enabled` is `true`, number, min `1.0`, max `5.0`

**Response 200** — returns updated overtime policy (same shape as GET)

---

## 4. Public Holidays

### GET `/organizations/{org_id}/work-policies/holidays`
Returns all holidays configured for the organisation (both imported presets and custom).

**Response 200**
```json
[
  {
    "id": "uuid",
    "name": "New Year's Day",
    "date": "2026-01-01",
    "type": "national",
    "enabled": true
  },
  {
    "id": "uuid",
    "name": "Eid al Fitr",
    "date": "2026-04-10",
    "type": "religious",
    "enabled": true
  }
]
```

| Field | Type | Description |
|---|---|---|
| `id` | `string` (UUID) | Unique holiday identifier |
| `name` | `string` | Holiday display name |
| `date` | `string` | Date in `YYYY-MM-DD` format |
| `type` | `string` | `"national"` `"religious"` `"custom"` |
| `enabled` | `boolean` | Whether this holiday is active for the organisation |

---

### POST `/organizations/{org_id}/work-policies/holidays`
Add a custom holiday to the organisation.

**Request body**
```json
{
  "name": "Company Foundation Day",
  "date": "2026-03-15",
  "type": "custom"
}
```

**Validation**
- `name` — required string, max 100 characters
- `date` — required, `YYYY-MM-DD` format
- `type` — required, must be `"national"` `"religious"` or `"custom"`

**Response 201**
```json
{
  "id": "uuid",
  "name": "Company Foundation Day",
  "date": "2026-03-15",
  "type": "custom",
  "enabled": true
}
```

---

### PATCH `/organizations/{org_id}/work-policies/holidays/{holiday_id}`
Enable or disable a specific holiday, or update its details.

**Request body** *(all fields optional)*
```json
{
  "enabled": false
}
```

| Field | Type | Description |
|---|---|---|
| `enabled` | `boolean` | Toggle holiday on/off |
| `name` | `string` | Rename the holiday (custom only) |
| `date` | `string` | Change the date `YYYY-MM-DD` (custom only) |

**Response 200** — returns updated holiday object

---

### DELETE `/organizations/{org_id}/work-policies/holidays/{holiday_id}`
Remove a holiday from the organisation.

> Preset/imported holidays should be disabled via PATCH rather than deleted. Only `custom` type holidays can be permanently deleted.

**Response 204** — No content

---

## 5. Country Holiday Presets

### GET `/work-policies/holidays/presets?country={country_code}`
Returns the standard public holidays for a given country. Used to populate the organisation's holiday list when an admin selects a country on the UI.

**Query parameters**

| Param | Required | Description |
|---|---|---|
| `country` | yes | Country code. Supported: `nigeria` `ghana` `kenya` `south-africa` |

**Response 200**
```json
[
  {
    "name": "New Year's Day",
    "date": "2026-01-01",
    "type": "national"
  },
  {
    "name": "Independence Day",
    "date": "2026-10-01",
    "type": "national"
  }
]
```

> Note: preset items have no `id` or `enabled` field — those are assigned when the admin imports them into the org via `POST /organizations/{org_id}/work-policies/holidays`.

---

### POST `/organizations/{org_id}/work-policies/holidays/import`
Bulk-import a country's preset holidays into the organisation, replacing the current holiday list.

**Request body**
```json
{
  "country": "nigeria"
}
```

**Validation**
- `country` — required, must be one of the supported country codes above

**Response 201**
```json
{
  "imported": 8,
  "holidays": [ ... ]
}
```

| Field | Type | Description |
|---|---|---|
| `imported` | `number` | Count of holidays imported |
| `holidays` | `array` | Full list of holiday objects now active for the org |

---

## Summary Table

| Method | Endpoint | Description | Role |
|---|---|---|---|
| GET | `/organizations/{org_id}/work-policies/schedule` | Get work schedule | Any |
| PUT | `/organizations/{org_id}/work-policies/schedule` | Update work schedule | Admin |
| GET | `/organizations/{org_id}/work-policies/break` | Get break policy | Any |
| PUT | `/organizations/{org_id}/work-policies/break` | Update break policy | Admin |
| GET | `/organizations/{org_id}/work-policies/overtime` | Get overtime policy | Any |
| PUT | `/organizations/{org_id}/work-policies/overtime` | Update overtime policy | Admin |
| GET | `/organizations/{org_id}/work-policies/holidays` | List org holidays | Any |
| POST | `/organizations/{org_id}/work-policies/holidays` | Add custom holiday | Admin |
| PATCH | `/organizations/{org_id}/work-policies/holidays/{holiday_id}` | Toggle / update holiday | Admin |
| DELETE | `/organizations/{org_id}/work-policies/holidays/{holiday_id}` | Remove custom holiday | Admin |
| GET | `/work-policies/holidays/presets?country=` | Get country preset holidays | Any |
| POST | `/organizations/{org_id}/work-policies/holidays/import` | Bulk-import country holidays | Admin |
