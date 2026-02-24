import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-approvals-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-xl font-semibold text-slate-900">Approvals</h1>
        <p class="text-sm text-slate-500 mt-1">Review and approve time tracking requests</p>
      </div>
    </div>
  `,
})
export class ApprovalsPage {}
