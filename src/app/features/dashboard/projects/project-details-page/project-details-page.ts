import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { combineLatest, finalize, map, switchMap } from 'rxjs';

import { Project, ProjectTask } from '@core/models/project.models';
import { OrgContextService } from '@core/services/org-context.service';
import { ProjectService } from '@core/services/projects/project.service';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import {
  SummaryCardIconSlot,
  SummaryCardValueSlot,
  UiSummaryStatCard,
} from '@shared/ui/ui-summary-stat-card/ui-summary-stat-card';
import { UiTable } from '@shared/ui/ui-table/ui-table';
import { ToastService } from '@shared/ui/ui-toast/toast';

@Component({
  selector: 'app-project-details',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    UiButton,
    UiTable,
    PageHeader,
    UiSummaryStatCard,
    SummaryCardIconSlot,
    SummaryCardValueSlot,
  ],
  templateUrl: './project-details-page.html',
  styleUrls: ['./project-details-page.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDetailsPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly projectService = inject(ProjectService);
  private readonly orgContext = inject(OrgContextService);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);

  loading = signal(true);
  isDeleting = signal(false);
  project = signal<Project | null>(null);
  tasks = signal<ProjectTask[]>([]);
  teamMembers = signal<Array<{ name: string; initials: string; taskCount: number }>>([]);
  completionCount = signal(0);

  ngOnInit(): void {
    this.route.params
      .pipe(
        map((params) => params['id']),
        switchMap((id) => {
          this.loading.set(true);
          const orgId = this.orgContext.getOrgId();

          return combineLatest({
            project: this.projectService.getProjectById(orgId, id),
            tasks: this.projectService.getTasks(orgId, id),
          });
        }),
      )
      .subscribe({
        next: ({ project, tasks }) => {
          const orderedTasks = [...tasks].sort((left, right) => {
            const leftDate = new Date(left.dueDate ?? left.createdAt).getTime();
            const rightDate = new Date(right.dueDate ?? right.createdAt).getTime();
            return leftDate - rightDate;
          });

          this.project.set(project);
          this.tasks.set(orderedTasks);
          this.completionCount.set(orderedTasks.filter((task) => task.status === 'Done').length);
          this.teamMembers.set(this.buildTeamMembers(orderedTasks));
          this.loading.set(false);
        },
        error: () => {
          this.project.set(null);
          this.tasks.set([]);
          this.loading.set(false);
        },
      });
  }

  deleteProject(): void {
    const project = this.project();
    if (!project) {
      return;
    }

    const canDelete = typeof window === 'undefined'
      ? true
      : window.confirm(`Delete project "${project.name}" and all its tasks? This cannot be undone.`);

    if (!canDelete) {
      return;
    }

    const orgId = this.orgContext.getOrgId();
    this.isDeleting.set(true);
    this.projectService
      .deleteProject(orgId, project.id)
      .pipe(finalize(() => this.isDeleting.set(false)))
      .subscribe({
        next: () => {
          this.toastService.success('Project deleted successfully');
          this.router.navigate(['/dashboard/projects/overview']);
        },
        error: (err) => {
          this.toastService.error(err?.error?.message || 'Failed to delete project. Please try again.');
        },
      });
  }

  getBudgetLabel(project: Project): string {
    if (!project.budget || !project.budgetCurrency) {
      return 'Not budgeted';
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

    return `${this.formatDate(project.startDate)} - ${this.formatDate(project.endDate)}`;
  }

  getCompletedPercentage(): number {
    if (!this.tasks().length) {
      return 0;
    }

    return Math.round((this.completionCount() / this.tasks().length) * 100);
  }

  formatDueDate(value?: string): string {
    if (!value) {
      return 'No date';
    }

    return this.formatDate(value);
  }

  private buildTeamMembers(tasks: ProjectTask[]): Array<{ name: string; initials: string; taskCount: number }> {
    const memberMap = new Map<string, { name: string; initials: string; taskCount: number }>();

    for (const task of tasks) {
      const assigneeName = task.assigneeName ?? 'Unassigned';
      const existing = memberMap.get(assigneeName);
      if (existing) {
        existing.taskCount += 1;
        continue;
      }

      memberMap.set(assigneeName, {
        name: assigneeName,
        initials: assigneeName
          .split(' ')
          .map((part) => part[0])
          .join('')
          .slice(0, 2)
          .toUpperCase(),
        taskCount: 1,
      });
    }

    return [...memberMap.values()];
  }

  private formatDate(value: string): string {
    return new Intl.DateTimeFormat('en-NG', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(value));
  }
}
