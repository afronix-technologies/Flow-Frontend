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

import { TimeTrackingEntry, TimeTrackingMetric } from '@core/models/time-tracking.models';
import { TimeTrackingSummary } from '@core/models/time-tracking.models';
import { TimeTrackingService } from '@core/services/time-tracking/time-tracking.service';
import { parseDurationToMins, formatMins } from '@core/utils/time-format.utils';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiCalendar } from '@shared/ui/ui-calendar/ui-calendar';
import { UiSelect } from '@shared/ui/ui-select/ui-select';
import { UiTable, UiTableFooter, UiTableHeader, UiTableRow } from '@shared/ui/ui-table/ui-table';
import { UiTabs } from '@shared/ui/ui-tabs/ui-tabs';

import { EditEntryModal, EditEntryPayload } from './components/edit-entry-modal/edit-entry-modal';
import { EntryTimerService } from './services/entry-timer.service';

@Component({
  selector: 'app-summary-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    UiButton,
    UiCalendar,
    UiSelect,
    UiTable,
    UiTableFooter,
    UiTableHeader,
    UiTableRow,
    UiTabs,
    EditEntryModal,
  ],
  providers: [EntryTimerService],
  templateUrl: './summary-page.html',
  styleUrl: './summary-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SummaryPage {
  private readonly timeTrackingService = inject(TimeTrackingService);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  protected readonly timer = inject(EntryTimerService);

  // ── UI state ──────────────────────────────────────────
  protected readonly selectedView         = signal('list');
  protected readonly selectedQuickAction  = signal('quick-actions');
  protected readonly selectedProject      = signal('');
  protected readonly selectedDate         = signal<Date | null>(null);
  protected readonly isCalendarOpen       = signal(false);
  protected readonly activePopoverId      = signal<string | null>(null);
  protected readonly editModalVisible     = signal(false);
  protected readonly editModalMode        = signal<'start' | 'edit'>('edit');
  protected readonly editEntry            = signal<TimeTrackingEntry | null>(null);

  // ── Server data ───────────────────────────────────────
  private readonly summary = signal<TimeTrackingSummary | null>(null);

  // ── Derived ───────────────────────────────────────────
  protected readonly metricCards      = computed(() => this.summary()?.metrics ?? []);
  protected readonly entries          = computed(() => {
    const key = this.selectedDate() ? this.dateKey(this.selectedDate()!) : null;
    return (this.summary()?.entries ?? []).filter((e) => e.entryDate === key);
  });
  protected readonly viewOptions      = computed(() => this.summary()?.taskViews ?? []);
  protected readonly quickActionOptions = computed(() => this.summary()?.quickActions ?? []);
  protected readonly projectOptions   = computed(() => this.summary()?.startTaskProjects ?? []);
  protected readonly selectedDateLabel = computed(() => this.formatDateLabel(this.selectedDate()));

  protected readonly weekDays = computed(() => {
    const selected = this.selectedDate();
    if (!selected) return [];
    const allEntries = this.summary()?.entries ?? [];
    const monday = this.mondayOf(selected);
    const selectedKey = this.dateKey(selected);

    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      const key = this.dateKey(date);
      const dayEntries = allEntries.filter((e) => e.entryDate === key);
      const totalMins = dayEntries.reduce((s, e) => s + parseDurationToMins(e.duration), 0);
      return {
        date,
        dateKey: key,
        label: new Intl.DateTimeFormat('en-GB', { weekday: 'short' }).format(date),
        total: formatMins(totalMins),
        isSelected: key === selectedKey,
        hasEntries: dayEntries.length > 0,
      };
    });
  });

  protected readonly weekLabel = computed(() => {
    const first = this.weekDays()[0]?.date;
    return first
      ? new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(first)
      : '';
  });

  protected readonly triggerLabel = computed(() => {
    if (this.selectedView() === 'week') {
      const days = this.weekDays();
      const first = days[0]?.date;
      const last  = days[6]?.date;
      if (!first || !last) return '';
      const fmt = (d: Date) =>
        new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(d);
      return `${fmt(first)} – ${fmt(last)} ${last.getFullYear()}`;
    }
    return this.selectedDateLabel();
  });

  protected readonly weekEntries = computed(() => {
    const keys = new Set(this.weekDays().map((d) => d.dateKey));
    return (this.summary()?.entries ?? []).filter((e) => keys.has(e.entryDate));
  });

  protected readonly weekDayTotals = computed(() => {
    const totals: Record<string, number> = {};
    for (const d of this.weekDays()) totals[d.dateKey] = 0;
    for (const e of this.weekEntries()) {
      totals[e.entryDate] = (totals[e.entryDate] ?? 0) + parseDurationToMins(e.duration);
    }
    return totals;
  });

  protected readonly weekDayTotalsFormatted = computed(() => {
    const result: Record<string, string> = {};
    for (const [key, mins] of Object.entries(this.weekDayTotals())) result[key] = formatMins(mins);
    return result;
  });

  protected readonly entryTotals = computed(() => {
    const all = this.entries();
    const total    = all.reduce((s, e) => s + parseDurationToMins(e.duration), 0);
    const billable = all.filter((e) => e.billingType === 'Billable')
                        .reduce((s, e) => s + parseDurationToMins(e.duration), 0);
    return {
      total:      formatMins(total),
      billable:   formatMins(billable),
      nonBillable: formatMins(total - billable),
      count: all.length,
    };
  });

  constructor() {
    this.timeTrackingService.getSummary('demo-org').subscribe((data) => {
      this.summary.set(data);
      this.selectedQuickAction.set(data.quickActions[0]?.value ?? '');
      this.selectedView.set(data.taskViews[0]?.value ?? 'list');
      this.selectedProject.set(data.startTaskProjects[0]?.value ?? '');
      this.selectedDate.set(this.parseDate(data.currentDate));
    });
  }

  // ── Event handlers ────────────────────────────────────

  @HostListener('document:click', ['$event'])
  protected onDocumentClick(event: Event): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.isCalendarOpen.set(false);
      this.activePopoverId.set(null);
    }
  }

  protected openEditModal(entry: TimeTrackingEntry, mode: 'start' | 'edit' = 'edit'): void {
    this.editEntry.set(entry);
    this.editModalMode.set(mode);
    this.editModalVisible.set(true);
  }

  protected onEntryUpdate(payload: EditEntryPayload): void {
    if (this.editModalMode() === 'start') {
      this.timer.start(payload.entryId, payload.hours, payload.minutes);
    } else {
      this.timer.updateDuration(payload.entryId, payload.hours, payload.minutes);
    }
  }

  protected toggleCalendar(event: Event): void {
    event.stopPropagation();
    this.isCalendarOpen.update((v) => !v);
  }

  protected onDateSelected(date: Date | null): void {
    if (!date) return;
    this.selectedDate.set(date);
    this.isCalendarOpen.set(false);
  }

  protected togglePopover(entryId: string, event: Event): void {
    event.stopPropagation();
    this.activePopoverId.update((cur) => (cur === entryId ? null : entryId));
  }

  protected selectWeekDay(date: Date): void { this.selectedDate.set(date); }
  protected goToPrevWeek(): void { this.shiftWeek(-7); }
  protected goToNextWeek(): void { this.shiftWeek(7); }
  protected setView(value: string): void { this.selectedView.set(value); }

  // ── Display helpers ───────────────────────────────────

  protected metricAccent(metric: TimeTrackingMetric): string {
    return metric.accentClass ?? 'text-slate-900';
  }

  protected billingTone(billingType: TimeTrackingEntry['billingType']): string {
    return billingType === 'Billable'
      ? 'bg-emerald-50 text-emerald-700'
      : 'bg-slate-100 text-slate-600';
  }

  protected entryStatusLabel(entryId: string): string {
    return this.timer.isRunning(entryId) ? 'Running' : 'Not Started';
  }

  protected trackById(_i: number, item: { id: string }): string { return item.id; }

  // ── Private helpers ───────────────────────────────────

  private shiftWeek(days: number): void {
    this.selectedDate.update((d) => {
      if (!d) return d;
      const next = new Date(d);
      next.setDate(d.getDate() + days);
      return next;
    });
  }

  private mondayOf(date: Date): Date {
    const dow = date.getDay();
    const monday = new Date(date);
    monday.setDate(date.getDate() - (dow === 0 ? 6 : dow - 1));
    return monday;
  }

  private dateKey(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  private parseDate(value: string): Date {
    const [y, m, d] = value.split('-').map(Number);
    return new Date(y, (m ?? 1) - 1, d ?? 1);
  }

  private formatDateLabel(date: Date | null): string {
    if (!date) return this.summary()?.currentDateLabel ?? '';
    return new Intl.DateTimeFormat('en-GB', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    }).format(date);
  }
}
