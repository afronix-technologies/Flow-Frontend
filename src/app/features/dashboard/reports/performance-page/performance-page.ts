import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-performance-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-xl font-semibold text-slate-900">Performance</h1>
        <p class="text-sm text-slate-500 mt-1">Track and review employee performance</p>
      </div>
    </div>
  `,
})
export class PerformancePage {}
