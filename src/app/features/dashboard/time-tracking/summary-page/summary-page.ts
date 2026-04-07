import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  HostListener,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { PageHeader } from '@shared/ui/page-header/page-header';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiCalendar } from '@shared/ui/ui-calendar/ui-calendar';
import { UiSelect } from '@shared/ui/ui-select/ui-select';
import { UiTable, UiTableHeader, UiTableRow } from '@shared/ui/ui-table/ui-table';
import { UiTabs } from '@shared/ui/ui-tabs/ui-tabs';
import {
  TimeTrackingEntry,
  TimeTrackingMetric,
  TimeTrackingSummary,
} from '@core/models/time-tracking.models';
import { TimeTrackingService } from '@core/services/time-tracking/time-tracking.service';

@Component({
  selector: 'app-summary-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    PageHeader,
    UiButton,
    UiCalendar,
    UiSelect,
    UiTable,
    UiTableHeader,
    UiTableRow,
    UiTabs,
  ],
  templateUrl: './summary-page.html',
  styleUrl: './summary-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SummaryPage {
  private readonly timeTrackingService = inject(TimeTrackingService);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly orgId = 'demo-org';

  protected readonly summary = signal<TimeTrackingSummary | null>(null);
  protected readonly selectedView = signal('list');
  protected readonly selectedQuickAction = signal('quick-actions');
  protected readonly selectedProject = signal('wazi-marketing-site');
  protected readonly selectedDate = signal<Date | null>(null);
  protected readonly isCalendarOpen = signal(false);

  protected readonly metricCards = computed(() => this.summary()?.metrics ?? []);
  protected readonly entries = computed(() => {
    const selectedDate = this.selectedDate();
    const selectedDateKey = selectedDate ? this.formatDateKey(selectedDate) : null;
    return (this.summary()?.entries ?? []).filter((entry) => entry.entryDate === selectedDateKey);
  });
  protected readonly viewOptions = computed(() => this.summary()?.taskViews ?? []);
  protected readonly quickActionOptions = computed(() => this.summary()?.quickActions ?? []);
  protected readonly projectOptions = computed(() => this.summary()?.startTaskProjects ?? []);
  protected readonly selectedDateLabel = computed(() => this.formatDateLabel(this.selectedDate()));

  constructor() {
    this.timeTrackingService.getSummary(this.orgId).subscribe((summary) => {
      this.summary.set(summary);
      this.selectedQuickAction.set(summary.quickActions[0]?.value ?? 'quick-actions');
      this.selectedView.set(summary.taskViews[0]?.value ?? 'list');
      this.selectedProject.set(summary.startTaskProjects[0]?.value ?? '');
      this.selectedDate.set(this.parseDate(summary.currentDate));
    });
  }

  @HostListener('document:click', ['$event'])
  protected onDocumentClick(event: Event): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.isCalendarOpen.set(false);
    }
  }

  protected trackById(_index: number, item: TimeTrackingMetric | TimeTrackingEntry): string {
    return item.id;
  }

  protected setView(value: string): void {
    this.selectedView.set(value);
  }

  protected metricAccent(metric: TimeTrackingMetric): string {
    return metric.accentClass ?? 'text-slate-900';
  }

  protected billingTone(billingType: TimeTrackingEntry['billingType']): string {
    return billingType === 'Billable'
      ? 'bg-emerald-50 text-emerald-700'
      : 'bg-slate-100 text-slate-600';
  }

  protected toggleCalendar(event?: Event): void {
    event?.stopPropagation();
    this.isCalendarOpen.update((current) => !current);
  }

  protected onDateChange(value: Date | null): void {
    if (!value) {
      return;
    }

    this.selectedDate.set(value);
    this.isCalendarOpen.set(false);
  }

  private formatDateLabel(value: Date | null): string {
    if (!value) {
      return this.summary()?.currentDateLabel ?? '';
    }

    return new Intl.DateTimeFormat('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(value);
  }

  private formatDateKey(value: Date): string {
    const year = value.getFullYear();
    const month = `${value.getMonth() + 1}`.padStart(2, '0');
    const day = `${value.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private parseDate(value: string): Date {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, (month ?? 1) - 1, day ?? 1);
  }
}
