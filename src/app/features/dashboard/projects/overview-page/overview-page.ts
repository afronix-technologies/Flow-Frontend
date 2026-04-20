import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectService } from '@core/services/projects/project.service';
import { Project, ProjectOverviewStats } from '@core/models/project.models';
import { catchError, finalize, of } from 'rxjs';

import { RouterModule, Router } from '@angular/router';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiTabs, UiTabItem } from '@shared/ui/ui-tabs/ui-tabs';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { OrgContextService } from '@core/services/org-context.service';

@Component({
  selector: 'app-project-overview',
  standalone: true,
  imports: [CommonModule,    RouterModule, 
    UiButton, 
    UiTabs,
    PageHeader
  ],
  templateUrl: './overview-page.html',
  styleUrls: ['./overview-page.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectOverviewPage implements OnInit {
  private readonly projectService = inject(ProjectService);
  private readonly router = inject(Router);
  private readonly orgContext = inject(OrgContextService);

  loading = signal(true);
  projects = signal<Project[]>([]);
  stats = signal<ProjectOverviewStats | null>(null);

  selectedPeriod = signal<string>('Week');
  periodOptions: UiTabItem[] = [
    { value: 'Day', label: 'Day' },
    { value: 'Week', label: 'Week' },
    { value: 'Month', label: 'Month' }
  ];

  clientProjects = signal<Project[]>([]);
  internalProjects = signal<Project[]>([]);

  isSettingsContext(): boolean {
    return this.router.url.includes('/settings/');
  }

  // Computed signals or explicit filtering upon data load
  private updateSplitProjects(all: Project[]): void {
    this.clientProjects.set(all.filter(p => p.category !== 'Internal'));
    this.internalProjects.set(all.filter(p => p.category === 'Internal'));
  }

  getLoggedTime(project: Project): string {
    if (!project.loggedTime) return '0h';
    const period = this.selectedPeriod().toLowerCase() as keyof typeof project.loggedTime;
    return project.loggedTime[period] || '0h';
  }

  ngOnInit(): void {
    this.refreshData();
  }

  refreshData(): void {
    this.loading.set(true);

    const orgId = this.orgContext.getOrgId();

    this.projectService.getOverviewStats(orgId).subscribe(s => this.stats.set(s));
    
    this.projectService.getProjects(orgId).pipe(
      catchError(() => {
        return of([]);
      }),
      finalize(() => this.loading.set(false))
    ).subscribe(p => {
      this.projects.set(p);
      this.updateSplitProjects(p);
    });
  }
}
