import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiSelect, SelectOption } from '@shared/ui/ui-select/ui-select';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiToggle } from '@shared/ui/ui-toggle/ui-toggle';
import { UiStepper } from '@shared/ui/ui-stepper/ui-stepper';
import { VerticalStepper, StepItem } from '@shared/ui/vertical-stepper/vertical-stepper';
import { PageHeader } from '@shared/ui/page-header/page-header';
import {
    CURRENCY_OPTIONS,
    DURATION_UNIT_OPTIONS
} from '../../settings/general-settings-page/general-settings.constants';
import { ProjectService } from '@core/services/projects/project.service';
import { OrgContextService } from '@core/services/org-context.service';
import { ToastService } from '@shared/ui/ui-toast/toast';
import { finalize } from 'rxjs';

/**
 * Page for creating new projects.
 * Restricted to ADMIN and HR roles via roleGuard.
 */
@Component({
  selector: 'app-project-create',
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    RouterModule,
    UiInput, 
    UiSelect, 
    UiButton, 
    UiToggle,
    UiStepper,
    VerticalStepper,
    PageHeader
  ],
  templateUrl: './create-page.html',
  styleUrls: ['./create-page.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectCreatePage {
  private readonly fb = inject(FormBuilder);
  private readonly projectService = inject(ProjectService);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);
  private readonly orgContext = inject(OrgContextService);

  isSubmitting = signal(false);
  currentStep = signal(1);
  totalSteps = 3;
  touchedFields = signal<Set<string>>(new Set());

  stepItems: StepItem[] = [
    { title: 'Identity', label: 'Basic Information' },
    { title: 'Finance', label: 'Work Details' },
    { title: 'Access', label: 'Access & Permissions' }
  ];

  currencyOptions = CURRENCY_OPTIONS;
  durationUnitOptions = DURATION_UNIT_OPTIONS;

  projectForm: FormGroup = this.fb.group({
    // Step 1: Identity
    projectCode: ['', [Validators.required, Validators.minLength(3)]],
    name: ['', [Validators.required, Validators.minLength(3)]],
    description: [''],
    
    // Step 2: Scope & Finance
    timeEstimateAmount: [0, [Validators.required, Validators.min(1)]],
    timeEstimateUnit: ['Weeks', Validators.required],
    budget: [0, [Validators.required, Validators.min(0)]],
    budgetCurrency: ['NGN', Validators.required],
    category: ['Billable', Validators.required],

    // Step 3: Access
    clientName: [''],
    isDefault: [false]
  });

  categoryOptions: SelectOption[] = [
    { value: 'Billable', label: 'Billable Client Project' },
    { value: 'Non-Billable', label: 'Non-Billable Client Project' },
    { value: 'Internal', label: 'Internal Activity' }
  ];

  nextStep(): void {
    if (this.currentStep() < this.totalSteps) {
      if (this.validateCurrentStep()) {
        this.currentStep.update(s => s + 1);
      }
    }
  }

  previousStep(): void {
    if (this.currentStep() > 1) {
      this.currentStep.update(s => s - 1);
    }
  }

  private validateCurrentStep(): boolean {
    const step1Fields = ['projectCode', 'name'];
    const step2Fields = ['timeEstimateAmount', 'timeEstimateUnit', 'budget', 'category'];
    
    let fieldsToValidate: string[] = [];
    if (this.currentStep() === 1) fieldsToValidate = step1Fields;
    if (this.currentStep() === 2) fieldsToValidate = step2Fields;

    let isValid = true;
    fieldsToValidate.forEach(field => {
      const control = this.projectForm.get(field);
      if (control?.invalid) {
        control.markAsTouched();
        isValid = false;
      }
    });

    return isValid;
  }

  getSelectedCurrencySymbol(): string {
    const currency = this.projectForm.get('budgetCurrency')?.value;
    const symbols: Record<string, string> = {
      'NGN': '₦',
      'USD': '$',
      'GBP': '£',
      'EUR': '€',
      'GHS': '₵',
      'KES': 'KSh',
      'ZAR': 'R'
    };
    return symbols[currency] || '₦';
  }

  markFieldTouched(fieldName: string): void {
    this.touchedFields.update(current => new Set([...current, fieldName]));
    const control = this.projectForm.get(fieldName);
    control?.markAsTouched();
  }

  shouldShowError(fieldName: string): boolean {
    return this.touchedFields().has(fieldName) && this.projectForm.get(fieldName)?.invalid || false;
  }

  getControlError(controlName: string): string {
    const control = this.projectForm.get(controlName);
    const isTouched = this.touchedFields().has(controlName) || control?.touched;
    if (control?.invalid && isTouched) {
      if (control.errors?.['required']) return 'This field is required';
      if (control.errors?.['minlength']) return `Minimum ${control.errors?.['minlength'].requiredLength} characters`;
      if (control.errors?.['min']) return `Must be at least ${control.errors?.['min'].min}`;
    }
    return '';
  }

  onSubmit(): void {
    if (this.projectForm.valid) {
      this.isSubmitting.set(true);

      const orgId = this.orgContext.getOrgId();
      const projectData = this.projectForm.value;

      this.projectService.createNewProject(orgId, projectData)
        .pipe(finalize(() => this.isSubmitting.set(false)))
        .subscribe({
          next: (project) => {
            this.toastService.success(`Project "${project.name}" created successfully`);
            this.router.navigate(['/dashboard/settings/project-management']);
          },
          error: (err) => {
            const errorMsg = err?.error?.message || 'Failed to create project. Please try again.';
            this.toastService.error(errorMsg);
          }
        });
    } else {
      this.projectForm.markAllAsTouched();
      Object.keys(this.projectForm.controls).forEach(key => {
        this.touchedFields.update(current => new Set([...current, key]));
      });
      this.toastService.error('Please fill in all required fields');
    }
  }
}
