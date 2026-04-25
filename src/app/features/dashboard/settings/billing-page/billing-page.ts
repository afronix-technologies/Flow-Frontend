import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-billing-page',
  standalone: true,
  template: `<div class="p-6">
    <h1 class="text-2xl font-bold">Billing & Plans</h1>
    <p class="text-slate-600 mt-2">Manage subscriptions, payments, and invoices</p>
  </div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BillingPage {}
