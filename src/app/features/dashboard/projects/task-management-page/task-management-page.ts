import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectService } from '@core/services/projects/project.service';
import { ProjectTask } from '@core/models/project.models';
import { finalize } from 'rxjs';

import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiTabs } from '@shared/ui/ui-tabs/ui-tabs';
import { PageHeader } from '@shared/ui/page-header/page-header';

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
  
  loading = signal(true);
  tasks = signal<ProjectTask[]>([]);
  selectedTab = signal('my-tasks');

  tabOptions = [
    { value: 'my-tasks', label: 'My Tasks' },
    { value: 'all-tasks', label: 'Organization Tasks' },
    { value: 'completed', label: 'Completed' }
  ];

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading.set(true);
    const orgId = 'org-123';
    const projectId = 'proj-101'; 
    
    this.projectService.getTasks(orgId, projectId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe(tasks => this.tasks.set(tasks));
  }

  isOverdue(dateStr: string): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(dateStr) < today;
  }
}
