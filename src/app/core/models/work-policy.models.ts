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

export interface WorkSchedule {
  workDays: DayOfWeek[];
  startTime: string;
  endTime: string;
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
