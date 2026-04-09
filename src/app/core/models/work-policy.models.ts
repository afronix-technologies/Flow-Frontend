export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export const DAYS_OF_WEEK: { key: DayOfWeek; label: string; short: string }[] = [
  { key: 'mon', label: 'Monday', short: 'Mon' },
  { key: 'tue', label: 'Tuesday', short: 'Tue' },
  { key: 'wed', label: 'Wednesday', short: 'Wed' },
  { key: 'thu', label: 'Thursday', short: 'Thu' },
  { key: 'fri', label: 'Friday', short: 'Fri' },
  { key: 'sat', label: 'Saturday', short: 'Sat' },
  { key: 'sun', label: 'Sunday', short: 'Sun' },
];

export type BreakType = 'unpaid' | 'paid';

export type HolidayType = 'national' | 'religious' | 'custom';

// ─────────────────────────────────────────────────────────────
// UI-facing types (used by form components — times as Date)
// ─────────────────────────────────────────────────────────────

export interface WorkSchedule {
  workDays: DayOfWeek[];
  startTime: Date;
  endTime: Date;
}

export interface BreakPolicy {
  includeLunchBreak: boolean;
  durationMins: number;
  breakType: BreakType;
}

export interface OvertimePolicy {
  enabled: boolean;
  requireApproval: boolean;
  weeklyThresholdHrs: number;
  rateMultiplier: number;
}

export interface PublicHoliday {
  id: string;
  date: string;
  name: string;
  type: HolidayType;
  enabled: boolean;
}

// ─────────────────────────────────────────────────────────────
// API response types (times as "HH:MM" strings)
// ─────────────────────────────────────────────────────────────

export interface WorkScheduleResponse {
  id: string;
  organizationId: string;
  workDays: DayOfWeek[];
  startTime: string;
  endTime: string;
  createdAt: string;
  updatedAt: string;
}

export interface BreakPolicyResponse {
  id: string;
  organizationId: string;
  includeLunchBreak: boolean;
  durationMins: number | null;
  breakType: BreakType | null;
  createdAt: string;
  updatedAt: string;
}

export interface OvertimePolicyResponse {
  id: string;
  organizationId: string;
  enabled: boolean;
  requireApproval: boolean;
  weeklyThresholdHrs: number | null;
  rateMultiplier: number | null;
  createdAt: string;
  updatedAt: string;
}

// ─────────────────────────────────────────────────────────────
// DTOs (sent to the API)
// ─────────────────────────────────────────────────────────────

export interface UpdateWorkScheduleDto {
  workDays: DayOfWeek[];
  startTime: string;
  endTime: string;
}

export interface UpdateBreakPolicyDto {
  includeLunchBreak: boolean;
  durationMins?: number;
  breakType?: BreakType;
}

export interface UpdateOvertimePolicyDto {
  enabled: boolean;
  requireApproval: boolean;
  weeklyThresholdHrs?: number;
  rateMultiplier?: number;
}

// ─────────────────────────────────────────────────────────────
// Holidays
// ─────────────────────────────────────────────────────────────

export interface HolidayCountry {
  countryCode: string;
  name: string;
}

export interface HolidayPreset {
  name: string;
  date: string;
  type: HolidayType;
}

export interface CreateHolidayDto {
  name: string;
  date: string;
  type: HolidayType;
}

export interface UpdateHolidayDto {
  name?: string;
  date?: string;
  enabled?: boolean;
}

export interface ImportHolidaysDto {
  country: string;
  year?: number;
}

export interface ImportHolidaysResponse {
  imported: number;
  holidays: PublicHoliday[];
}
