import { Component, ChangeDetectionStrategy, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectService } from '@core/services/projects/project.service';
import { OrgContextService } from '@core/services/org-context.service';
import { ProjectTask } from '@core/models/project.models';
import { finalize } from 'rxjs';

import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiTabs } from '@shared/ui/ui-tabs/ui-tabs';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-task-management-page',
  standalone: true,
  imports: [CommonModule, UiButton, UiTabs, PageHeader],
  templateUrl: './task-management-page.html',
  styleUrls: ['./task-management-page.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskManagementPage implements OnInit {
  private readonly projectService = inject(ProjectService);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly orgContext = inject(OrgContextService);

  loading = signal(true);
  tasks = signal<ProjectTask[]>([]);
  selectedTab = signal('my-tasks');
  selectedPriority = signal<string | null>(null);
  projectFilter = signal<string | null>(null);
  projectName = signal<string | null>(null);

  tabOptions = [
    { value: 'my-tasks', label: 'My Tasks' },
    { value: 'all-tasks', label: 'Organization Tasks' },
    { value: 'completed', label: 'Completed' }
  ];

  filteredTasks = computed(() => {
    let filtered = this.tasks();
    if (this.selectedPriority()) {
      filtered = filtered.filter(t => t.priority === this.selectedPriority());
    }
    return filtered;
  });

  ngOnInit(): void {
    this.activatedRoute.queryParams.subscribe(params => {
      if (params['projectId']) {
        this.projectFilter.set(params['projectId']);
      }
      this.loadTasks();
    });
  }

  loadTasks(): void {
    this.loading.set(true);
    const orgId = this.orgContext.getOrgId();
    const projectId = this.projectFilter() || 'proj-101';

    this.projectService.getTasks(orgId, projectId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe(tasks => this.tasks.set(tasks));
  }

  togglePriorityFilter(priority: string): void {
    this.selectedPriority.set(this.selectedPriority() === priority ? null : priority);
  }

  clearFilters(): void {
    this.selectedPriority.set(null);
    if (this.projectFilter()) {
      this.router.navigate([], { queryParams: {} });
    }
  }

  isOverdue(dateStr: string): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(dateStr) < today;
  }
}
