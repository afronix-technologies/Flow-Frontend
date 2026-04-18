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

  isSubmitting = signal(false);
  currentStep = signal(1);
  totalSteps = 3;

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

  getControlError(controlName: string): string {
    const control = this.projectForm.get(controlName);
    if (control?.invalid && control?.touched) {
      if (control.errors?.['required']) return 'This field is required';
      if (control.errors?.['minlength']) return `Minimum ${control.errors?.['minlength'].requiredLength} characters`;
    }
    return '';
  }

  onSubmit(): void {
    if (this.projectForm.valid) {
      this.isSubmitting.set(true);
      
      const orgId = 'org-123'; // Mock OrgId
      const projectData = this.projectForm.value;

      this.projectService.createNewProject(orgId, projectData)
        .pipe(finalize(() => this.isSubmitting.set(false)))
        .subscribe({
          next: () => {
            this.router.navigate(['/dashboard/settings/project-management']);
          },
          error: (err) => {
            console.error('Failed to create project:', err);
          }
        });
    } else {
      this.projectForm.markAllAsTouched();
    }
  }
}
