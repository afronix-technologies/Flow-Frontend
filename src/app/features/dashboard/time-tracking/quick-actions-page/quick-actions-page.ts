import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { PageHeader } from '@shared/ui/page-header/page-header';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiSelect } from '@shared/ui/ui-select/ui-select';
import {
  LeaveBalance,
  LeaveOverview,
  LeaveRequest,
} from '@core/models/time-tracking.models';
import { TimeTrackingService } from '@core/services/time-tracking/time-tracking.service';

@Component({
  selector: 'app-quick-actions-page',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeader, UiButton, UiInput, UiSelect],
  templateUrl: './quick-actions-page.html',
  styleUrl: './quick-actions-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuickActionsPage {
  private readonly timeTrackingService = inject(TimeTrackingService);
  private readonly orgId = 'demo-org';

  protected readonly overview = signal<LeaveOverview | null>(null);
  protected readonly selectedLeaveType = signal('annual');
  protected readonly startDate = signal('');
  protected readonly endDate = signal('');
  protected readonly reason = signal('');

  protected readonly balances = computed(() => this.overview()?.balances ?? []);
  protected readonly requests = computed(() => this.overview()?.requests ?? []);
  protected readonly leaveTypes = computed(() => this.overview()?.leaveTypes ?? []);

  constructor() {
    this.timeTrackingService.getLeaveOverview(this.orgId).subscribe((overview) => {
      this.overview.set(overview);
      this.selectedLeaveType.set(overview.leaveTypes[0]?.value ?? 'annual');
    });
  }

  protected trackBalance(_index: number, item: LeaveBalance): string {
    return item.id;
  }

  protected trackRequest(_index: number, item: LeaveRequest): string {
    return item.id;
  }

  protected remainingDays(balance: LeaveBalance): number {
    return balance.totalDays - balance.usedDays;
  }

  protected statusClass(status: LeaveRequest['status']): string {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-50 text-emerald-700';
      case 'Pending':
        return 'bg-amber-50 text-amber-700';
      case 'Needs Review':
        return 'bg-blue-50 text-blue-700';
      default:
        return 'bg-rose-50 text-rose-700';
    }
  }
}
