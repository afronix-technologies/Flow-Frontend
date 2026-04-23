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

import {
  ComplianceAlert,
  ProjectHealthItem,
  ProjectStaffShortcut,
  TimeTrackingEntry,
  TimeTrackingMetric,
  TimeTrackingPerson,
  TimeTrackingSummary,
} from '@core/models/time-tracking.models';
import { RbacService } from '@core/services/rbac.service';
import { TimeTrackingService } from '@core/services/time-tracking/time-tracking.service';
import { parseDurationToMins, formatMins } from '@core/utils/time-format.utils';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiCalendar } from '@shared/ui/ui-calendar/ui-calendar';
import { UiSelect } from '@shared/ui/ui-select/ui-select';
import {
  SummaryCardIconSlot,
  SummaryCardValueSlot,
  UiSummaryStatCard,
} from '@shared/ui/ui-summary-stat-card/ui-summary-stat-card';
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
    UiSummaryStatCard,
    SummaryCardIconSlot,
    SummaryCardValueSlot,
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
  private readonly rbacService = inject(RbacService);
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
  protected readonly summary = signal<TimeTrackingSummary | null>(null);

  // ── Derived ───────────────────────────────────────────
  protected readonly roleDefinition = computed(() => this.rbacService.getCurrentDefinition());
  protected readonly summaryConfig = computed(() => this.rbacService.getSummaryPageConfig());
  protected readonly metricCards      = computed(() => this.summary()?.metrics ?? []);
  protected readonly attendanceSnapshot = computed(() => this.summary()?.attendanceSnapshot ?? []);
  protected readonly teamLiveMembers = computed(() => this.summary()?.teamLiveMembers ?? []);
  protected readonly pendingApprovals = computed(() => this.summary()?.pendingApprovals ?? []);
  protected readonly complianceAlerts = computed(() => this.summary()?.complianceAlerts ?? []);
  protected readonly projectHealth = computed(() => this.summary()?.projectHealth ?? []);
  protected readonly projectStaffShortcuts = computed(() => this.summary()?.projectStaffShortcuts ?? []);
  protected readonly billingSummary = computed(() => this.summary()?.billingSummary ?? []);
  protected readonly productivityBreakdown = computed(() => this.summary()?.productivityBreakdown ?? null);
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

  protected readonly liveMetrics = computed(() => {
    const entries = this.entries();

    let totalSecs    = 0;
    let billableSecs = 0;

    for (const entry of entries) {
      const secs = this.timer.entrySeconds(entry);
      totalSecs += secs;
      if (entry.billingType === 'Billable') billableSecs += secs;
    }

    const runningCount   = entries.filter((e) => this.timer.isRunning(e.id)).length;
    const billableCount  = entries.filter((e) => e.billingType === 'Billable').length;
    const productivity   = totalSecs > 0 ? Math.round((billableSecs / totalSecs) * 100) : 0;
    const totalHrs       = totalSecs / 3600;

    return {
      projects:     String(runningCount),
      hours:        totalSecs < 60
                      ? `${totalSecs}s`
                      : totalHrs < 1
                        ? `${Math.floor(totalSecs / 60)}mins`
                        : `${totalHrs.toFixed(1)}hrs`,
      billable:     String(billableCount),
      productivity: `${productivity}%`,
    };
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

  protected readonly totalBillableHours = computed(() => {
    const totalMinutes = this.billingSummary().reduce(
      (sum, item) => sum + parseDurationToMins(item.billableHours),
      0,
    );
    return formatMins(totalMinutes);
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

  protected stopEntry(entryId: string): void {
    this.timer.stop(entryId);
  }

  protected toggleCalendar(event: Event): void {
    event.stopPropagation();
    this.isCalendarOpen.update((v) => !v);
  }

  protected onDateChange(date: Date | null): void {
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

  protected personTone(person: TimeTrackingPerson): string {
    return person.accentClass ?? 'bg-slate-100 text-slate-700';
  }

  protected alertTone(alert: ComplianceAlert): string {
    switch (alert.severity) {
      case 'high':
        return 'bg-rose-50 text-rose-700';
      case 'medium':
        return 'bg-amber-50 text-amber-700';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  }

  protected projectHealthTone(item: ProjectHealthItem): string {
    return item.statusLabel.toLowerCase().includes('risk')
      ? 'bg-rose-50 text-rose-700'
      : 'bg-amber-50 text-amber-700';
  }

  protected staffCoverageWidth(item: ProjectStaffShortcut): string {
    const total = item.assignedMembers + item.openSlots;
    if (total <= 0) return '0%';
    return `${Math.round((item.assignedMembers / total) * 100)}%`;
  }

  protected liveMetricValue(metricId: string, fallback: string): string {
    const live = this.liveMetrics();
    return (live as Record<string, string>)[metricId] ?? fallback;
  }

  protected entryStatusLabel(entryId: string): string {
    return this.timer.isRunning(entryId) ? 'Running' : 'Not Started';
  }

  protected isRunning(entryId: string): boolean {
    return this.timer.isRunning(entryId);
  }

  protected entryDuration(entry: TimeTrackingEntry): string {
    return this.timer.entryDuration(entry);
  }

  protected tooltipFor(entryId: string): string | null {
    return this.timer.tooltipFor(entryId);
  }

  protected trackById(_i: number, item: { id: string }): string { return item.id; }
  protected trackMetric(_i: number, item: TimeTrackingMetric): string { return item.id; }
  protected trackPerson(_i: number, item: TimeTrackingPerson): string { return item.id; }
  protected trackAlert(_i: number, item: ComplianceAlert): string { return item.id; }
  protected trackProjectHealth(_i: number, item: ProjectHealthItem): string { return item.id; }
  protected trackShortcut(_i: number, item: ProjectStaffShortcut): string { return item.id; }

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
