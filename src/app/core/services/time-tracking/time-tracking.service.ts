import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  ApprovalsOverview,
  LeaveOverview,
  TimeTrackingSummary,
} from '@core/models/time-tracking.models';
import {
  TIME_TRACKING_REPOSITORY,
  TimeTrackingRepository,
} from './time-tracking.repository';

@Injectable({ providedIn: 'root' })
export class TimeTrackingService {
  private readonly repository = inject<TimeTrackingRepository>(TIME_TRACKING_REPOSITORY);

  getSummary(orgId: string): Observable<TimeTrackingSummary> {
    return this.repository.getSummary(orgId);
  }

  getLeaveOverview(orgId: string): Observable<LeaveOverview> {
    return this.repository.getLeaveOverview(orgId);
  }

  getApprovalsOverview(orgId: string): Observable<ApprovalsOverview> {
    return this.repository.getApprovalsOverview(orgId);
  }
}
