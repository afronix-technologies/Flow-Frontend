import { Component, ChangeDetectionStrategy, inject, signal, OnInit, DestroyRef } from '@angular/core';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';

import { UiCard } from '@shared/ui/ui-card/ui-card';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiSelect, SelectOption } from '@shared/ui/ui-select/ui-select';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { OrganizationSettingsService } from '@core/services/settings/organization-settings.service';
import { ToastService } from '@shared/ui/ui-toast/toast';

@Component({
  selector: 'app-contact-info-section',
  standalone: true,
  imports: [ReactiveFormsModule, UiCard, UiInput, UiSelect, UiButton],
  templateUrl: './contact-info-section.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactInfoSection implements OnInit {
  private fb = inject(FormBuilder);
  private settingsService = inject(OrganizationSettingsService);
  private toast = inject(ToastService);
  private destroyRef = inject(DestroyRef);

  saving = signal(false);

  form = this.fb.group({
    adminName: [''],
    supportEmail: [''],
    phoneCountryCode: ['234'],
    phoneNumber: [''],
    whatsappCountryCode: ['234'],
    whatsappNumber: [''],
  });

  countryCodeOptions: SelectOption[] = [
    { value: '234', label: '234' },
    { value: '1', label: '1' },
    { value: '44', label: '44' },
    { value: '91', label: '91' },
    { value: '27', label: '27' },
    { value: '233', label: '233' },
    { value: '254', label: '254' },
  ];

  ngOnInit(): void {
    this.settingsService.getContactInfo()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (info) => {
          this.form.patchValue({
            adminName: info.adminName ?? '',
            supportEmail: info.supportEmail ?? '',
            phoneCountryCode: info.phoneCountryCode ?? '234',
            phoneNumber: info.phoneNumber ?? '',
            whatsappCountryCode: info.whatsappCountryCode ?? '234',
            whatsappNumber: info.whatsappNumber ?? '',
          });
        },
        error: () => this.toast.error('Failed to load contact information'),
      });
  }

  save(): void {
    this.saving.set(true);
    this.settingsService.updateContactInfo(this.form.value as any)
      .pipe(
        finalize(() => this.saving.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => this.toast.success('Contact information updated'),
        error: () => this.toast.error('Failed to update contact information'),
      });
  }
}
