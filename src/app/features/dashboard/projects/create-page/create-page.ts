import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { finalize } from 'rxjs';

import { Project } from '@core/models/project.models';
import { OrgContextService } from '@core/services/org-context.service';
import { ProjectService } from '@core/services/projects/project.service';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiSelect, SelectOption } from '@shared/ui/ui-select/ui-select';
import { UiToggle } from '@shared/ui/ui-toggle/ui-toggle';
import { ToastService } from '@shared/ui/ui-toast/toast';
import { VerticalStepper, StepItem } from '@shared/ui/vertical-stepper/vertical-stepper';
import {
  CURRENCY_OPTIONS,
  DURATION_UNIT_OPTIONS,
} from '../../settings/general-settings-page/general-settings.constants';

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
    VerticalStepper,
    PageHeader,
  ],
  templateUrl: './create-page.html',
  styleUrls: ['./create-page.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectCreatePage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly projectService = inject(ProjectService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toastService = inject(ToastService);
  private readonly orgContext = inject(OrgContextService);

  isSubmitting = signal(false);
  isLoadingProject = signal(false);
  isEditMode = signal(false);
  currentStep = signal(1);
  totalSteps = 4;
  touchedFields = signal<Set<string>>(new Set());
  editingProjectId = signal<string | null>(null);

  stepItems: StepItem[] = [
    { title: 'Identity', label: 'Basic Information' },
    { title: 'Finance', label: 'Work Details' },
    { title: 'Access', label: 'Access & Permissions' },
    { title: 'Confirm', label: 'Review & Create' },
  ];

  currencyOptions = CURRENCY_OPTIONS;
  durationUnitOptions = DURATION_UNIT_OPTIONS;

  projectForm: FormGroup = this.fb.group({
    projectCode: ['', [Validators.required, Validators.minLength(3)]],
    name: ['', [Validators.required, Validators.minLength(3)]],
    description: [''],
    timeEstimateAmount: [null],
    timeEstimateUnit: ['Weeks'],
    budget: [null],
    budgetCurrency: ['NGN'],
    category: ['Billable'],
    clientName: [''],
    isDefault: [false],
  });

  categoryOptions: SelectOption[] = [
    { value: 'Billable', label: 'Billable Client Project' },
    { value: 'Internal', label: 'Internal Activity' },
  ];

  ngOnInit(): void {
    const projectId = this.route.snapshot.paramMap.get('id');
    if (!projectId) {
      return;
    }

    this.isEditMode.set(true);
    this.editingProjectId.set(projectId);
    this.loadProject(projectId);
  }

  nextStep(): void {
    if (this.currentStep() < this.totalSteps && this.validateCurrentStep()) {
      this.currentStep.update((step) => step + 1);
    }
  }

  previousStep(): void {
    if (this.currentStep() > 1) {
      this.currentStep.update((step) => step - 1);
    }
  }

  goToStep(step: number): void {
    if (step < this.currentStep()) {
      this.currentStep.set(step);
    }
  }

  categoryLabel(): string {
    const value = this.projectForm.get('category')?.value;
    return this.categoryOptions.find((option) => option.value === value)?.label ?? value;
  }

  timeEstimateLabel(): string {
    const amount = this.projectForm.get('timeEstimateAmount')?.value;
    const unit = this.projectForm.get('timeEstimateUnit')?.value;
    return amount ? `${amount} ${unit}` : 'Not set';
  }

  budgetLabel(): string {
    const budget = this.projectForm.get('budget')?.value;
    if (!budget) return 'Not set';
    return `${this.getSelectedCurrencySymbol()} ${Number(budget).toLocaleString()}`;
  }

  get pageTitle(): string {
    return this.isEditMode() ? 'Edit Project' : 'Create Project';
  }

  get pageDescription(): string {
    return this.isEditMode()
      ? 'Update project details, budget, and access settings.'
      : 'Set up a new project with all required details and configurations.';
  }

  get submitLabel(): string {
    return this.isEditMode() ? 'Save Changes' : 'Create Project';
  }

  private validateCurrentStep(): boolean {
    // Only step 1 has required fields (projectCode, name)
    if (this.currentStep() !== 1) return true;

    let isValid = true;
    for (const field of ['projectCode', 'name']) {
      const control = this.projectForm.get(field);
      if (control?.invalid) {
        control.markAsTouched();
        this.markFieldTouched(field);
        isValid = false;
      }
    }
    return isValid;
  }

  getSelectedCurrencySymbol(): string {
    const currency = this.projectForm.get('budgetCurrency')?.value;
    const symbols: Record<string, string> = {
      NGN: 'N',
      USD: '$',
      GBP: 'GBP',
      EUR: 'EUR',
      GHS: 'GHS',
      KES: 'KSh',
      ZAR: 'R',
    };
    return symbols[currency] || 'N';
  }

  markFieldTouched(fieldName: string): void {
    this.touchedFields.update((current) => new Set([...current, fieldName]));
    this.projectForm.get(fieldName)?.markAsTouched();
  }

  shouldShowError(fieldName: string): boolean {
    return (this.touchedFields().has(fieldName) && this.projectForm.get(fieldName)?.invalid) || false;
  }

  getControlError(controlName: string): string {
    const control = this.projectForm.get(controlName);
    const isTouched = this.touchedFields().has(controlName) || control?.touched;
    if (control?.invalid && isTouched) {
      if (control.errors?.['required']) return 'This field is required';
      if (control.errors?.['minlength']) {
        return `Minimum ${control.errors['minlength'].requiredLength} characters`;
      }
      if (control.errors?.['min']) return `Must be at least ${control.errors['min'].min}`;
    }
    return '';
  }

  onSubmit(): void {
    if (this.projectForm.invalid) {
      this.projectForm.markAllAsTouched();
      Object.keys(this.projectForm.controls).forEach((key) => this.markFieldTouched(key));
      this.toastService.error('Please fill in all required fields');
      return;
    }

    const orgId = this.orgContext.getOrgId();
    const rawValue = this.projectForm.getRawValue();
    const projectData: Partial<Project> = {
      ...rawValue,
      timeEstimateAmount: Number(rawValue.timeEstimateAmount),
      budget: Number(rawValue.budget),
    };
    const request$ = this.isEditMode() && this.editingProjectId()
      ? this.projectService.updateProject(orgId, this.editingProjectId()!, projectData)
      : this.projectService.createNewProject(orgId, projectData);

    this.isSubmitting.set(true);
    request$
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: (project) => {
          this.toastService.success(
            this.isEditMode()
              ? `Project "${project.name}" updated successfully`
              : `Project "${project.name}" created successfully`,
          );
          this.router.navigate(['/dashboard/projects', project.id]);
        },
        error: (err) => {
          const errorMsg = err?.error?.message || 'Failed to save project. Please try again.';
          this.toastService.error(errorMsg);
        },
      });
  }

  private loadProject(projectId: string): void {
    const orgId = this.orgContext.getOrgId();
    this.isLoadingProject.set(true);

    this.projectService
      .getProjectById(orgId, projectId)
      .pipe(finalize(() => this.isLoadingProject.set(false)))
      .subscribe({
        next: (project) => this.populateForm(project),
        error: () => {
          this.toastService.error('Unable to load this project right now.');
          this.router.navigate(['/dashboard/projects/overview']);
        },
      });
  }

  private populateForm(project: Project): void {
    this.projectForm.patchValue({
      projectCode: project.projectCode,
      name: project.name,
      description: project.description ?? '',
      timeEstimateAmount: project.timeEstimateAmount ?? 0,
      timeEstimateUnit: project.timeEstimateUnit ?? 'Weeks',
      budget: project.budget ?? 0,
      budgetCurrency: project.budgetCurrency ?? 'NGN',
      category: project.category === 'Internal' ? 'Internal' : 'Billable',
      clientName: project.clientName ?? '',
      isDefault: project.isDefault,
    });
  }
}
