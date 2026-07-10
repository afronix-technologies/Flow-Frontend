import {
  ChangeDetectionStrategy, Component, DestroyRef, EventEmitter, Input, OnChanges,
  Output, SimpleChanges, inject, signal, computed,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';

import { UiSlideOver, UiSlideOverContent } from '@shared/ui/ui-slide-over/ui-slide-over';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiBadge } from '@shared/ui/ui-badge/ui-badge';
import { BillingPlan } from '@core/models/billing.models';
import { BillingService } from '@core/services/settings/billing.service';

type Step = 'confirm' | 'payment' | 'review';

@Component({
  selector: 'app-upgrade-slide-over',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, UiSlideOver, UiSlideOverContent, UiButton, UiBadge],
  templateUrl: './upgrade-slide-over.html',
  styleUrl: './upgrade-slide-over.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UpgradeSlideOver implements OnChanges {
  @Input() open = false;
  @Input() plan: BillingPlan | null = null;
  @Input() orgId = '';
  @Input() currentSeatCount = 1;
  @Output() closeRequest = new EventEmitter<void>();
  @Output() upgradeConfirmed = new EventEmitter<void>();

  private readonly fb             = inject(FormBuilder);
  private readonly billingService = inject(BillingService);
  private readonly destroyRef     = inject(DestroyRef);

  step = signal<Step>('confirm');
  submitting = signal(false);
  complete = signal(false);
  paymentMethod = signal<'card' | 'flutterwave' | 'paystack'>('card');
  showLocalPayInfo = signal(false);

  readonly steps: Step[] = ['confirm', 'payment', 'review'];

  stepIndex = computed(() => this.steps.indexOf(this.step()));

  seats = signal(1);

  monthlyTotal = computed(() => {
    const p = this.plan;
    if (!p || p.pricePerSeat === 0) return 0;
    return p.pricePerSeat * this.seats();
  });

  billingForm = this.fb.group({
    cycle:       ['monthly'],
    cardName:    ['', [Validators.required, Validators.minLength(2)]],
    cardNumber:  ['', [Validators.required, cardNumberValidator]],
    cardExpiry:  ['', [Validators.required, expiryValidator]],
    cardCvc:     ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
    addressLine: ['', Validators.required],
    city:        ['', Validators.required],
    country:     ['', Validators.required],
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['open']?.currentValue === true) {
      this.step.set('confirm');
      this.complete.set(false);
      this.submitting.set(false);
      this.paymentMethod.set('card');
      this.showLocalPayInfo.set(false);
      this.seats.set(this.currentSeatCount || 1);
      this.billingForm.reset({ cycle: 'monthly' });
    }
    if (changes['plan']?.currentValue) {
      this.seats.set(this.currentSeatCount || 1);
    }
  }

  get cycle(): string { return this.billingForm.get('cycle')?.value ?? 'monthly'; }

  annualSavings = computed(() => {
    const p = this.plan;
    if (!p || !p.annualDiscount) return 0;
    return Math.round(p.pricePerSeat * this.seats() * 12 * p.annualDiscount);
  });

  effectiveMonthly = computed(() => {
    const p = this.plan;
    if (!p || p.pricePerSeat === 0) return 0;
    const base = p.pricePerSeat * this.seats();
    if (this.cycle === 'annual' && p.annualDiscount) {
      return Math.round(base * (1 - p.annualDiscount));
    }
    return base;
  });

  stepLabel(s: Step): string {
    return { confirm: 'Plan', payment: 'Payment', review: 'Review' }[s];
  }

  next(): void {
    if (this.step() === 'confirm') { this.step.set('payment'); return; }
    if (this.step() === 'payment') {
      if (this.paymentMethod() !== 'card') { this.step.set('review'); return; }
      const payFields = ['cardName', 'cardNumber', 'cardExpiry', 'cardCvc', 'addressLine', 'city', 'country'];
      payFields.forEach(k => this.billingForm.get(k)?.markAsTouched());
      if (payFields.some(k => this.billingForm.get(k)?.invalid)) return;
      this.step.set('review');
    }
  }

  back(): void {
    if (this.step() === 'payment') { this.step.set('confirm'); return; }
    if (this.step() === 'review')  { this.step.set('payment'); return; }
  }

  confirm(): void {
    if (!this.plan || !this.orgId) return;
    this.submitting.set(true);

    const payload = {
      planName:      this.plan.name,
      seatCount:     this.seats(),
      billingCycle:  (this.billingForm.get('cycle')?.value ?? 'monthly') as 'monthly' | 'annual',
      paymentMethod: this.paymentMethod(),
      ...(this.paymentMethod() === 'card' ? { cardToken: this.billingForm.get('cardNumber')?.value ?? '' } : {}),
    };

    this.billingService.createSubscription(this.orgId, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: res => {
          this.submitting.set(false);
          if (res.redirectUrl) {
            window.location.href = res.redirectUrl;
            return;
          }
          this.complete.set(true);
          this.upgradeConfirmed.emit();
        },
        error: () => this.submitting.set(false),
      });
  }

  close(): void { this.closeRequest.emit(); }

  fieldError(key: string): string | null {
    const ctrl = this.billingForm.get(key);
    if (!ctrl?.touched || !ctrl.errors) return null;
    if (ctrl.errors['required'])    return 'This field is required.';
    if (ctrl.errors['minlength'])   return 'Too short.';
    if (ctrl.errors['pattern'])     return 'Invalid format.';
    if (ctrl.errors['cardNumber'])  return 'Enter a valid 16-digit card number.';
    if (ctrl.errors['expiry'])      return 'Enter a valid expiry (MM / YY).';
    return 'Invalid value.';
  }

  formatCardInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 16);
    input.value = digits.replace(/(.{4})/g, '$1 ').trim();
    this.billingForm.get('cardNumber')?.setValue(digits, { emitEvent: false });
    this.billingForm.get('cardNumber')?.markAsDirty();
  }

  formatExpiry(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 4);
    input.value = digits.length > 2 ? `${digits.slice(0, 2)} / ${digits.slice(2)}` : digits;
    this.billingForm.get('cardExpiry')?.setValue(input.value, { emitEvent: false });
    this.billingForm.get('cardExpiry')?.markAsDirty();
  }

  isLocalPayment = computed(() => this.paymentMethod() !== 'card');

  paymentMethodLabel = computed(() => {
    const m: Record<string, string> = { card: 'Credit / Debit Card', flutterwave: 'Flutterwave', paystack: 'Paystack' };
    return m[this.paymentMethod()] ?? '';
  });

  maskedCard(): string {
    if (this.isLocalPayment()) return this.paymentMethodLabel();
    const raw = (this.billingForm.get('cardNumber')?.value ?? '').replace(/\s/g, '');
    return raw.length >= 4 ? `•••• •••• •••• ${raw.slice(-4)}` : '•••• •••• •••• ••••';
  }
}

function cardNumberValidator(ctrl: AbstractControl) {
  const digits = (ctrl.value ?? '').replace(/\s/g, '');
  if (!digits) return null;
  return /^\d{16}$/.test(digits) ? null : { cardNumber: true };
}

function expiryValidator(ctrl: AbstractControl) {
  const val = (ctrl.value ?? '').replace(/[\s/]/g, '');
  if (!val) return null;
  if (!/^\d{4}$/.test(val)) return { expiry: true };
  const month = parseInt(val.slice(0, 2), 10);
  const year  = 2000 + parseInt(val.slice(2, 4), 10);
  if (month < 1 || month > 12) return { expiry: true };
  const now = new Date();
  // Valid if the card expires this month or later
  return (year > now.getFullYear()) || (year === now.getFullYear() && month >= now.getMonth() + 1)
    ? null : { expiry: true };
}
