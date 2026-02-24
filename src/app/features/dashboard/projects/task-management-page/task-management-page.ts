import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-task-management-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-xl font-semibold text-slate-900">Task Management</h1>
        <p class="text-sm text-slate-500 mt-1">Manage and track project tasks</p>
      </div>
    </div>
  `,
})
export class TaskManagementPage {}
