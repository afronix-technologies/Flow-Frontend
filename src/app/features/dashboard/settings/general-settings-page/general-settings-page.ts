import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-general-settings-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-xl font-semibold text-slate-900">General Settings</h1>
        <p class="text-sm text-slate-500 mt-1">Manage your organization's general configuration</p>
      </div>
    </div>
  `,
})
export class GeneralSettingsPage {}
