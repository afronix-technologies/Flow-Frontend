/**
 * Audit Log Page Component
 *
 * Displays system activity logs with filtering, pagination, and export capabilities.
 * Uses signals for reactive state management and services for business logic.
 */

import { CommonModule } from '@angular/common';
import { Component, ChangeDetectionStrategy, inject, signal, computed, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AuditLogEntry, AuditLogFilter } from '@core/models/audit-log.models';
import { AuditLogService } from '@core/services/audit-log.service';
import {
  AUDIT_LOG_STATUS_OPTIONS,
  AUDIT_LOG_SEVERITY_OPTIONS,
  AUDIT_LOG_ACTION_COLOR_MAP,
  AUDIT_LOG_SEVERITY_COLOR_MAP,
  AUDIT_LOG_STATUS_COLOR_MAP,
  DEFAULT_PAGE_SIZE,
} from '@core/data/audit-log.constants';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiSelect } from '@shared/ui/ui-select/ui-select';
import { UiTable, UiTableHeader, UiTableRow, UiTableFooter } from '@shared/ui/ui-table/ui-table';
import { UiChip } from '@shared/ui/ui-chip/ui-chip';
import { UiCard } from '@shared/ui/ui-card/ui-card';
import { PageHeader } from '@shared/ui/page-header/page-header';

@Component({
  selector: 'app-audit-log-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    UiButton,
    UiInput,
    UiSelect,
    UiTable,
    UiTableHeader,
    UiTableRow,
    UiTableFooter,
    UiChip,
    UiCard,
    PageHeader,
  ],
  templateUrl: './audit-log-page.html',
  styleUrl: './audit-log-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuditLogPage implements OnInit {
  private readonly auditLogService = inject(AuditLogService);

  // ── Constants (from configuration) ──────────────
  protected readonly statusOptions = AUDIT_LOG_STATUS_OPTIONS;
  protected readonly severityOptions = AUDIT_LOG_SEVERITY_OPTIONS;

  // ── UI State ────────────────────────────────────
  protected readonly currentPage = signal(1);
  protected readonly pageSize = signal(DEFAULT_PAGE_SIZE);
  protected readonly isLoading = signal(false);
  protected readonly isExporting = signal(false);

  // ── Filter State ────────────────────────────────
  protected readonly filterAction = signal('');
  protected readonly filterResourceType = signal('');
  protected readonly filterStatus = signal('');
  protected readonly filterSeverity = signal('');
  protected readonly filterActor = signal('');

  // ── Server Data ─────────────────────────────────
  protected readonly entries = signal<AuditLogEntry[]>([]);
  protected readonly totalCount = signal(0);
  protected readonly availableActions = signal<string[]>([]);
  protected readonly availableResourceTypes = signal<string[]>([]);

  // ── Derived State ───────────────────────────────
  protected readonly actionOptions = computed(() =>
    this.availableActions().map((a) => ({ label: a, value: a })),
  );

  protected readonly resourceTypeOptions = computed(() =>
    this.availableResourceTypes().map((r) => ({ label: r, value: r })),
  );

  protected readonly activeFilterCount = computed(() => {
    let count = 0;
    if (this.filterAction()) count++;
    if (this.filterResourceType()) count++;
    if (this.filterStatus()) count++;
    if (this.filterSeverity()) count++;
    if (this.filterActor()) count++;
    return count;
  });

  protected readonly totalPages = computed(() =>
    Math.ceil(this.totalCount() / this.pageSize()),
  );

  protected readonly hasNextPage = computed(() =>
    this.currentPage() < this.totalPages(),
  );

  protected readonly hasPrevPage = computed(() =>
    this.currentPage() > 1,
  );

  protected readonly displayRange = computed(() => {
    const from = (this.currentPage() - 1) * this.pageSize() + 1;
    const to = Math.min(this.currentPage() * this.pageSize(), this.totalCount());
    return { from, to };
  });

  ngOnInit(): void {
    this.loadAvailableFilters();
    this.loadEntries();
  }

  // ── Event Handlers ──────────────────────────────

  protected applyFilters(): void {
    this.currentPage.set(1);
    this.loadEntries();
  }

  protected clearFilters(): void {
    this.filterAction.set('');
    this.filterResourceType.set('');
    this.filterStatus.set('');
    this.filterSeverity.set('');
    this.filterActor.set('');
    this.currentPage.set(1);
    this.loadEntries();
  }

  protected nextPage(): void {
    if (this.hasNextPage()) {
      this.currentPage.update((p) => p + 1);
      this.loadEntries();
    }
  }

  protected prevPage(): void {
    if (this.hasPrevPage()) {
      this.currentPage.update((p) => p - 1);
      this.loadEntries();
    }
  }

  protected exportCSV(): void {
    this.isExporting.set(true);
    const filter = this.buildFilter();

    this.auditLogService.exportToCSV(filter).subscribe({
      next: (blob) => {
        this.downloadBlob(blob, `audit-log-${new Date().toISOString().split('T')[0]}.csv`);
        this.isExporting.set(false);
      },
      error: () => {
        this.isExporting.set(false);
      },
    });
  }

  // ── Display Helpers ────────────────────────────

  protected getActionBadgeClass(action: string): string {
    return AUDIT_LOG_ACTION_COLOR_MAP[action] ?? 'bg-slate-100 text-slate-600';
  }

  protected getStatusBadgeClass(status: string): string {
    return AUDIT_LOG_STATUS_COLOR_MAP[status] ?? 'bg-slate-50 text-slate-600';
  }

  protected getSeverityBadgeClass(severity: string): string {
    return AUDIT_LOG_SEVERITY_COLOR_MAP[severity] ?? 'bg-slate-50 text-slate-600';
  }

  protected formatDate(dateString: string): string {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(date);
  }

  protected trackById(_i: number, item: AuditLogEntry): string {
    return item.id;
  }

  // ── Private Helpers ────────────────────────────

  private loadEntries(): void {
    this.isLoading.set(true);
    const filter = this.buildFilter();

    this.auditLogService.getEntries(this.currentPage(), this.pageSize(), filter).subscribe({
      next: (response) => {
        this.entries.set(response.entries);
        this.totalCount.set(response.total);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  private loadAvailableFilters(): void {
    this.auditLogService.getAvailableActions().subscribe((actions) => {
      this.availableActions.set(actions);
    });

    this.auditLogService.getAvailableResourceTypes().subscribe((types) => {
      this.availableResourceTypes.set(types);
    });
  }

  private buildFilter(): AuditLogFilter {
    return {
      action: this.filterAction() as any,
      resourceType: this.filterResourceType(),
      status: this.filterStatus() as any,
      severity: this.filterSeverity() as any,
      actor: this.filterActor(),
    };
  }

  private downloadBlob(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }
}
