import { Component, ChangeDetectionStrategy } from '@angular/core';

import { WorkScheduleSection } from './sections/work-schedule-section/work-schedule-section';
import { BreakPolicySection } from './sections/break-policy-section/break-policy-section';
import { OvertimePolicySection } from './sections/overtime-policy-section/overtime-policy-section';
import { PublicHolidaysSection } from './sections/public-holidays-section/public-holidays-section';

@Component({
  selector: 'app-work-policies-page',
  standalone: true,
  imports: [
    WorkScheduleSection,
    BreakPolicySection,
    OvertimePolicySection,
    PublicHolidaysSection,
  ],
  templateUrl: './work-policies-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPoliciesPage {}
