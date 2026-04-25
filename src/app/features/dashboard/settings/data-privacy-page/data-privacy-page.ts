/**
 * Data & Privacy Page Component
 *
 * Manages user data privacy controls including exports, deletions,
 * access logs, and third-party integrations with comprehensive controls.
 */

import { CommonModule } from '@angular/common';
import { Component, ChangeDetectionStrategy, inject, signal, computed, OnInit } from '@angular/core';

import { DataPrivacyService } from '@core/services/data-privacy.service';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiSelect } from '@shared/ui/ui-select/ui-select';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiAlert } from '@shared/ui/ui-alert/ui-alert';
import { UiTable, UiTableHeader, UiTableRow } from '@shared/ui/ui-table/ui-table';

@Component({
  selector: 'app-data-privacy-page',
  standalone: true,
  imports: [CommonModule, PageHeader, UiButton, UiSelect, UiInput, UiAlert, UiTable, UiTableHeader, UiTableRow],
  templateUrl: './data-privacy-page.html',
  styleUrl: './data-privacy-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataPrivacyPage implements OnInit {
  private readonly dataPrivacyService = inject(DataPrivacyService);

  // ── UI State ────────────────────────────────────
  protected readonly isExportingData = signal(false);
  protected readonly isDeletingData = signal(false);
  protected readonly isLoadingAccessLogs = signal(false);
  protected readonly isLoadingIntegrations = signal(false);
  protected readonly currentAccessLogPage = signal(1);
  protected readonly pageSize = signal(10);

  // ── Data State ──────────────────────────────────
  protected readonly accessLogs = signal<any[]>([]);
  protected readonly totalAccessLogs = signal(0);
  protected readonly thirdPartyApps = signal<any[]>([]);
  protected readonly lastDataExportDate = signal<string | null>(null);
  protected readonly dataExportStatuses = signal<any[]>([]);

  // ── Derived State ───────────────────────────────
  protected readonly totalAccessPages = computed(() =>
    Math.ceil(this.totalAccessLogs() / this.pageSize())
  );

  protected readonly hasNextAccessPage = computed(() =>
    this.currentAccessLogPage() < this.totalAccessPages()
  );

  protected readonly hasPrevAccessPage = computed(() =>
    this.currentAccessLogPage() > 1
  );

  protected readonly displayAccessRange = computed(() => {
    const from = (this.currentAccessLogPage() - 1) * this.pageSize() + 1;
    const to = Math.min(this.currentAccessLogPage() * this.pageSize(), this.totalAccessLogs());
    return { from, to };
  });

  ngOnInit(): void {
    this.loadAccessLogs();
    this.loadThirdPartyApps();
    this.loadDataExportStatus();
  }

  // ── Event Handlers ──────────────────────────────

  protected requestDataExport(): void {
    this.isExportingData.set(true);
    this.dataPrivacyService.requestDataExport().subscribe({
      next: () => {
        this.isExportingData.set(false);
        this.loadDataExportStatus();
      },
      error: () => {
        this.isExportingData.set(false);
      },
    });
  }

  protected requestDataDeletion(): void {
    if (!confirm('Are you sure? This action cannot be undone. All your data will be permanently deleted.')) {
      return;
    }

    this.isDeletingData.set(true);
    this.dataPrivacyService.requestDataDeletion().subscribe({
      next: () => {
        this.isDeletingData.set(false);
      },
      error: () => {
        this.isDeletingData.set(false);
      },
    });
  }

  protected revokeAppAccess(appId: string): void {
    this.dataPrivacyService.revokeAppAccess(appId).subscribe({
      next: () => {
        this.loadThirdPartyApps();
      },
    });
  }

  protected nextAccessPage(): void {
    if (this.hasNextAccessPage()) {
      this.currentAccessLogPage.update((p) => p + 1);
      this.loadAccessLogs();
    }
  }

  protected prevAccessPage(): void {
    if (this.hasPrevAccessPage()) {
      this.currentAccessLogPage.update((p) => p - 1);
      this.loadAccessLogs();
    }
  }

  // ── Display Helpers ────────────────────────────

  protected formatDate(dateString: string): string {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }

  protected getAccessLevelBadgeClass(level: string): string {
    const classes: Record<string, string> = {
      read: 'bg-blue-50 text-blue-700',
      write: 'bg-amber-50 text-amber-700',
      admin: 'bg-rose-50 text-rose-700',
    };
    return classes[level] ?? 'bg-slate-50 text-slate-600';
  }

  protected getStatusBadgeClass(status: string): string {
    const classes: Record<string, string> = {
      active: 'bg-emerald-50 text-emerald-700',
      pending: 'bg-amber-50 text-amber-700',
      revoked: 'bg-slate-50 text-slate-600',
    };
    return classes[status] ?? 'bg-slate-50 text-slate-600';
  }

  protected trackById(_i: number, item: any): string {
    return item.id;
  }

  // ── Private Helpers ────────────────────────────

  private loadAccessLogs(): void {
    this.isLoadingAccessLogs.set(true);
    this.dataPrivacyService.getAccessLogs(this.currentAccessLogPage(), this.pageSize()).subscribe({
      next: (response) => {
        this.accessLogs.set(response.logs);
        this.totalAccessLogs.set(response.total);
        this.isLoadingAccessLogs.set(false);
      },
      error: () => {
        this.isLoadingAccessLogs.set(false);
      },
    });
  }

  private loadThirdPartyApps(): void {
    this.isLoadingIntegrations.set(true);
    this.dataPrivacyService.getThirdPartyApps().subscribe({
      next: (apps) => {
        this.thirdPartyApps.set(apps);
        this.isLoadingIntegrations.set(false);
      },
      error: () => {
        this.isLoadingIntegrations.set(false);
      },
    });
  }

  private loadDataExportStatus(): void {
    this.dataPrivacyService.getDataExportStatus().subscribe({
      next: (status) => {
        this.lastDataExportDate.set(status.lastExportDate);
        this.dataExportStatuses.set(status.exports || []);
      },
    });
  }
}
