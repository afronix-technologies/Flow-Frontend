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
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiSelect } from '@shared/ui/ui-select/ui-select';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { OrganizationSettingsService } from '@core/services/settings/organization-settings.service';
import { ToastService } from '@shared/ui/ui-toast/toast';
import {
  ROLE_OPTIONS,
  INDUSTRY_OPTIONS,
  COMPANY_SIZE_OPTIONS,
  COUNTRY_OPTIONS,
} from '../../general-settings.constants';

@Component({
  selector: 'app-general-config-section',
  standalone: true,
  imports: [ReactiveFormsModule, UiCard, UiInput, UiSelect, UiButton],
  templateUrl: './general-config-section.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GeneralConfigSection implements OnInit {
  private readonly fb             = inject(FormBuilder);
  private readonly settingsService = inject(OrganizationSettingsService);
  private readonly toast           = inject(ToastService);
  private readonly destroyRef      = inject(DestroyRef);

  logoPreview = signal<string | null>(null);
  saving = signal(false);
  private logoFile: File | null = null;

  form = this.fb.group({
    legalName: [''],
    role: [''],
    industry: [''],
    companySize: [''],
    country: [''],
  });

  readonly roleOptions = ROLE_OPTIONS;
  readonly industryOptions = INDUSTRY_OPTIONS;
  readonly companySizeOptions = COMPANY_SIZE_OPTIONS;
  readonly countryOptions = COUNTRY_OPTIONS;

  ngOnInit(): void {
    this.settingsService
      .getGeneralConfig()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (config) => {
          this.form.patchValue({
            legalName: config.legalName ?? '',
            role: config.role ?? '',
            industry: config.industry ?? '',
            companySize: config.companySize ?? '',
            country: config.country ?? '',
          });
          if (config.logoUrl) {
            this.logoPreview.set(config.logoUrl);
          }
        },
        error: () => this.toast.error('Failed to load general configuration'),
      });
  }

  onLogoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.logoFile = file;
    const reader = new FileReader();
    reader.onload = () => this.logoPreview.set(reader.result as string);
    reader.readAsDataURL(file);
  }

  removeLogo(): void {
    this.logoFile = null;
    this.logoPreview.set(null);
    this.settingsService
      .removeLogo()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.toast.success('Logo removed'),
        error: () => this.toast.error('Failed to remove logo'),
      });
  }

  save(): void {
    this.saving.set(true);

    if (this.logoFile) {
      this.settingsService
        .uploadLogo(this.logoFile)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (logoUrl) => {
            this.logoFile = null;
            this.persistConfig(logoUrl);
          },
          error: () => {
            this.toast.error('Failed to upload logo');
            this.saving.set(false);
          },
        });
      return;
    }

    this.persistConfig();
  }

  private persistConfig(logoUrl?: string): void {
    const payload = { ...this.form.value, ...(logoUrl !== undefined ? { logoUrl } : {}) };

    this.settingsService
      .updateGeneralConfig(payload as any)
      .pipe(
        finalize(() => this.saving.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => this.toast.success('General configuration updated'),
        error: () => this.toast.error('Failed to update general configuration'),
      });
  }
}
