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
import { UiSelect, SelectOption } from '@shared/ui/ui-select/ui-select';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { OrganizationSettingsService } from '@core/services/settings/organization-settings.service';
import { ToastService } from '@shared/ui/ui-toast/toast';

@Component({
  selector: 'app-general-config-section',
  standalone: true,
  imports: [ReactiveFormsModule, UiCard, UiInput, UiSelect, UiButton],
  templateUrl: './general-config-section.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GeneralConfigSection implements OnInit {
  private fb = inject(FormBuilder);
  private settingsService = inject(OrganizationSettingsService);
  private toast = inject(ToastService);
  private destroyRef = inject(DestroyRef);

  logoPreview = signal<string | null>(null);
  saving = signal(false);
  private logoFile: File | null = null;

  form = this.fb.group({
    legalName: [''],
    role: [''],
    industry: [''],
    companySize: [''],
  });

  roleOptions: SelectOption[] = [
    { value: 'CEO', label: 'CEO' },
    { value: 'CTO', label: 'CTO' },
    { value: 'HR_MANAGER', label: 'HR Manager' },
    { value: 'ADMIN', label: 'Admin' },
    { value: 'MANAGER', label: 'Manager' },
    { value: 'OTHER', label: 'Other' },
  ];

  industryOptions: SelectOption[] = [
    { value: 'technology', label: 'Technology' },
    { value: 'manufacturing', label: 'Manufacturing' },
    { value: 'finance', label: 'Finance' },
    { value: 'healthcare', label: 'Healthcare' },
    { value: 'education', label: 'Education' },
    { value: 'retail', label: 'Retail' },
    { value: 'consulting', label: 'Consulting' },
    { value: 'other', label: 'Other' },
  ];

  companySizeOptions: SelectOption[] = [
    { value: '1-10', label: '1-10' },
    { value: '10-20', label: '10-20' },
    { value: '20-50', label: '20-50' },
    { value: '50-100', label: '50-100' },
    { value: '100-500', label: '100-500' },
    { value: '500+', label: '500+' },
  ];

  ngOnInit(): void {
    this.settingsService
      .getGeneralConfig()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (config) => {
          console.log(config, 'this is config');
          this.form.patchValue({
            legalName: config.legalName ?? '',
            role: config.role ?? '',
            industry: config.industry ?? '',
            companySize: config.companySize ?? '',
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
          error: () => this.toast.error('Failed to upload logo'),
        });
    }

    this.settingsService
      .updateGeneralConfig(this.form.value as any)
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
