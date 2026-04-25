import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-security-page',
  standalone: true,
  template: `<div class="p-6">
    <h1 class="text-2xl font-bold">Security</h1>
    <p class="text-slate-600 mt-2">Two-factor authentication, sessions, and security settings</p>
  </div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SecurityPage {}
