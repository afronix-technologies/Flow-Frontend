import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-notifications-page',
  standalone: true,
  template: `<div class="p-6">
    <h1 class="text-2xl font-bold">Notifications</h1>
    <p class="text-slate-600 mt-2">Email and alert preferences</p>
  </div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationsPage {}
