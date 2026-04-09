import { inject, Injectable, InjectionToken } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { delay, Observable, of } from 'rxjs';

import {
  BreakPolicyResponse,
  CreateHolidayDto,
  HolidayCountry,
  HolidayPreset,
  ImportHolidaysDto,
  ImportHolidaysResponse,
  OvertimePolicyResponse,
  PublicHoliday,
  UpdateBreakPolicyDto,
  UpdateHolidayDto,
  UpdateOvertimePolicyDto,
  UpdateWorkScheduleDto,
  WorkScheduleResponse,
} from '@core/models/work-policy.models';
import {
  BREAK_POLICY_MOCK,
  HOLIDAY_COUNTRIES_MOCK,
  HOLIDAY_PRESETS_MOCK,
  HOLIDAYS_MOCK,
  OVERTIME_POLICY_MOCK,
  WORK_SCHEDULE_MOCK,
} from '@core/data/work-policy-mock-data';
import { environment } from '../../../../environments/environment';

// ─────────────────────────────────────────────────────────────
// Abstract repository
// ─────────────────────────────────────────────────────────────

export abstract class WorkPolicyRepository {
  // Work schedule
  abstract getWorkSchedule(orgId: string): Observable<WorkScheduleResponse>;
  abstract updateWorkSchedule(orgId: string, dto: UpdateWorkScheduleDto): Observable<WorkScheduleResponse>;

  // Break policy
  abstract getBreakPolicy(orgId: string): Observable<BreakPolicyResponse>;
  abstract updateBreakPolicy(orgId: string, dto: UpdateBreakPolicyDto): Observable<BreakPolicyResponse>;

  // Overtime policy
  abstract getOvertimePolicy(orgId: string): Observable<OvertimePolicyResponse>;
  abstract updateOvertimePolicy(orgId: string, dto: UpdateOvertimePolicyDto): Observable<OvertimePolicyResponse>;

  // Holidays
  abstract getCountries(): Observable<HolidayCountry[]>;
  abstract getHolidayPresets(country: string, year?: number): Observable<HolidayPreset[]>;
  abstract listHolidays(orgId: string): Observable<PublicHoliday[]>;
  abstract createHoliday(orgId: string, dto: CreateHolidayDto): Observable<PublicHoliday>;
  abstract importHolidays(orgId: string, dto: ImportHolidaysDto): Observable<ImportHolidaysResponse>;
  abstract updateHoliday(orgId: string, holidayId: string, dto: UpdateHolidayDto): Observable<PublicHoliday>;
  abstract deleteHoliday(orgId: string, holidayId: string): Observable<void>;
}

// ─────────────────────────────────────────────────────────────
// Mock repository
// ─────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class MockWorkPolicyRepository implements WorkPolicyRepository {
  private schedule = structuredClone(WORK_SCHEDULE_MOCK);
  private breakPolicy = structuredClone(BREAK_POLICY_MOCK);
  private overtimePolicy = structuredClone(OVERTIME_POLICY_MOCK);
  private holidays = structuredClone(HOLIDAYS_MOCK);

  getWorkSchedule(_orgId: string): Observable<WorkScheduleResponse> {
    return of(structuredClone(this.schedule)).pipe(delay(150));
  }

  updateWorkSchedule(_orgId: string, dto: UpdateWorkScheduleDto): Observable<WorkScheduleResponse> {
    this.schedule = { ...this.schedule, ...dto, updatedAt: new Date().toISOString() };
    return of(structuredClone(this.schedule)).pipe(delay(200));
  }

  getBreakPolicy(_orgId: string): Observable<BreakPolicyResponse> {
    return of(structuredClone(this.breakPolicy)).pipe(delay(150));
  }

  updateBreakPolicy(_orgId: string, dto: UpdateBreakPolicyDto): Observable<BreakPolicyResponse> {
    const updated: BreakPolicyResponse = {
      ...this.breakPolicy,
      ...dto,
      durationMins: dto.includeLunchBreak ? (dto.durationMins ?? this.breakPolicy.durationMins) : null,
      breakType: dto.includeLunchBreak ? (dto.breakType ?? this.breakPolicy.breakType) : null,
      updatedAt: new Date().toISOString(),
    };
    this.breakPolicy = updated;
    return of(structuredClone(this.breakPolicy)).pipe(delay(200));
  }

  getOvertimePolicy(_orgId: string): Observable<OvertimePolicyResponse> {
    return of(structuredClone(this.overtimePolicy)).pipe(delay(150));
  }

  updateOvertimePolicy(_orgId: string, dto: UpdateOvertimePolicyDto): Observable<OvertimePolicyResponse> {
    const updated: OvertimePolicyResponse = {
      ...this.overtimePolicy,
      ...dto,
      weeklyThresholdHrs: dto.enabled ? (dto.weeklyThresholdHrs ?? this.overtimePolicy.weeklyThresholdHrs) : null,
      rateMultiplier: dto.enabled ? (dto.rateMultiplier ?? this.overtimePolicy.rateMultiplier) : null,
      updatedAt: new Date().toISOString(),
    };
    this.overtimePolicy = updated;
    return of(structuredClone(this.overtimePolicy)).pipe(delay(200));
  }

  getCountries(): Observable<HolidayCountry[]> {
    return of(structuredClone(HOLIDAY_COUNTRIES_MOCK)).pipe(delay(100));
  }

  getHolidayPresets(country: string, _year?: number): Observable<HolidayPreset[]> {
    const presets = HOLIDAY_PRESETS_MOCK[country] ?? [];
    return of(structuredClone(presets)).pipe(delay(150));
  }

  listHolidays(_orgId: string): Observable<PublicHoliday[]> {
    return of(structuredClone(this.holidays)).pipe(delay(150));
  }

  createHoliday(_orgId: string, dto: CreateHolidayDto): Observable<PublicHoliday> {
    const holiday: PublicHoliday = { id: crypto.randomUUID(), ...dto, enabled: true };
    this.holidays = [...this.holidays, holiday];
    return of(structuredClone(holiday)).pipe(delay(200));
  }

  importHolidays(_orgId: string, dto: ImportHolidaysDto): Observable<ImportHolidaysResponse> {
    const presets = HOLIDAY_PRESETS_MOCK[dto.country] ?? [];
    const holidays: PublicHoliday[] = presets.map((p) => ({
      id: crypto.randomUUID(),
      ...p,
      enabled: true,
    }));
    this.holidays = holidays;
    return of({ imported: holidays.length, holidays: structuredClone(holidays) }).pipe(delay(300));
  }

  updateHoliday(_orgId: string, holidayId: string, dto: UpdateHolidayDto): Observable<PublicHoliday> {
    const idx = this.holidays.findIndex((h) => h.id === holidayId);
    if (idx === -1) throw new Error(`Holiday ${holidayId} not found`);
    this.holidays[idx] = { ...this.holidays[idx], ...dto };
    return of(structuredClone(this.holidays[idx])).pipe(delay(150));
  }

  deleteHoliday(_orgId: string, holidayId: string): Observable<void> {
    this.holidays = this.holidays.filter((h) => h.id !== holidayId);
    return of(undefined).pipe(delay(150));
  }
}

// ─────────────────────────────────────────────────────────────
// API repository
// ─────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class ApiWorkPolicyRepository implements WorkPolicyRepository {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  getWorkSchedule(orgId: string): Observable<WorkScheduleResponse> {
    return this.http.get<WorkScheduleResponse>(`${this.base}/organizations/${orgId}/work-policies/schedule`);
  }

  updateWorkSchedule(orgId: string, dto: UpdateWorkScheduleDto): Observable<WorkScheduleResponse> {
    return this.http.put<WorkScheduleResponse>(`${this.base}/organizations/${orgId}/work-policies/schedule`, dto);
  }

  getBreakPolicy(orgId: string): Observable<BreakPolicyResponse> {
    return this.http.get<BreakPolicyResponse>(`${this.base}/organizations/${orgId}/work-policies/break`);
  }

  updateBreakPolicy(orgId: string, dto: UpdateBreakPolicyDto): Observable<BreakPolicyResponse> {
    return this.http.put<BreakPolicyResponse>(`${this.base}/organizations/${orgId}/work-policies/break`, dto);
  }

  getOvertimePolicy(orgId: string): Observable<OvertimePolicyResponse> {
    return this.http.get<OvertimePolicyResponse>(`${this.base}/organizations/${orgId}/work-policies/overtime`);
  }

  updateOvertimePolicy(orgId: string, dto: UpdateOvertimePolicyDto): Observable<OvertimePolicyResponse> {
    return this.http.put<OvertimePolicyResponse>(`${this.base}/organizations/${orgId}/work-policies/overtime`, dto);
  }

  getCountries(): Observable<HolidayCountry[]> {
    return this.http.get<HolidayCountry[]>(`${this.base}/work-policies/holidays/countries`);
  }

  getHolidayPresets(country: string, year?: number): Observable<HolidayPreset[]> {
    const params: Record<string, string> = { country };
    if (year) params['year'] = String(year);
    return this.http.get<HolidayPreset[]>(`${this.base}/work-policies/holidays/presets`, { params });
  }

  listHolidays(orgId: string): Observable<PublicHoliday[]> {
    return this.http.get<PublicHoliday[]>(`${this.base}/organizations/${orgId}/work-policies/holidays`);
  }

  createHoliday(orgId: string, dto: CreateHolidayDto): Observable<PublicHoliday> {
    return this.http.post<PublicHoliday>(`${this.base}/organizations/${orgId}/work-policies/holidays`, dto);
  }

  importHolidays(orgId: string, dto: ImportHolidaysDto): Observable<ImportHolidaysResponse> {
    return this.http.post<ImportHolidaysResponse>(
      `${this.base}/organizations/${orgId}/work-policies/holidays/import`,
      dto,
    );
  }

  updateHoliday(orgId: string, holidayId: string, dto: UpdateHolidayDto): Observable<PublicHoliday> {
    return this.http.patch<PublicHoliday>(
      `${this.base}/organizations/${orgId}/work-policies/holidays/${holidayId}`,
      dto,
    );
  }

  deleteHoliday(orgId: string, holidayId: string): Observable<void> {
    return this.http.delete<void>(
      `${this.base}/organizations/${orgId}/work-policies/holidays/${holidayId}`,
    );
  }
}

// ─────────────────────────────────────────────────────────────
// Injection token (defaults to mock)
// ─────────────────────────────────────────────────────────────

export const WORK_POLICY_REPOSITORY = new InjectionToken<WorkPolicyRepository>(
  'WORK_POLICY_REPOSITORY',
  {
    providedIn: 'root',
    factory: () => inject(MockWorkPolicyRepository),
  },
);

// ─────────────────────────────────────────────────────────────
// Service
// ─────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class WorkPolicyService {
  private readonly repository = inject<WorkPolicyRepository>(WORK_POLICY_REPOSITORY);

  // Work schedule
  getWorkSchedule(orgId: string): Observable<WorkScheduleResponse> {
    return this.repository.getWorkSchedule(orgId);
  }

  updateWorkSchedule(orgId: string, dto: UpdateWorkScheduleDto): Observable<WorkScheduleResponse> {
    return this.repository.updateWorkSchedule(orgId, dto);
  }

  // Break policy
  getBreakPolicy(orgId: string): Observable<BreakPolicyResponse> {
    return this.repository.getBreakPolicy(orgId);
  }

  updateBreakPolicy(orgId: string, dto: UpdateBreakPolicyDto): Observable<BreakPolicyResponse> {
    return this.repository.updateBreakPolicy(orgId, dto);
  }

  // Overtime policy
  getOvertimePolicy(orgId: string): Observable<OvertimePolicyResponse> {
    return this.repository.getOvertimePolicy(orgId);
  }

  updateOvertimePolicy(orgId: string, dto: UpdateOvertimePolicyDto): Observable<OvertimePolicyResponse> {
    return this.repository.updateOvertimePolicy(orgId, dto);
  }

  // Holidays
  getCountries(): Observable<HolidayCountry[]> {
    return this.repository.getCountries();
  }

  getHolidayPresets(country: string, year?: number): Observable<HolidayPreset[]> {
    return this.repository.getHolidayPresets(country, year);
  }

  listHolidays(orgId: string): Observable<PublicHoliday[]> {
    return this.repository.listHolidays(orgId);
  }

  createHoliday(orgId: string, dto: CreateHolidayDto): Observable<PublicHoliday> {
    return this.repository.createHoliday(orgId, dto);
  }

  importHolidays(orgId: string, dto: ImportHolidaysDto): Observable<ImportHolidaysResponse> {
    return this.repository.importHolidays(orgId, dto);
  }

  updateHoliday(orgId: string, holidayId: string, dto: UpdateHolidayDto): Observable<PublicHoliday> {
    return this.repository.updateHoliday(orgId, holidayId, dto);
  }

  deleteHoliday(orgId: string, holidayId: string): Observable<void> {
    return this.repository.deleteHoliday(orgId, holidayId);
  }
}
