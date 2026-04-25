import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-integrations-page',
  standalone: true,
  template: `<div class="p-6">
    <h1 class="text-2xl font-bold">Integrations</h1>
    <p class="text-slate-600 mt-2">Connect third-party services (Slack, Teams, etc)</p>
  </div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IntegrationsPage {}
