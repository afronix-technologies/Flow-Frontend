import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError, Subject } from 'rxjs';
import { vi } from 'vitest';

import { BillingPage } from './billing-page';
import { AuthService } from '@core/services/auth.service';
import { BillingService } from '@core/services/settings/billing.service';
import { BillingPlan, OrgSubscription } from '@core/models/billing.models';

function makePlan(overrides: Partial<BillingPlan>): BillingPlan {
  return {
    name: 'Starter',
    tagline: '',
    pricePerSeat: 10,
    annualDiscount: 0.2,
    seatLimit: 10,
    allowedConfigs: [],
    highlights: [],
    order: 1,
    ...overrides,
  };
}

function makeSub(overrides: Partial<OrgSubscription>): OrgSubscription {
  return {
    id: 'sub_1',
    organizationId: 'org_1',
    planName: 'Starter',
    workspaceConfig: 'time-tracking',
    workspaceLabel: 'Time Tracking',
    seatCount: 5,
    seatLimit: 10,
    billingCycle: 'monthly',
    status: 'active',
    paymentMethod: 'card',
    currentPeriodEnd: new Date().toISOString(),
    monthlyTotal: 50,
    currency: 'USD',
    currencySymbol: '$',
    activePacks: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe('BillingPage', () => {
  let component: BillingPage;
  let fixture: ComponentFixture<BillingPage>;
  let authSpy: { getCurrentOrganization: ReturnType<typeof vi.fn> };
  let billingSpy: {
    getSubscription: ReturnType<typeof vi.fn>;
    getPlans: ReturnType<typeof vi.fn>;
    getInvoices: ReturnType<typeof vi.fn>;
    getAvailablePacks: ReturnType<typeof vi.fn>;
    getPaymentConfig: ReturnType<typeof vi.fn>;
  };

  const org = { id: 'org_1' } as any;

  function configure() {
    return TestBed.configureTestingModule({
      imports: [BillingPage],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authSpy },
        { provide: BillingService, useValue: billingSpy },
      ],
    }).compileComponents();
  }

  beforeEach(() => {
    authSpy = { getCurrentOrganization: vi.fn().mockReturnValue(org) };
    billingSpy = {
      getSubscription: vi.fn().mockReturnValue(of(makeSub({}))),
      getPlans: vi.fn().mockReturnValue(of([makePlan({})])),
      getInvoices: vi.fn().mockReturnValue(of([])),
      getAvailablePacks: vi.fn().mockReturnValue(of([])),
      getPaymentConfig: vi.fn().mockReturnValue(of(null)),
    };
  });

  async function createComponent() {
    await configure();
    fixture = TestBed.createComponent(BillingPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', async () => {
    await createComponent();
    expect(component).toBeTruthy();
  }, 15000);

  describe('ngOnInit', () => {
    it('should do nothing when there is no current organization', async () => {
      authSpy.getCurrentOrganization.mockReturnValue(null);
      await createComponent();

      expect(billingSpy.getSubscription).not.toHaveBeenCalled();
      expect(component.loading()).toBe(true);
    });

    it('should load subscription and plans together and stop loading', async () => {
      await createComponent();

      expect(component.loading()).toBe(false);
      expect(component.loadError()).toBe(false);
      expect(component.sub()?.id).toBe('sub_1');
      expect(component.allPlans().length).toBe(1);
    });

    it('should set loadError and stop loading if the critical pair fails', async () => {
      billingSpy.getSubscription.mockReturnValue(throwError(() => new Error('fail')));
      await createComponent();

      expect(component.loading()).toBe(false);
      expect(component.loadError()).toBe(true);
    });

    it('should default invoices/packs/paymentConfig to safe fallbacks when those calls fail', async () => {
      billingSpy.getInvoices.mockReturnValue(throwError(() => new Error('fail')));
      billingSpy.getAvailablePacks.mockReturnValue(throwError(() => new Error('fail')));
      billingSpy.getPaymentConfig.mockReturnValue(throwError(() => new Error('fail')));
      await createComponent();

      expect(component.invoices()).toEqual([]);
      expect(component.availPacks()).toEqual([]);
      expect(component.paymentConfig()).toBeNull();
    });

    it('should set the orgId from the current organization', async () => {
      await createComponent();
      expect(component.orgId).toBe('org_1');
    });
  });

  describe('seatPct', () => {
    it('should return 100 when there is no subscription', async () => {
      billingSpy.getSubscription.mockReturnValue(of(null));
      await createComponent();
      expect(component.seatPct()).toBe(100);
    });

    it('should return 100 when seatLimit is null (unlimited)', async () => {
      billingSpy.getSubscription.mockReturnValue(of(makeSub({ seatLimit: null })));
      await createComponent();
      expect(component.seatPct()).toBe(100);
    });

    it('should compute the rounded percentage of seats used', async () => {
      billingSpy.getSubscription.mockReturnValue(of(makeSub({ seatCount: 3, seatLimit: 10 })));
      await createComponent();
      expect(component.seatPct()).toBe(30);
    });
  });

  describe('seatBarColor', () => {
    it('should be red at or above 90%', async () => {
      billingSpy.getSubscription.mockReturnValue(of(makeSub({ seatCount: 9, seatLimit: 10 })));
      await createComponent();
      expect(component.seatBarColor()).toBe('red');
    });

    it('should be yellow between 70% and 89%', async () => {
      billingSpy.getSubscription.mockReturnValue(of(makeSub({ seatCount: 7, seatLimit: 10 })));
      await createComponent();
      expect(component.seatBarColor()).toBe('yellow');
    });

    it('should be blue below 70%', async () => {
      billingSpy.getSubscription.mockReturnValue(of(makeSub({ seatCount: 5, seatLimit: 10 })));
      await createComponent();
      expect(component.seatBarColor()).toBe('blue');
    });
  });

  describe('statusTone', () => {
    it.each([
      ['active', 'green'],
      ['trialing', 'green'],
      ['past_due', 'yellow'],
      ['cancelled', 'red'],
    ] as const)('should map status "%s" to tone "%s"', async (status, tone) => {
      billingSpy.getSubscription.mockReturnValue(of(makeSub({ status })));
      await createComponent();
      expect(component.statusTone()).toBe(tone);
    });
  });

  describe('cycleSavings', () => {
    it('should return 0 when there is no subscription', async () => {
      billingSpy.getSubscription.mockReturnValue(of(null));
      await createComponent();
      expect(component.cycleSavings()).toBe(0);
    });

    it('should return 0 when the matching plan has no annual discount', async () => {
      billingSpy.getPlans.mockReturnValue(of([makePlan({ annualDiscount: 0 })]));
      await createComponent();
      expect(component.cycleSavings()).toBe(0);
    });

    it('should compute rounded annual savings for the current plan', async () => {
      billingSpy.getSubscription.mockReturnValue(of(makeSub({ planName: 'Starter', seatCount: 5 })));
      billingSpy.getPlans.mockReturnValue(of([makePlan({ name: 'Starter', pricePerSeat: 10, annualDiscount: 0.2 })]));
      await createComponent();
      // 10 * 5 * 12 * 0.2 = 120
      expect(component.cycleSavings()).toBe(120);
    });
  });

  describe('formatDate', () => {
    it('should format an ISO date as "D Mon YYYY"', async () => {
      await createComponent();
      expect(component.formatDate('2026-03-05T00:00:00.000Z')).toMatch(/2026/);
    });
  });

  describe('formatCurrency', () => {
    it('should format a number as USD currency by default', async () => {
      await createComponent();
      expect(component.formatCurrency(100)).toContain('100');
    });

    it('should honour a supplied currency code', async () => {
      await createComponent();
      const formatted = component.formatCurrency(100, 'GBP');
      expect(formatted).toMatch(/£|GBP/);
    });
  });

  describe('configLabel', () => {
    it('should return the friendly label for a known config key', async () => {
      await createComponent();
      expect(component.configLabel('time-tracking')).toBe('Time Tracking');
    });

    it('should fall back to the raw key for an unknown config', async () => {
      await createComponent();
      expect(component.configLabel('unknown-key')).toBe('unknown-key');
    });
  });

  describe('openUpgrade', () => {
    it('should set the plan, open the slide-over, and close the plans list', async () => {
      await createComponent();
      component.showPlans.set(true);

      const plan = makePlan({ name: 'Professional' });
      component.openUpgrade(plan);

      expect(component.upgradePlan()).toEqual(plan);
      expect(component.upgradeOpen()).toBe(true);
      expect(component.showPlans()).toBe(false);
    });
  });

  describe('onUpgradeConfirmed', () => {
    it('should refetch the subscription for the current org', async () => {
      await createComponent();
      const refreshed = makeSub({ id: 'sub_refreshed' });
      billingSpy.getSubscription.mockReturnValue(of(refreshed));

      component.onUpgradeConfirmed();

      expect(billingSpy.getSubscription).toHaveBeenCalledWith('org_1');
      expect(component.sub()?.id).toBe('sub_refreshed');
    });
  });

  describe('isPlanBelow', () => {
    it('should return true when the plan order is lower than the current plan', async () => {
      billingSpy.getPlans.mockReturnValue(of([
        makePlan({ name: 'Free', order: 0 }),
        makePlan({ name: 'Starter', order: 1 }),
      ]));
      await createComponent();
      expect(component.isPlanBelow('Free', 'Starter')).toBe(true);
    });

    it('should return false when the plan order is equal or higher', async () => {
      billingSpy.getPlans.mockReturnValue(of([
        makePlan({ name: 'Free', order: 0 }),
        makePlan({ name: 'Starter', order: 1 }),
      ]));
      await createComponent();
      expect(component.isPlanBelow('Starter', 'Free')).toBe(false);
    });

    it('should treat unknown plan names as order 0', async () => {
      await createComponent();
      expect(component.isPlanBelow('Unknown', 'Unknown')).toBe(false);
    });
  });

  describe('featureName', () => {
    it('should return the friendly label for a known feature key', async () => {
      await createComponent();
      expect(component.featureName('start_stop_timer')).toBe('Start / Stop Timer');
    });

    it('should humanise an unknown feature key by replacing underscores', async () => {
      await createComponent();
      expect(component.featureName('some_custom_feature')).toBe('some custom feature');
    });
  });
});
