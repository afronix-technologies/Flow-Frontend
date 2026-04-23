import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { UiSelect, SelectOption } from '@shared/ui/ui-select/ui-select';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { OrgContextService } from '@core/services/org-context.service';
import { ProjectService } from '@core/services/projects/project.service';
import { ToastService } from '@shared/ui/ui-toast/toast';

/**
 * Reporting Hub for Projects.
 * Solves the '6 hours of manual Excel work' pain point identified in research.
 * Restricted to ADMIN and HR roles.
 */
@Component({
  selector: 'app-project-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, UiSelect, UiButton, PageHeader],
  templateUrl: './reports-page.html',
  styleUrls: ['./reports-page.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectReportsPage implements OnInit {
  private readonly toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly projectService = inject(ProjectService);
  private readonly orgContext = inject(OrgContextService);

  selectedReport = signal('time-leakage');
  selectedProject = signal('all');
  isGenerating = signal(false);

  reportTypes: SelectOption[] = [
    { value: 'time-leakage', label: 'Time Leakage Analysis' },
    { value: 'profitability', label: 'Project Profitability' },
    { value: 'staff-productivity', label: 'Staff Performance' },
    { value: 'client-billing', label: 'Client Billing Summary' }
  ];

  projectOptions = signal<SelectOption[]>([
    { value: 'all', label: 'All Projects' },
    { value: 'internal', label: 'Internal Projects Only' },
    { value: 'client', label: 'Client Projects Only' },
  ]);

  templates = [
    { id: 1, icon: 'pi-clock', name: 'Weekly Timesheet Export', description: 'Consolidated timesheets for the active week.' },
    { id: 2, icon: 'pi-percentage', name: 'Utilization Report', description: 'Billable vs Non-billable breakdown by team.' },
    { id: 3, icon: 'pi-shield', name: 'Compliance Audit', description: 'Full audit trail of status changes and approvals.' }
  ];

  ngOnInit(): void {
    const orgId = this.orgContext.getOrgId();

    this.projectService.getProjects(orgId).subscribe((projects) => {
      this.projectOptions.set([
        { value: 'all', label: 'All Projects' },
        { value: 'internal', label: 'Internal Projects Only' },
        { value: 'client', label: 'Client Projects Only' },
        ...projects
          .filter((project) => project.category !== 'Internal')
          .map((project) => ({ value: project.id, label: project.name })),
      ]);
    });
  }

  generateReport(): void {
    this.isGenerating.set(true);

    const timerId = setTimeout(() => {
      this.isGenerating.set(false);
      this.toastService.info('Report generation started. PDF will be available shortly.');
    }, 1500);

    this.destroyRef.onDestroy(() => clearTimeout(timerId));
  }
}
