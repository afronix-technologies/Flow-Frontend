import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ProjectService } from '@core/services/projects/project.service';
import { OrgContextService } from '@core/services/org-context.service';
import { Project, ProjectTask } from '@core/models/project.models';
import { finalize, switchMap, map, of, combineLatest } from 'rxjs';

import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiTable } from '@shared/ui/ui-table/ui-table';
import { PageHeader } from '@shared/ui/page-header/page-header';

@Component({
  selector: 'app-project-details',
  standalone: true,
  imports: [CommonModule, RouterModule, UiButton, UiTable, PageHeader],
  templateUrl: './project-details-page.html',
  styleUrls: ['./project-details-page.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDetailsPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly projectService = inject(ProjectService);
  private readonly orgContext = inject(OrgContextService);

  loading = signal(true);
  project = signal<Project | null>(null);
  tasks = signal<ProjectTask[]>([]);

  ngOnInit(): void {
    this.route.params.pipe(
      map(params => params['id']),
      switchMap(id => {
        this.loading.set(true);
        const orgId = this.orgContext.getOrgId();
        return combineLatest({
          project: this.projectService.getProjects(orgId).pipe(
            map(projects => projects.find(p => p.id === id) || null)
          ),
          tasks: this.projectService.getTasks(orgId, id)
        });
      }),
      finalize(() => this.loading.set(false))
    ).subscribe(({ project, tasks }) => {
      this.project.set(project);
      this.tasks.set(tasks);
    });
  }
}
