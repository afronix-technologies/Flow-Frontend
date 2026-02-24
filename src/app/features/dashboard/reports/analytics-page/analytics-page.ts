import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-analytics-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-xl font-semibold text-slate-900">Analytics</h1>
        <p class="text-sm text-slate-500 mt-1">View organization analytics and insights</p>
      </div>
    </div>
  `,
})
export class AnalyticsPage {}
