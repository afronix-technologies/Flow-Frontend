import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, forkJoin, of, switchMap } from 'rxjs';

import { OrgContextService } from '@core/services/org-context.service';
import { ProjectService } from '@core/services/projects/project.service';
import { TeamManagementService } from '@core/services/teams/team-management.service';
import { CreateTeamMemberDto, Department, TeamMember } from '@core/models/team-management.models';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiSelect, SelectOption } from '@shared/ui/ui-select/ui-select';
import { UiTabs, UiTabItem } from '@shared/ui/ui-tabs/ui-tabs';
import { ToastService } from '@shared/ui/ui-toast/toast';
import {
  SummaryCardIconSlot,
  SummaryCardValueSlot,
  UiSummaryStatCard,
} from '@shared/ui/ui-summary-stat-card/ui-summary-stat-card';
import { AddMemberModalComponent } from '../departments-page/components/add-member-modal/add-member-modal';

@Component({
  selector: 'app-employees-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    PageHeader,
    UiButton,
    UiSelect,
    UiTabs,
    AddMemberModalComponent,
    UiSummaryStatCard,
    SummaryCardIconSlot,
    SummaryCardValueSlot,
  ],
  templateUrl: './employees-page.html',
  styleUrl: './employees-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeesPage implements OnInit {
  private readonly orgContext = inject(OrgContextService);
  private readonly teamManagementService = inject(TeamManagementService);
  private readonly projectService = inject(ProjectService);
  private readonly toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly employees = signal<TeamMember[]>([]);
  readonly departments = signal<Department[]>([]);
  readonly projectOptions = signal<SelectOption[]>([]);
  readonly searchQuery = signal('');
  readonly statusFilter = signal<'all' | 'active' | 'pending_invite' | 'inactive'>('all');
  readonly departmentFilter = signal<'all' | string>('all');
  readonly isAddMemberOpen = signal(false);

  readonly departmentOptions = computed<SelectOption[]>(() =>
    this.departments().map((department) => ({ value: department.id, label: department.name })),
  );

  readonly statusTabs: UiTabItem[] = [
    { value: 'all', label: 'All' },
    { value: 'active', label: 'Active' },
    { value: 'pending_invite', label: 'Pending' },
  ];

  readonly departmentFilterOptions = computed<SelectOption[]>(() => [
    { value: 'all', label: 'All Departments' },
    ...this.departmentOptions(),
  ]);

  readonly visibleEmployees = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const status = this.statusFilter();
    const department = this.departmentFilter();

    return this.employees()
      .filter((employee) => {
        if (status !== 'all' && employee.status !== status) {
          return false;
        }

        if (department !== 'all' && employee.departmentId !== department) {
          return false;
        }

        if (!query) {
          return true;
        }

        return [
          employee.fullName,
          employee.email,
          employee.departmentName,
          employee.userRole,
          employee.phone,
        ]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query));
      })
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  });

  readonly activeCount = computed(
    () => this.employees().filter((employee) => employee.status === 'active').length,
  );

  readonly pendingCount = computed(
    () => this.employees().filter((employee) => employee.status === 'pending_invite').length,
  );

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    const orgId = this.orgContext.getOrgId();
    this.loading.set(true);
    this.error.set(null);

    forkJoin({
      departments: this.teamManagementService.getDepartments(orgId),
      projects: this.projectService.getProjects(orgId),
    })
      .pipe(
        switchMap(({ departments, projects }) => {
          this.departments.set(departments);
          this.projectOptions.set(
            projects.map((project) => ({ value: project.id, label: `${project.name} (${project.projectCode})` })),
          );

          if (!departments.length) {
            return of({ departments, employees: [] as TeamMember[] });
          }

          return forkJoin(
            departments.map((department) =>
              this.teamManagementService.getMembersByDepartment(orgId, department.id),
            ),
          ).pipe(
            switchMap((memberGroups) => of({ departments, employees: memberGroups.flat() })),
          );
        }),
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: ({ employees }) => this.employees.set(employees),
        error: () => {
          this.error.set('Failed to load employees.');
          this.employees.set([]);
        },
      });
  }

  openAddMemberModal(): void {
    this.isAddMemberOpen.set(true);
  }

  closeAddMemberModal(): void {
    this.isAddMemberOpen.set(false);
  }

  createMember(payload: CreateTeamMemberDto): void {
    this.saving.set(true);

    this.teamManagementService
      .createMember(this.orgContext.getOrgId(), payload)
      .pipe(
        finalize(() => this.saving.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (member) => {
          this.toastService.success(`Invitation sent to ${member.fullName}`);
          this.closeAddMemberModal();
          this.loadEmployees();
        },
        error: (err) => {
          this.toastService.error(err?.error?.message || 'Unable to add this employee right now.');
        },
      });
  }

  updateSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  setStatusFilter(value: string): void {
    this.statusFilter.set(value as 'all' | 'active' | 'pending_invite' | 'inactive');
  }

  setDepartmentFilter(value: string): void {
    this.departmentFilter.set(value);
  }

  initials(value: string): string {
    return value
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');
  }

  statusLabel(status: TeamMember['status']): string {
    if (status === 'pending_invite') return 'Pending Invite';
    if (status === 'inactive') return 'Inactive';
    return 'Active';
  }
}
