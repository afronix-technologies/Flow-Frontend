import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';

import { PageHeader } from '@shared/ui/page-header/page-header';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { ApprovalItem, ApprovalsOverview, TimeTrackingMetric } from '@core/models/time-tracking.models';
import { TimeTrackingService } from '@core/services/time-tracking/time-tracking.service';

@Component({
  selector: 'app-upcoming-deadlines-page',
  standalone: true,
  imports: [CommonModule, PageHeader, UiButton],
  templateUrl: './upcoming-deadlines-page.html',
  styleUrl: './upcoming-deadlines-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UpcomingDeadlinesPage {
  private readonly timeTrackingService = inject(TimeTrackingService);
  private readonly orgId = 'demo-org';

  protected readonly overview = signal<ApprovalsOverview | null>(null);
  protected readonly metrics = computed(() => this.overview()?.metrics ?? []);
  protected readonly requests = computed(() => this.overview()?.requests ?? []);

  constructor() {
    this.timeTrackingService.getApprovalsOverview(this.orgId).subscribe((overview) => {
      this.overview.set(overview);
    });
  }

  protected trackMetric(_index: number, item: TimeTrackingMetric): string {
    return item.id;
  }

  protected trackRequest(_index: number, item: ApprovalItem): string {
    return item.id;
  }

  protected statusClass(status: ApprovalItem['status']): string {
    return status === 'Escalated'
      ? 'bg-rose-50 text-rose-700'
      : 'bg-amber-50 text-amber-700';
  }
}
