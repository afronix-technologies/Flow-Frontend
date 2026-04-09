import {
  BreakPolicyResponse,
  HolidayCountry,
  HolidayPreset,
  OvertimePolicyResponse,
  PublicHoliday,
  WorkScheduleResponse,
} from '@core/models/work-policy.models';

export const WORK_SCHEDULE_MOCK: WorkScheduleResponse = {
  id: 'schedule-1',
  organizationId: 'demo-org',
  workDays: ['mon', 'tue', 'wed', 'thu', 'fri'],
  startTime: '08:00',
  endTime: '17:00',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

export const BREAK_POLICY_MOCK: BreakPolicyResponse = {
  id: 'break-1',
  organizationId: 'demo-org',
  includeLunchBreak: true,
  durationMins: 30,
  breakType: 'unpaid',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

export const OVERTIME_POLICY_MOCK: OvertimePolicyResponse = {
  id: 'overtime-1',
  organizationId: 'demo-org',
  enabled: true,
  requireApproval: false,
  weeklyThresholdHrs: 40,
  rateMultiplier: 1.5,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

export const HOLIDAYS_MOCK: PublicHoliday[] = [
  { id: 'h-1', date: '2026-01-01', name: "New Year's Day", type: 'national', enabled: true },
  { id: 'h-2', date: '2026-03-29', name: 'Good Friday', type: 'religious', enabled: true },
  { id: 'h-3', date: '2026-04-10', name: 'Eid al-Fitr', type: 'religious', enabled: true },
  { id: 'h-4', date: '2026-06-12', name: 'Democracy Day', type: 'national', enabled: true },
  { id: 'h-5', date: '2026-06-17', name: 'Eid al-Adha', type: 'religious', enabled: true },
  { id: 'h-6', date: '2026-10-01', name: 'Independence Day', type: 'national', enabled: true },
  { id: 'h-7', date: '2026-12-25', name: 'Christmas Day', type: 'religious', enabled: true },
  { id: 'h-8', date: '2026-12-26', name: 'Boxing Day', type: 'national', enabled: true },
];

export const HOLIDAY_COUNTRIES_MOCK: HolidayCountry[] = [
  { countryCode: 'NG', name: 'Nigeria' },
  { countryCode: 'GH', name: 'Ghana' },
  { countryCode: 'KE', name: 'Kenya' },
  { countryCode: 'ZA', name: 'South Africa' },
  { countryCode: 'GB', name: 'United Kingdom' },
  { countryCode: 'US', name: 'United States' },
  { countryCode: 'DE', name: 'Germany' },
  { countryCode: 'IN', name: 'India' },
  { countryCode: 'AU', name: 'Australia' },
];

export const HOLIDAY_PRESETS_MOCK: Record<string, HolidayPreset[]> = {
  NG: [
    { name: "New Year's Day", date: '2026-01-01', type: 'national' },
    { name: 'Good Friday', date: '2026-03-29', type: 'religious' },
    { name: 'Easter Monday', date: '2026-04-13', type: 'religious' },
    { name: 'Eid al-Fitr', date: '2026-04-10', type: 'religious' },
    { name: 'Workers Day', date: '2026-05-01', type: 'national' },
    { name: 'Democracy Day', date: '2026-06-12', type: 'national' },
    { name: 'Eid al-Adha', date: '2026-06-17', type: 'religious' },
    { name: 'Independence Day', date: '2026-10-01', type: 'national' },
    { name: 'Christmas Day', date: '2026-12-25', type: 'religious' },
    { name: 'Boxing Day', date: '2026-12-26', type: 'national' },
  ],
  GB: [
    { name: "New Year's Day", date: '2026-01-01', type: 'national' },
    { name: 'Good Friday', date: '2026-03-29', type: 'national' },
    { name: 'Easter Monday', date: '2026-04-13', type: 'national' },
    { name: 'Early May Bank Holiday', date: '2026-05-04', type: 'national' },
    { name: 'Spring Bank Holiday', date: '2026-05-25', type: 'national' },
    { name: 'Summer Bank Holiday', date: '2026-08-31', type: 'national' },
    { name: 'Christmas Day', date: '2026-12-25', type: 'national' },
    { name: 'Boxing Day', date: '2026-12-26', type: 'national' },
  ],
};
