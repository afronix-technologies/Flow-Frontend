import { ChangeDetectionStrategy, Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { AuthService } from '@core/services/auth.service';
import { BillingService, BILLING_PLANS } from '@core/services/settings/billing.service';
import { OrgSubscription, Invoice, FeaturePack, BillingPlan } from '@core/models/billing.models';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiBadge } from '@shared/ui/ui-badge/ui-badge';
import { UiIcon } from '@shared/ui/ui-icon/ui-icon';
import { UiProgressBar } from '@shared/ui/ui-progress-bar/ui-progress-bar';
import { UpgradeSlideOver } from './upgrade-slide-over/upgrade-slide-over';

@Component({
  selector: 'app-billing-page',
  standalone: true,
  imports: [CommonModule, RouterModule, PageHeader, UiButton, UiBadge, UiIcon, UiProgressBar, UpgradeSlideOver],
  templateUrl: './billing-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BillingPage implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly billingService = inject(BillingService);

  loading     = signal(true);
  sub         = signal<OrgSubscription | null>(null);
  invoices    = signal<Invoice[]>([]);
  availPacks  = signal<FeaturePack[]>([]);
  allPlans    = signal<BillingPlan[]>([]);
  showPlans   = signal(false);

  upgradeOpen = signal(false);
  upgradePlan = signal<BillingPlan | null>(null);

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
    const plan = BILLING_PLANS.find(p => p.name === s.planName);
    if (!plan || !plan.annualDiscount) return 0;
    return Math.round(plan.pricePerSeat * s.seatCount * 12 * plan.annualDiscount);
  });

  ngOnInit(): void {
    const org = this.auth.getCurrentOrganization();
    if (!org) return;

    this.billingService.getSubscription(org.id).subscribe(s => this.sub.set(s));
    this.billingService.getInvoices(org.id).subscribe(i => this.invoices.set(i));
    this.billingService.getAvailablePacks().subscribe(p => this.availPacks.set(p));
    this.billingService.getPlans().subscribe(p => { this.allPlans.set(p); this.loading.set(false); });
  }

  formatDate(iso: string): string {
    return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));
  }

  formatCurrency(amount: number, currency = 'USD'): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
  }

  configLabel(key: string): string {
    const map: Record<string, string> = {
      'time-tracking':      'Time Tracking',
      'project-management': 'Project Management',
      'workforce':          'Workforce Management',
    };
    return map[key] ?? key;
  }

  openUpgrade(plan: BillingPlan): void {
    this.upgradePlan.set(plan);
    this.upgradeOpen.set(true);
    this.showPlans.set(false);
  }

  onUpgradeConfirmed(): void {
    const org = this.auth.getCurrentOrganization();
    if (!org) return;
    this.billingService.getSubscription(org.id).subscribe(s => this.sub.set(s));
  }

  private readonly planRank: Record<string, number> = { Free: 0, Starter: 1, Professional: 2, Enterprise: 3 };

  isPlanBelow(planName: string, currentPlan: string): boolean {
    return (this.planRank[planName] ?? 0) < (this.planRank[currentPlan] ?? 0);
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
