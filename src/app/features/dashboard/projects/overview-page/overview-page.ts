import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { catchError, finalize, of } from 'rxjs';

import { Project, ProjectOverviewStats } from '@core/models/project.models';
import { ProjectService } from '@core/services/projects/project.service';
import { OrgContextService } from '@core/services/org-context.service';
import { RbacService } from '@core/services/rbac.service';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { SelectOption, UiSelect } from '@shared/ui/ui-select/ui-select';
import { UiToggle } from '@shared/ui/ui-toggle/ui-toggle';
import {
  SummaryCardIconSlot,
  SummaryCardValueSlot,
  UiSummaryStatCard,
} from '@shared/ui/ui-summary-stat-card/ui-summary-stat-card';
import { UiTabItem, UiTabs } from '@shared/ui/ui-tabs/ui-tabs';
import { UiTable } from '@shared/ui/ui-table/ui-table';
import { UiSlideOver, UiSlideOverContent } from '@shared/ui/ui-slide-over/ui-slide-over';
import { ToastService } from '@shared/ui/ui-toast/toast';
import { VerticalStepper, StepItem } from '@shared/ui/vertical-stepper/vertical-stepper';
import {
  CURRENCY_OPTIONS,
  DURATION_UNIT_OPTIONS,
} from '../../settings/general-settings-page/general-settings.constants';

// How many client projects to show in the spotlight grid before collapsing
const SPOTLIGHT_LIMIT = 3;

@Component({
  selector: 'app-project-overview',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    UiButton,
    UiInput,
    UiSelect,
    UiToggle,
    UiTabs,
    PageHeader,
    UiTable,
    UiSummaryStatCard,
    SummaryCardIconSlot,
    SummaryCardValueSlot,
    UiSlideOver,
    UiSlideOverContent,
    VerticalStepper,
  ],
  templateUrl: './overview-page.html',
  styleUrls: ['./overview-page.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectOverviewPage implements OnInit {
  private readonly projectService = inject(ProjectService);
  private readonly orgContext = inject(OrgContextService);
  private readonly rbacService = inject(RbacService);
  private readonly fb = inject(FormBuilder);
  private readonly toastService = inject(ToastService);

  loading = signal(true);
  projects = signal<Project[]>([]);
  stats = signal<ProjectOverviewStats | null>(null);
  selectedPeriod = signal<string>('Week');
  showAllProjects = signal(false);
  // Detail slide-over
  selectedProject = signal<Project | null>(null);
  // Edit slide-over
  editingProject = signal<Project | null>(null);
  isSubmittingEdit = signal(false);
  editCurrentStep = signal(1);
  readonly editTotalSteps = 3;
  editTouchedFields = signal<Set<string>>(new Set());

  editStepItems: StepItem[] = [
    { title: 'Identity', label: 'Basic Information' },
    { title: 'Finance', label: 'Work Details' },
    { title: 'Access', label: 'Access & Permissions' },
  ];

  readonly currencyOptions = CURRENCY_OPTIONS;
  readonly durationUnitOptions = DURATION_UNIT_OPTIONS;
  readonly categoryOptions: SelectOption[] = [
    { value: 'Billable', label: 'Billable Client Project' },
    { value: 'Internal', label: 'Internal Activity' },
  ];

  editForm: FormGroup = this.fb.group({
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

  periodOptions: UiTabItem[] = [
    { value: 'Day', label: 'Day' },
    { value: 'Week', label: 'Week' },
    { value: 'Month', label: 'Month' },
  ];

  viewModeOptions: UiTabItem[] = [
    { value: 'card', label: 'Card', icon: 'pi-th-large' },
    { value: 'table', label: 'Table', icon: 'pi-list' },
  ];

  clientProjects = signal<Project[]>([]);
  internalProjects = signal<Project[]>([]);

  canManageProjects = computed(() =>
    this.rbacService.hasAnyBackendRole('ADMIN', 'OWNER', 'HR', 'MANAGER'),
  );

  canViewProjectMetrics = computed(() =>
    this.rbacService.hasCapability('viewProjectReports'),
  );

  projectViewMode = signal<'card' | 'table'>('card');

  // Fix #2: respect the showAllProjects toggle; always show all in table mode
  spotlightProjects = computed(() => {
    const all = this.clientProjects();
    if (this.showAllProjects() || this.projectViewMode() === 'table') return all;
    return all.slice(0, SPOTLIGHT_LIMIT);
  });

  hiddenProjectCount = computed(() => {
    const total = this.clientProjects().length;
    if (this.showAllProjects() || this.projectViewMode() === 'table') return 0;
    return Math.max(0, total - SPOTLIGHT_LIMIT);
  });

  projectsNeedingAttention = computed(() =>
    this.clientProjects().filter((project) => project.health !== 'On Track'),
  );

  // Fix #3: internal capacity is the only thing period-sensitive — compute it clearly
  internalCapacityHours = computed(() =>
    this.internalProjects().reduce((total, project) => {
      const value = this.getLoggedTime(project);
      const hours = Number.parseFloat(value.replace(/[^\d.]/g, '')) || 0;
      return total + hours;
    }, 0),
  );

  // Fix #4: assigned projects for non-managers
  myProjects = computed(() =>
    this.projects().slice(0, 6),
  );

  ngOnInit(): void {
    this.refreshData();
  }

  refreshData(): void {
    this.loading.set(true);
    const orgId = this.orgContext.getOrgId();

    this.projectService.getOverviewStats(orgId).subscribe((stats) => this.stats.set(stats));

    this.projectService
      .getProjects(orgId)
      .pipe(
        catchError(() => of([])),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((projects) => {
        this.projects.set(projects);
        this.updateSplitProjects(projects);
      });
  }

  setProjectViewMode(mode: string): void {
    this.projectViewMode.set(mode === 'table' ? 'table' : 'card');
  }

  getLoggedTime(project: Project): string {
    if (!project.loggedTime) return '0h';
    const period = this.selectedPeriod().toLowerCase() as keyof typeof project.loggedTime;
    return project.loggedTime[period] || '0h';
  }

  getBudgetLabel(project: Project): string {
    if (!project.budget || !project.budgetCurrency) return 'Budget not set';
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: project.budgetCurrency,
      maximumFractionDigits: 0,
    }).format(project.budget);
  }

  getTimelineLabel(project: Project): string {
    if (!project.startDate || !project.endDate) return 'Timeline pending';
    return `${this.formatShortDate(project.startDate)} - ${this.formatShortDate(project.endDate)}`;
  }

  healthBadgeClass(health: string): string {
    if (health === 'On Track') return 'bg-emerald-50 text-emerald-700';
    if (health === 'At Risk') return 'bg-amber-50 text-amber-700';
    if (health === 'Critical') return 'bg-rose-50 text-rose-700';
    return 'bg-slate-100 text-slate-600';
  }

  healthDotClass(health: string): string {
    if (health === 'On Track') return 'bg-emerald-500';
    if (health === 'At Risk') return 'bg-amber-500';
    if (health === 'Critical') return 'bg-rose-500';
    return 'bg-slate-400';
  }

  getRelativeActivityLabel(project: Project): string {
    const diffMs = Date.now() - new Date(project.lastActivityAt).getTime();
    const hours = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60)));
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  }

  // ── Edit slide-over ───────────────────────────────────────────────────────

  openEditSlideOver(project: Project): void {
    this.editingProject.set(project);
    this.editCurrentStep.set(1);
    this.editTouchedFields.set(new Set());
    this.editForm.patchValue({
      projectCode: project.projectCode,
      name: project.name,
      description: project.description ?? '',
      timeEstimateAmount: project.timeEstimateAmount ?? null,
      timeEstimateUnit: project.timeEstimateUnit ?? 'Weeks',
      budget: project.budget ?? null,
      budgetCurrency: project.budgetCurrency ?? 'NGN',
      category: project.category === 'Internal' ? 'Internal' : 'Billable',
      clientName: project.clientName ?? '',
      isDefault: project.isDefault,
    });
    this.editForm.markAsPristine();
    this.editForm.markAsUntouched();
  }

  closeEditSlideOver(): void {
    this.editingProject.set(null);
  }

  editNextStep(): void {
    if (this.editCurrentStep() < this.editTotalSteps && this.validateEditStep()) {
      this.editCurrentStep.update(s => s + 1);
    }
  }

  editPreviousStep(): void {
    if (this.editCurrentStep() > 1) this.editCurrentStep.update(s => s - 1);
  }

  markEditFieldTouched(field: string): void {
    this.editTouchedFields.update(set => new Set([...set, field]));
    this.editForm.get(field)?.markAsTouched();
  }

  getEditControlError(name: string): string {
    const control = this.editForm.get(name);
    const touched = this.editTouchedFields().has(name) || control?.touched;
    if (control?.invalid && touched) {
      if (control.errors?.['required']) return 'This field is required';
      if (control.errors?.['minlength']) return `Minimum ${control.errors['minlength'].requiredLength} characters`;
    }
    return '';
  }

  getEditCurrencySymbol(): string {
    const symbols: Record<string, string> = { NGN: '₦', USD: '$', GBP: '£', EUR: '€', GHS: '₵', KES: 'KSh', ZAR: 'R' };
    return symbols[this.editForm.get('budgetCurrency')?.value] ?? '₦';
  }

  submitEdit(): void {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      Object.keys(this.editForm.controls).forEach(k => this.markEditFieldTouched(k));
      this.toastService.error('Please fill in all required fields');
      return;
    }

    const project = this.editingProject();
    if (!project) return;

    const orgId = this.orgContext.getOrgId();
    const raw = this.editForm.getRawValue();
    const payload: Partial<Project> = {
      ...raw,
      timeEstimateAmount: Number(raw.timeEstimateAmount),
      budget: Number(raw.budget),
    };

    this.isSubmittingEdit.set(true);
    this.projectService
      .updateProject(orgId, project.id, payload)
      .pipe(finalize(() => this.isSubmittingEdit.set(false)))
      .subscribe({
        next: (updated) => {
          this.toastService.success(`"${updated.name}" updated successfully`);
          this.closeEditSlideOver();
          this.selectedProject.set(null);
          this.refreshData();
        },
        error: (err) => {
          this.toastService.error(err?.error?.message ?? 'Failed to save changes. Please try again.');
        },
      });
  }

  private validateEditStep(): boolean {
    if (this.editCurrentStep() !== 1) return true;
    let valid = true;
    for (const field of ['projectCode', 'name']) {
      const ctrl = this.editForm.get(field);
      if (ctrl?.invalid) {
        ctrl.markAsTouched();
        this.markEditFieldTouched(field);
        valid = false;
      }
    }
    return valid;
  }

  private updateSplitProjects(projects: Project[]): void {
    this.clientProjects.set(
      projects
        .filter((project) => project.category !== 'Internal')
        .sort((left, right) => right.lastActivityAt.localeCompare(left.lastActivityAt)),
    );

    this.internalProjects.set(
      projects
        .filter((project) => project.category === 'Internal')
        .sort((left, right) => right.lastActivityAt.localeCompare(left.lastActivityAt)),
    );
  }

  private formatShortDate(value: string): string {
    return new Intl.DateTimeFormat('en-NG', {
      month: 'short',
      day: 'numeric',
    }).format(new Date(value));
  }
}
