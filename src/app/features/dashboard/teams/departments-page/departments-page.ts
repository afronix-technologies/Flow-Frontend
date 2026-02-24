import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-departments-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-xl font-semibold text-slate-900">Departments</h1>
        <p class="text-sm text-slate-500 mt-1">Manage organizational departments</p>
      </div>
    </div>
  `,
})
export class DepartmentsPage {}
