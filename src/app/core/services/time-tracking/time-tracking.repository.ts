import { inject, Injectable, InjectionToken } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, delay, of } from 'rxjs';

import {
  ApprovalsOverview,
  LeaveOverview,
  TimeTrackingSummary,
} from '@core/models/time-tracking.models';
import {
  APPROVALS_OVERVIEW_MOCK,
  LEAVE_OVERVIEW_MOCK,
  TIME_TRACKING_SUMMARY_MOCK,
} from '@core/data/time-tracking-mock-data';
import { environment } from '../../../../environments/environment';

export abstract class TimeTrackingRepository {
  abstract getSummary(orgId: string): Observable<TimeTrackingSummary>;
  abstract getLeaveOverview(orgId: string): Observable<LeaveOverview>;
  abstract getApprovalsOverview(orgId: string): Observable<ApprovalsOverview>;
}

@Injectable({ providedIn: 'root' })
export class MockTimeTrackingRepository implements TimeTrackingRepository {
  getSummary(_orgId: string): Observable<TimeTrackingSummary> {
    return of(structuredClone(TIME_TRACKING_SUMMARY_MOCK)).pipe(delay(140));
  }

  getLeaveOverview(_orgId: string): Observable<LeaveOverview> {
    return of(structuredClone(LEAVE_OVERVIEW_MOCK)).pipe(delay(160));
  }

  getApprovalsOverview(_orgId: string): Observable<ApprovalsOverview> {
    return of(structuredClone(APPROVALS_OVERVIEW_MOCK)).pipe(delay(180));
  }
}

@Injectable({ providedIn: 'root' })
export class ApiTimeTrackingRepository implements TimeTrackingRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/organizations`;

  getSummary(orgId: string): Observable<TimeTrackingSummary> {
    return this.http.get<TimeTrackingSummary>(`${this.baseUrl}/${orgId}/time-tracking/summary`);
  }

  getLeaveOverview(orgId: string): Observable<LeaveOverview> {
    return this.http.get<LeaveOverview>(`${this.baseUrl}/${orgId}/time-tracking/leave`);
  }

  getApprovalsOverview(orgId: string): Observable<ApprovalsOverview> {
    return this.http.get<ApprovalsOverview>(`${this.baseUrl}/${orgId}/time-tracking/approvals`);
  }
}

export const TIME_TRACKING_REPOSITORY = new InjectionToken<TimeTrackingRepository>(
  'TIME_TRACKING_REPOSITORY',
  {
    providedIn: 'root',
    factory: () => inject(MockTimeTrackingRepository),
  },
);
