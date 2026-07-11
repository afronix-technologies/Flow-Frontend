import { CommonModule } from '@angular/common';
import { Component, ChangeDetectionStrategy, inject, signal, computed, OnInit, DestroyRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';

import { DataPrivacyService } from '@core/services/data-privacy.service';
import { AccessLog, ThirdPartyApp, ExportStatus, ConsentSettings } from '@core/models/data-privacy.models';
import { formatDate } from '@core/utils/date-format.utils';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiAlert } from '@shared/ui/ui-alert/ui-alert';
import { UiTable, UiTableHeader, UiTableRow } from '@shared/ui/ui-table/ui-table';
import { UiToggle } from '@shared/ui/ui-toggle/ui-toggle';

@Component({
  selector: 'app-data-privacy-page',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeader, UiButton, UiAlert, UiTable, UiTableHeader, UiTableRow, UiToggle],
  templateUrl: './data-privacy-page.html',
  styleUrl: './data-privacy-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataPrivacyPage implements OnInit {
  private readonly dataPrivacyService = inject(DataPrivacyService);
  private readonly destroyRef = inject(DestroyRef);

  // ── UI State ────────────────────────────────────
  protected readonly isExportingData = signal(false);
  protected readonly isDeletingData = signal(false);
  protected readonly isLoadingAccessLogs = signal(false);
  protected readonly isLoadingIntegrations = signal(false);
  protected readonly isLoadingConsent = signal(false);
  protected readonly isSavingConsent = signal(false);
  protected readonly currentAccessLogPage = signal(1);
  protected readonly pageSize = signal(10);

  // ── Data State ──────────────────────────────────
  protected readonly accessLogs = signal<AccessLog[]>([]);
  protected readonly totalAccessLogs = signal(0);
  protected readonly thirdPartyApps = signal<ThirdPartyApp[]>([]);
  protected readonly lastDataExportDate = signal<string | null>(null);
  protected readonly dataExportStatuses = signal<ExportStatus[]>([]);
  protected readonly consent = signal<ConsentSettings>({
    marketing: false,
    analytics: false,
    thirdPartySharing: false,
    profilingForPersonalization: false,
  });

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
    forkJoin([
      this.loadAccessLogsInternal(),
      this.loadThirdPartyAppsInternal(),
      this.loadDataExportStatusInternal(),
    ]).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: ([accessLogsRes, appsRes, exportRes]) => {
        this.accessLogs.set(accessLogsRes.logs);
        this.totalAccessLogs.set(accessLogsRes.total);
        this.isLoadingAccessLogs.set(false);

        this.thirdPartyApps.set(appsRes);
        this.isLoadingIntegrations.set(false);

        this.dataExportStatuses.set(exportRes.exports);
        this.lastDataExportDate.set(exportRes.lastExportDate);
      },
    });

    this.loadConsentSettings();
  }

  // ── Event Handlers ──────────────────────────────

  protected requestDataExport(): void {
    this.isExportingData.set(true);
    this.dataPrivacyService.requestDataExport()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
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
    this.dataPrivacyService.requestDataDeletion()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.isDeletingData.set(false);
        },
        error: () => {
          this.isDeletingData.set(false);
        },
      });
  }

  protected revokeAppAccess(appId: string): void {
    this.dataPrivacyService.revokeAppAccess(appId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.loadThirdPartyApps();
        },
        error: () => {
          // User should see error in UI
        },
      });
  }

  protected updateConsent(field: keyof Omit<ConsentSettings, 'updatedAt'>, value: boolean): void {
    this.consent.update((current) => ({ ...current, [field]: value }));
  }

  protected saveConsentSettings(): void {
    this.isSavingConsent.set(true);
    const { marketing, analytics, thirdPartySharing, profilingForPersonalization } = this.consent();

    this.dataPrivacyService
      .updateConsentSettings({ marketing, analytics, thirdPartySharing, profilingForPersonalization })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.isSavingConsent.set(false),
        error: () => this.isSavingConsent.set(false),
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

  protected formatDate = formatDate;

  protected getAccessLevelBadgeClass(level: string): string {
    const classes: Record<string, string> = {
      read: 'bg-blue-50 text-blue-700',
      write: 'bg-amber-50 text-amber-700',
      admin: 'bg-rose-50 text-rose-700',
      delete: 'bg-rose-50 text-rose-700',
    };
    return classes[level] ?? 'bg-slate-50 text-slate-600';
  }

  protected getAccessLogStatusBadgeClass(status: string): string {
    const classes: Record<string, string> = {
      success: 'bg-emerald-50 text-emerald-700',
      denied: 'bg-rose-50 text-rose-700',
    };
    return classes[status] ?? 'bg-slate-50 text-slate-600';
  }

  protected getExportStatusBadgeClass(status: string): string {
    const classes: Record<string, string> = {
      ready: 'bg-emerald-50 text-emerald-700',
      pending: 'bg-amber-50 text-amber-700',
      processing: 'bg-amber-50 text-amber-700',
      expired: 'bg-slate-50 text-slate-600',
      failed: 'bg-rose-50 text-rose-700',
    };
    return classes[status] ?? 'bg-slate-50 text-slate-600';
  }

  protected trackById(_i: number, item: any): string {
    return item.id;
  }

  // ── Private Helpers ────────────────────────────

  private loadAccessLogs(): void {
    this.loadAccessLogsInternal()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.accessLogs.set(res.logs);
          this.totalAccessLogs.set(res.total);
          this.isLoadingAccessLogs.set(false);
        },
        error: () => {
          this.isLoadingAccessLogs.set(false);
        },
      });
  }

  private loadAccessLogsInternal() {
    this.isLoadingAccessLogs.set(true);
    return this.dataPrivacyService
      .getAccessLogs({ page: this.currentAccessLogPage(), pageSize: this.pageSize() })
      .pipe(takeUntilDestroyed(this.destroyRef));
  }

  private loadThirdPartyApps(): void {
    this.loadThirdPartyAppsInternal()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (apps) => {
          this.thirdPartyApps.set(apps);
          this.isLoadingIntegrations.set(false);
        },
        error: () => {
          this.isLoadingIntegrations.set(false);
        },
      });
  }

  private loadThirdPartyAppsInternal() {
    this.isLoadingIntegrations.set(true);
    return this.dataPrivacyService.getThirdPartyApps().pipe(
      takeUntilDestroyed(this.destroyRef)
    );
  }

  private loadDataExportStatus(): void {
    this.loadDataExportStatusInternal()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.dataExportStatuses.set(res.exports);
          this.lastDataExportDate.set(res.lastExportDate);
        },
      });
  }

  private loadDataExportStatusInternal() {
    return this.dataPrivacyService.getDataExportStatus().pipe(
      takeUntilDestroyed(this.destroyRef)
    );
  }

  private loadConsentSettings(): void {
    this.isLoadingConsent.set(true);
    this.dataPrivacyService
      .getConsentSettings()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (settings) => {
          this.consent.set(settings);
          this.isLoadingConsent.set(false);
        },
        error: () => {
          this.isLoadingConsent.set(false);
        },
      });
  }
}
