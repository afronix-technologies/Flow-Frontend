import { ChangeDetectionStrategy, Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { forkJoin, catchError, of } from 'rxjs';

import { AuthService } from '@core/services/auth.service';
import { BillingService } from '@core/services/settings/billing.service';
import { OrgSubscription, Invoice, FeaturePack, BillingPlan, PaymentConfig } from '@core/models/billing.models';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiBadge } from '@shared/ui/ui-badge/ui-badge';
import { UiIcon } from '@shared/ui/ui-icon/ui-icon';
import { UiProgressBar } from '@shared/ui/ui-progress-bar/ui-progress-bar';
import { UpgradeSlideOver } from './upgrade-slide-over/upgrade-slide-over';
import { WORKSPACE_CONFIG_LABELS } from '../general-settings-page/general-settings.constants';

@Component({
  selector: 'app-billing-page',
  standalone: true,
  imports: [CommonModule, RouterModule, PageHeader, UiButton, UiBadge, UiIcon, UiProgressBar, UpgradeSlideOver],
  templateUrl: './billing-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BillingPage implements OnInit {
  private readonly auth           = inject(AuthService);
  private readonly billingService = inject(BillingService);

  loading       = signal(true);
  loadError     = signal(false);
  sub           = signal<OrgSubscription | null>(null);
  invoices      = signal<Invoice[]>([]);
  availPacks    = signal<FeaturePack[]>([]);
  allPlans      = signal<BillingPlan[]>([]);
  paymentConfig = signal<PaymentConfig | null>(null);

  upgradeOpen = signal(false);
  upgradePlan = signal<BillingPlan | null>(null);
  orgId       = '';

  showPlans = signal(false);

  seatPct = computed(() => {
    const s = this.sub();
    if (!s || !s.seatLimit) return 100;
    return Math.round((s.seatCount / s.seatLimit) * 100);
  });

  seatBarColor = computed(() => {
    const p = this.seatPct();
    if (p >= 90) return 'red' as const;
    if (p >= 70) return 'yellow' as const;
    return 'blue' as const;
  });

  statusTone = computed(() => {
    const status = this.sub()?.status;
    if (status === 'active' || status === 'trialing') return 'green' as const;
    if (status === 'past_due') return 'yellow' as const;
    return 'red' as const;
  });

  cycleSavings = computed(() => {
    const s = this.sub();
    if (!s) return 0;
    const plan = this.allPlans().find(p => p.name === s.planName);
    if (!plan || !plan.annualDiscount) return 0;
    return Math.round(plan.pricePerSeat * s.seatCount * 12 * plan.annualDiscount);
  });

  ngOnInit(): void {
    const org = this.auth.getCurrentOrganization();
    if (!org) return;
    this.orgId = org.id;

    // Critical pair — page cannot render without both
    forkJoin({
      sub:   this.billingService.getSubscription(org.id),
      plans: this.billingService.getPlans(),
    }).subscribe({
      next: ({ sub, plans }) => {
        this.sub.set(sub);
        this.allPlans.set(plans);
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set(true);
        this.loading.set(false);
      },
    });

    // Secondary — failures are non-fatal
    this.billingService.getInvoices(org.id)
      .pipe(catchError(() => of([])))
      .subscribe(i => this.invoices.set(i));

    this.billingService.getAvailablePacks(org.id)
      .pipe(catchError(() => of([])))
      .subscribe(p => this.availPacks.set(p));

    this.billingService.getPaymentConfig(org.id)
      .pipe(catchError(() => of(null)))
      .subscribe(c => this.paymentConfig.set(c));
  }

  formatDate(iso: string): string {
    return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));
  }

  formatCurrency(amount: number, currency = 'USD'): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
  }

  configLabel(key: string): string { return WORKSPACE_CONFIG_LABELS[key] ?? key; }

  openUpgrade(plan: BillingPlan): void {
    this.upgradePlan.set(plan);
    this.upgradeOpen.set(true);
    this.showPlans.set(false);
  }

  onUpgradeConfirmed(): void {
    this.billingService.getSubscription(this.orgId).subscribe(s => this.sub.set(s));
  }

  isPlanBelow(planName: string, currentPlan: string): boolean {
    const rank = (name: string) => this.allPlans().find(p => p.name === name)?.order ?? 0;
    return rank(planName) < rank(currentPlan);
  }

  featureName(key: string): string {
    const map: Record<string, string> = {
      start_stop_timer:         'Start / Stop Timer',
      manual_time_entry:        'Manual Time Entry',
      basic_project_assignment: 'Project Time Assignment',
      weekly_monthly_reports:   'Weekly / Monthly Reports',
      attendance_tracking:      'Attendance Tracking',
      leave_management:         'Leave Management',
      shift_scheduling:         'Shift Scheduling',
    };
    return map[key] ?? key.replace(/_/g, ' ');
  }
}
