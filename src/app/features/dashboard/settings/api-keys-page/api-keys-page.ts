import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-api-keys-page',
  standalone: true,
  template: `<div class="p-6">
    <h1 class="text-2xl font-bold">API Keys</h1>
    <p class="text-slate-600 mt-2">Manage developer API keys and tokens</p>
  </div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApiKeysPage {}
