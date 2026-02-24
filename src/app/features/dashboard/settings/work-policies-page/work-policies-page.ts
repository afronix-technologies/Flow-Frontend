import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-work-policies-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-xl font-semibold text-slate-900">Work Policies</h1>
        <p class="text-sm text-slate-500 mt-1">Configure work hours, break, and leave policies for your organization</p>
      </div>
    </div>
  `,
})
export class WorkPoliciesPage {}
