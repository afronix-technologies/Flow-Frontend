import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-announcements-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-xl font-semibold text-slate-900">Announcements</h1>
        <p class="text-sm text-slate-500 mt-1">View and manage organization announcements</p>
      </div>
    </div>
  `,
})
export class AnnouncementsPage {}
