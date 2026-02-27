import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
  DestroyRef,
} from '@angular/core';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';

import { UiCard } from '@shared/ui/ui-card/ui-card';
import { UiSelect } from '@shared/ui/ui-select/ui-select';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { OrganizationSettingsService } from '@core/services/settings/organization-settings.service';
import { ToastService } from '@shared/ui/ui-toast/toast';
import {
  TIMEZONE_OPTIONS,
  CURRENCY_OPTIONS,
  DATE_FORMAT_OPTIONS,
  LANGUAGE_OPTIONS,
} from '../../general-settings.constants';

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

  readonly timezoneOptions = TIMEZONE_OPTIONS;
  readonly currencyOptions = CURRENCY_OPTIONS;
  readonly dateFormatOptions = DATE_FORMAT_OPTIONS;
  readonly languageOptions = LANGUAGE_OPTIONS;

  ngOnInit(): void {
    this.settingsService
      .getRegionalSettings()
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
    this.settingsService
      .updateRegionalSettings(this.form.value as any)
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
