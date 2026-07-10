import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SimpleChange } from '@angular/core';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { UpgradeSlideOver } from './upgrade-slide-over';
import { BillingService } from '@core/services/settings/billing.service';
import { BillingPlan, CreateSubscriptionResponse } from '@core/models/billing.models';

function makePlan(overrides: Partial<BillingPlan> = {}): BillingPlan {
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

describe('UpgradeSlideOver', () => {
  let component: UpgradeSlideOver;
  let fixture: ComponentFixture<UpgradeSlideOver>;
  let billingSpy: { createSubscription: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    billingSpy = { createSubscription: vi.fn().mockReturnValue(of({} as CreateSubscriptionResponse)) };

    await TestBed.configureTestingModule({
      imports: [UpgradeSlideOver],
      providers: [{ provide: BillingService, useValue: billingSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(UpgradeSlideOver);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('ngOnChanges', () => {
    it('should reset step/complete/submitting/paymentMethod/seats/form when opened', () => {
      component.step.set('review');
      component.complete.set(true);
      component.submitting.set(true);
      component.paymentMethod.set('paystack');
      component.currentSeatCount = 4;

      component.ngOnChanges({ open: new SimpleChange(false, true, false) });

      expect(component.step()).toBe('confirm');
      expect(component.complete()).toBe(false);
      expect(component.submitting()).toBe(false);
      expect(component.paymentMethod()).toBe('card');
      expect(component.showLocalPayInfo()).toBe(false);
      expect(component.seats()).toBe(4);
      expect(component.billingForm.get('cycle')?.value).toBe('monthly');
    });

    it('should default seats to 1 when currentSeatCount is falsy on open', () => {
      component.currentSeatCount = 0;
      component.ngOnChanges({ open: new SimpleChange(false, true, false) });
      expect(component.seats()).toBe(1);
    });

    it('should not reset state when open changes to false', () => {
      component.step.set('review');
      component.ngOnChanges({ open: new SimpleChange(true, false, false) });
      expect(component.step()).toBe('review');
    });

    it('should re-sync seats when the plan input changes', () => {
      component.currentSeatCount = 6;
      component.ngOnChanges({ plan: new SimpleChange(null, makePlan(), false) });
      expect(component.seats()).toBe(6);
    });
  });

  describe('monthlyTotal', () => {
    it('should return 0 when there is no plan', () => {
      component.plan = null;
      expect(component.monthlyTotal()).toBe(0);
    });

    it('should return 0 for a free plan (pricePerSeat 0)', () => {
      component.plan = makePlan({ pricePerSeat: 0 });
      expect(component.monthlyTotal()).toBe(0);
    });

    it('should multiply pricePerSeat by seat count', () => {
      component.plan = makePlan({ pricePerSeat: 10 });
      component.seats.set(3);
      expect(component.monthlyTotal()).toBe(30);
    });
  });

  describe('annualSavings', () => {
    it('should return 0 with no plan', () => {
      component.plan = null;
      expect(component.annualSavings()).toBe(0);
    });

    it('should return 0 when the plan has no annual discount', () => {
      component.plan = makePlan({ annualDiscount: 0 });
      expect(component.annualSavings()).toBe(0);
    });

    it('should compute rounded annual savings', () => {
      component.plan = makePlan({ pricePerSeat: 10, annualDiscount: 0.2 });
      component.seats.set(2);
      // 10 * 2 * 12 * 0.2 = 48
      expect(component.annualSavings()).toBe(48);
    });
  });

  describe('effectiveMonthly', () => {
    it('should return 0 with no plan', () => {
      component.plan = null;
      expect(component.effectiveMonthly()).toBe(0);
    });

    it('should return the base monthly amount for monthly billing', () => {
      component.plan = makePlan({ pricePerSeat: 10 });
      component.seats.set(2);
      component.billingForm.patchValue({ cycle: 'monthly' });
      expect(component.effectiveMonthly()).toBe(20);
    });

    it('should apply the annual discount when cycle is annual', () => {
      component.plan = makePlan({ pricePerSeat: 10, annualDiscount: 0.2 });
      component.seats.set(2);
      component.billingForm.patchValue({ cycle: 'annual' });
      // base 20 * (1 - 0.2) = 16
      expect(component.effectiveMonthly()).toBe(16);
    });
  });

  describe('stepLabel', () => {
    it('should map each step to its display label', () => {
      expect(component.stepLabel('confirm')).toBe('Plan');
      expect(component.stepLabel('payment')).toBe('Payment');
      expect(component.stepLabel('review')).toBe('Review');
    });
  });

  describe('next / back', () => {
    it('should move from confirm to payment', () => {
      component.step.set('confirm');
      component.next();
      expect(component.step()).toBe('payment');
    });

    it('should move from payment to review immediately for a local payment method', () => {
      component.step.set('payment');
      component.paymentMethod.set('paystack');
      component.next();
      expect(component.step()).toBe('review');
    });

    it('should block moving from payment to review when card fields are invalid', () => {
      component.step.set('payment');
      component.paymentMethod.set('card');
      component.next();
      expect(component.step()).toBe('payment');
      expect(component.billingForm.get('cardName')?.touched).toBe(true);
    });

    it('should advance from payment to review once all card fields are valid', () => {
      component.step.set('payment');
      component.paymentMethod.set('card');
      component.billingForm.setValue({
        cycle: 'monthly',
        cardName: 'Jane Doe',
        cardNumber: '4111111111111111',
        cardExpiry: '12 / 30',
        cardCvc: '123',
        addressLine: '1 Main St',
        city: 'Lagos',
        country: 'NG',
      });
      component.next();
      expect(component.step()).toBe('review');
    });

    it('should go back from payment to confirm', () => {
      component.step.set('payment');
      component.back();
      expect(component.step()).toBe('confirm');
    });

    it('should go back from review to payment', () => {
      component.step.set('review');
      component.back();
      expect(component.step()).toBe('payment');
    });
  });

  describe('confirm', () => {
    it('should do nothing without a plan or orgId', () => {
      component.plan = null;
      component.orgId = '';
      component.confirm();
      expect(billingSpy.createSubscription).not.toHaveBeenCalled();
    });

    it('should submit the subscription payload and mark complete on success', () => {
      component.plan = makePlan({ name: 'Starter' });
      component.orgId = 'org_1';
      component.seats.set(3);
      component.billingForm.patchValue({ cycle: 'annual', cardNumber: '4111111111111111' });
      billingSpy.createSubscription.mockReturnValue(of({} as CreateSubscriptionResponse));

      const emitSpy = vi.spyOn(component.upgradeConfirmed, 'emit');
      component.confirm();

      expect(billingSpy.createSubscription).toHaveBeenCalledWith('org_1', {
        planName: 'Starter',
        seatCount: 3,
        billingCycle: 'annual',
        paymentMethod: 'card',
        cardToken: '4111111111111111',
      });
      expect(component.submitting()).toBe(false);
      expect(component.complete()).toBe(true);
      expect(emitSpy).toHaveBeenCalled();
    });

    it('should omit cardToken for non-card payment methods', () => {
      component.plan = makePlan();
      component.orgId = 'org_1';
      component.paymentMethod.set('paystack');
      component.confirm();

      const payload = billingSpy.createSubscription.mock.calls[0][1];
      expect(payload.cardToken).toBeUndefined();
    });

    it('should redirect when the response includes a redirectUrl', () => {
      component.plan = makePlan();
      component.orgId = 'org_1';
      billingSpy.createSubscription.mockReturnValue(of({ redirectUrl: 'https://pay.example.com' } as CreateSubscriptionResponse));

      const hrefSetter = vi.fn();
      Object.defineProperty(window, 'location', {
        configurable: true,
        value: { get href() { return ''; }, set href(v: string) { hrefSetter(v); } },
      });

      component.confirm();

      expect(hrefSetter).toHaveBeenCalledWith('https://pay.example.com');
      expect(component.complete()).toBe(false);
    });

    it('should stop submitting on error without marking complete', () => {
      component.plan = makePlan();
      component.orgId = 'org_1';
      billingSpy.createSubscription.mockReturnValue(throwError(() => new Error('fail')));

      component.confirm();

      expect(component.submitting()).toBe(false);
      expect(component.complete()).toBe(false);
    });
  });

  describe('close', () => {
    it('should emit closeRequest', () => {
      const emitSpy = vi.spyOn(component.closeRequest, 'emit');
      component.close();
      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('fieldError', () => {
    it('should return null when the control is untouched', () => {
      expect(component.fieldError('cardName')).toBeNull();
    });

    it('should return a required message for an empty touched required field', () => {
      component.billingForm.get('cardName')?.markAsTouched();
      component.billingForm.get('cardName')?.setValue('');
      expect(component.fieldError('cardName')).toBe('This field is required.');
    });

    it('should return a minlength message for a too-short value', () => {
      const ctrl = component.billingForm.get('cardName')!;
      ctrl.markAsTouched();
      ctrl.setValue('a');
      expect(component.fieldError('cardName')).toBe('Too short.');
    });

    it('should return a card number message for an invalid card number', () => {
      const ctrl = component.billingForm.get('cardNumber')!;
      ctrl.markAsTouched();
      ctrl.setValue('123');
      expect(component.fieldError('cardNumber')).toBe('Enter a valid 16-digit card number.');
    });

    it('should return an expiry message for an invalid expiry', () => {
      const ctrl = component.billingForm.get('cardExpiry')!;
      ctrl.markAsTouched();
      ctrl.setValue('13 / 20');
      expect(component.fieldError('cardExpiry')).toBe('Enter a valid expiry (MM / YY).');
    });

    it('should return a pattern message for an invalid cvc', () => {
      const ctrl = component.billingForm.get('cardCvc')!;
      ctrl.markAsTouched();
      ctrl.setValue('12');
      expect(component.fieldError('cardCvc')).toBe('Invalid format.');
    });
  });

  describe('formatCardInput', () => {
    it('should strip non-digits, group by 4, and sync the form control', () => {
      const input = document.createElement('input');
      input.value = 'abcd4111111111111111xyz';
      component.formatCardInput({ target: input } as unknown as Event);

      expect(input.value).toBe('4111 1111 1111 1111');
      expect(component.billingForm.get('cardNumber')?.value).toBe('4111111111111111');
    });

    it('should cap the digits at 16', () => {
      const input = document.createElement('input');
      input.value = '41111111111111119999';
      component.formatCardInput({ target: input } as unknown as Event);
      expect(component.billingForm.get('cardNumber')?.value).toBe('4111111111111111');
    });
  });

  describe('formatExpiry', () => {
    it('should insert a slash after the month once 3+ digits are entered', () => {
      const input = document.createElement('input');
      input.value = '1230';
      component.formatExpiry({ target: input } as unknown as Event);
      expect(input.value).toBe('12 / 30');
      expect(component.billingForm.get('cardExpiry')?.value).toBe('12 / 30');
    });

    it('should leave short input unslashed', () => {
      const input = document.createElement('input');
      input.value = '1';
      component.formatExpiry({ target: input } as unknown as Event);
      expect(input.value).toBe('1');
    });
  });

  describe('isLocalPayment / paymentMethodLabel', () => {
    it('should be false and label "Credit / Debit Card" for card', () => {
      component.paymentMethod.set('card');
      expect(component.isLocalPayment()).toBe(false);
      expect(component.paymentMethodLabel()).toBe('Credit / Debit Card');
    });

    it('should be true and label "Flutterwave" / "Paystack" for local methods', () => {
      component.paymentMethod.set('flutterwave');
      expect(component.isLocalPayment()).toBe(true);
      expect(component.paymentMethodLabel()).toBe('Flutterwave');

      component.paymentMethod.set('paystack');
      expect(component.paymentMethodLabel()).toBe('Paystack');
    });
  });

  describe('maskedCard', () => {
    it('should return the payment method label for local payments', () => {
      component.paymentMethod.set('flutterwave');
      expect(component.maskedCard()).toBe('Flutterwave');
    });

    it('should mask a card number down to the last 4 digits', () => {
      component.paymentMethod.set('card');
      component.billingForm.get('cardNumber')?.setValue('4111111111111111');
      expect(component.maskedCard()).toBe('•••• •••• •••• 1111');
    });

    it('should show all placeholders when there are fewer than 4 digits', () => {
      component.paymentMethod.set('card');
      component.billingForm.get('cardNumber')?.setValue('12');
      expect(component.maskedCard()).toBe('•••• •••• •••• ••••');
    });
  });
});
