import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-teams-privacy-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-xl font-semibold text-slate-900">Privacy</h1>
        <p class="text-sm text-slate-500 mt-1">Team privacy and visibility settings</p>
      </div>
    </div>
  `,
})
export class TeamsPrivacyPage {}
