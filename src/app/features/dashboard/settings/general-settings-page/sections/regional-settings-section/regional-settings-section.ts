import { Component, ChangeDetectionStrategy, inject, signal, OnInit, DestroyRef } from '@angular/core';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';

import { UiCard } from '@shared/ui/ui-card/ui-card';
import { UiSelect, SelectOption } from '@shared/ui/ui-select/ui-select';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { OrganizationSettingsService } from '@core/services/settings/organization-settings.service';
import { ToastService } from '@shared/ui/ui-toast/toast';

@Component({
  selector: 'app-regional-settings-section',
  standalone: true,
  imports: [ReactiveFormsModule, UiCard, UiSelect, UiButton],
  templateUrl: './regional-settings-section.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegionalSettingsSection implements OnInit {
  private fb = inject(FormBuilder);
  private settingsService = inject(OrganizationSettingsService);
  private toast = inject(ToastService);
  private destroyRef = inject(DestroyRef);

  saving = signal(false);

  form = this.fb.group({
    timezone: [''],
    baseCurrency: [''],
    dateFormat: [''],
    language: [''],
  });

  timezoneOptions: SelectOption[] = [
    { value: 'Africa/Lagos', label: '(GMT +01:00) West Africa Time - Lagos' },
    { value: 'Africa/Accra', label: '(GMT +00:00) Greenwich Mean Time - Accra' },
    { value: 'Africa/Nairobi', label: '(GMT +03:00) East Africa Time - Nairobi' },
    { value: 'America/New_York', label: '(GMT -05:00) Eastern Time - New York' },
    { value: 'America/Los_Angeles', label: '(GMT -08:00) Pacific Time - Los Angeles' },
    { value: 'Europe/London', label: '(GMT +00:00) Greenwich Mean Time - London' },
    { value: 'Asia/Kolkata', label: '(GMT +05:30) India Standard Time - Kolkata' },
  ];

  currencyOptions: SelectOption[] = [
    { value: 'NGN', label: 'NGN - Nigeria Naira (₦)' },
    { value: 'USD', label: 'USD - US Dollar ($)' },
    { value: 'GBP', label: 'GBP - British Pound (£)' },
    { value: 'EUR', label: 'EUR - Euro (€)' },
    { value: 'GHS', label: 'GHS - Ghana Cedi (₵)' },
    { value: 'KES', label: 'KES - Kenyan Shilling (KSh)' },
    { value: 'ZAR', label: 'ZAR - South African Rand (R)' },
  ];

  dateFormatOptions: SelectOption[] = [
    { value: 'DD/MM/YY', label: 'DD/MM/YY (31/01/2024)' },
    { value: 'MM/DD/YY', label: 'MM/DD/YY (01/31/2024)' },
    { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (2024-01-31)' },
    { value: 'DD-MM-YYYY', label: 'DD-MM-YYYY (31-01-2024)' },
  ];

  languageOptions: SelectOption[] = [
    { value: 'en', label: 'English' },
    { value: 'fr', label: 'French' },
    { value: 'es', label: 'Spanish' },
    { value: 'pt', label: 'Portuguese' },
  ];

  ngOnInit(): void {
    this.settingsService.getRegionalSettings()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (settings) => {
          this.form.patchValue({
            timezone: settings.timezone ?? '',
            baseCurrency: settings.baseCurrency ?? '',
            dateFormat: settings.dateFormat ?? '',
            language: settings.language ?? '',
          });
        },
        error: () => this.toast.error('Failed to load regional settings'),
      });
  }

  save(): void {
    this.saving.set(true);
    this.settingsService.updateRegionalSettings(this.form.value as any)
      .pipe(
        finalize(() => this.saving.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => this.toast.success('Regional settings updated'),
        error: () => this.toast.error('Failed to update regional settings'),
      });
  }
}
