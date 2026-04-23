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
import { catchError, finalize, of } from 'rxjs';

import { Project, ProjectOverviewStats } from '@core/models/project.models';
import { ProjectService } from '@core/services/projects/project.service';
import { OrgContextService } from '@core/services/org-context.service';
import { RbacService } from '@core/services/rbac.service';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import {
  SummaryCardIconSlot,
  SummaryCardValueSlot,
  UiSummaryStatCard,
} from '@shared/ui/ui-summary-stat-card/ui-summary-stat-card';
import { UiTabItem, UiTabs } from '@shared/ui/ui-tabs/ui-tabs';
import { UiTable } from '@shared/ui/ui-table/ui-table';

@Component({
  selector: 'app-project-overview',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    UiButton,
    UiTabs,
    PageHeader,
    UiTable,
    UiSummaryStatCard,
    SummaryCardIconSlot,
    SummaryCardValueSlot,
  ],
  templateUrl: './overview-page.html',
  styleUrls: ['./overview-page.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectOverviewPage implements OnInit {
  private readonly projectService = inject(ProjectService);
  private readonly orgContext = inject(OrgContextService);
  private readonly rbacService = inject(RbacService);

  loading = signal(true);
  projects = signal<Project[]>([]);
  stats = signal<ProjectOverviewStats | null>(null);
  selectedPeriod = signal<string>('Week');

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

  spotlightProjects = computed(() => this.clientProjects().slice(0, 3));

  projectsNeedingAttention = computed(() =>
    this.clientProjects().filter((project) => project.health !== 'On Track'),
  );

  internalCapacityHours = computed(() =>
    this.internalProjects().reduce((total, project) => {
      const value = this.getLoggedTime(project);
      const hours = Number.parseFloat(value.replace(/[^\d.]/g, '')) || 0;
      return total + hours;
    }, 0),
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
    if (!project.loggedTime) {
      return '0h';
    }

    const period = this.selectedPeriod().toLowerCase() as keyof typeof project.loggedTime;
    return project.loggedTime[period] || '0h';
  }

  getBudgetLabel(project: Project): string {
    if (!project.budget || !project.budgetCurrency) {
      return 'Budget not set';
    }

    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: project.budgetCurrency,
      maximumFractionDigits: 0,
    }).format(project.budget);
  }

  getTimelineLabel(project: Project): string {
    if (!project.startDate || !project.endDate) {
      return 'Timeline pending';
    }

    return `${this.formatShortDate(project.startDate)} - ${this.formatShortDate(project.endDate)}`;
  }

  getRelativeActivityLabel(project: Project): string {
    const diffMs = Date.now() - new Date(project.lastActivityAt).getTime();
    const hours = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60)));

    if (hours < 24) {
      return `${hours}h ago`;
    }

    return `${Math.floor(hours / 24)}d ago`;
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
