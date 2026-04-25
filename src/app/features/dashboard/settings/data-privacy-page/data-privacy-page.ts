import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-data-privacy-page',
  standalone: true,
  template: `<div class="p-6">
    <h1 class="text-2xl font-bold">Data & Privacy</h1>
    <p class="text-slate-600 mt-2">Data export, GDPR compliance, and deletion options</p>
  </div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataPrivacyPage {}
