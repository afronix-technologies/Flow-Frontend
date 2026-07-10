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
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, forkJoin } from 'rxjs';

import { OrgContextService } from '@core/services/org-context.service';
import { ProjectService } from '@core/services/projects/project.service';
import { TeamManagementService } from '@core/services/teams/team-management.service';
import {
  CreateDepartmentDto,
  CreateTeamMemberDto,
  Department,
  DepartmentMemberPreview,
  TeamManager,
  TeamMember,
} from '@core/models/team-management.models';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiTabs, UiTabItem } from '@shared/ui/ui-tabs/ui-tabs';
import { SelectOption } from '@shared/ui/ui-select/ui-select';
import { ToastService } from '@shared/ui/ui-toast/toast';
import {
  SummaryCardIconSlot,
  SummaryCardValueSlot,
  UiSummaryStatCard,
} from '@shared/ui/ui-summary-stat-card/ui-summary-stat-card';
import { AddDepartmentModalComponent } from './components/add-department-modal/add-department-modal';
import { AddMemberModalComponent } from './components/add-member-modal/add-member-modal';

type DepartmentViewMode = 'card' | 'table';
type DepartmentSortMode = 'name' | 'members' | 'projects';

@Component({
  selector: 'app-departments-page',
  standalone: true,
  imports: [
    CommonModule,
    PageHeader,
    UiButton,
    UiTabs,
    AddDepartmentModalComponent,
    AddMemberModalComponent,
    UiSummaryStatCard,
    SummaryCardIconSlot,
    SummaryCardValueSlot,
  ],
  templateUrl: './departments-page.html',
  styleUrl: './departments-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DepartmentsPage implements OnInit {
  private readonly orgContext = inject(OrgContextService);
  private readonly teamManagementService = inject(TeamManagementService);
  private readonly projectService = inject(ProjectService);
  private readonly toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly departments = signal<Department[]>([]);
  readonly managers = signal<TeamManager[]>([]);
  readonly departmentOptions = computed<SelectOption[]>(() =>
    this.departments().map((department) => ({
      value: department.id,
      label: department.name,
    })),
  );
  readonly projectOptions = signal<SelectOption[]>([]);
  readonly activeMembers = signal<TeamMember[]>([]);
  readonly viewModeTabs = computed<UiTabItem[]>(() => [
    { value: 'card', label: 'Card View' },
    { value: 'table', label: 'Table View' },
  ]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly membersLoading = signal(false);
  readonly error = signal<string | null>(null);
  readonly searchQuery = signal('');
  readonly viewMode = signal<DepartmentViewMode>('card');
  readonly sortMode = signal<DepartmentSortMode>('name');
  readonly isModalOpen = signal(false);
  readonly menuOpenId = signal<string | null>(null);
  readonly isAddMemberOpen = signal(false);
  readonly isMembersOpen = signal(false);
  readonly selectedDeptName = signal<string>('');
  readonly selectedDeptId = signal<string>('');

  readonly visibleDepartments = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const sortMode = this.sortMode();

    const filtered = this.departments().filter((department) => {
      if (!query) return true;

      return [
        department.name,
        department.manager.fullName,
        department.manager.roleTitle,
        department.description ?? '',
      ].some((value) => value.toLowerCase().includes(query));
    });

    return [...filtered].sort((left, right) => {
      switch (sortMode) {
        case 'members':
          return right.membersCount - left.membersCount || left.name.localeCompare(right.name);
        case 'projects':
          return (
            right.activeProjectsCount - left.activeProjectsCount || left.name.localeCompare(right.name)
          );
        case 'name':
        default:
          return left.name.localeCompare(right.name);
      }
    });
  });

  readonly totalMembers = computed(() =>
    this.departments().reduce((sum, department) => sum + department.membersCount, 0),
  );

  readonly averageWeeklyHours = computed(() => {
    const list = this.departments();
    if (!list.length) return 0;

    const total = list.reduce((sum, department) => sum + department.weeklyHours, 0);
    return Math.round(total / list.length);
  });

  ngOnInit(): void {
    this.loadData();
  }

  toggleMenu(departmentId: string): void {
    this.menuOpenId.update((current) => (current === departmentId ? null : departmentId));
  }

  loadData(): void {
    const organizationId = this.organizationId();

    this.loading.set(true);
    this.error.set(null);

    forkJoin({
      departments: this.teamManagementService.getDepartments(organizationId),
      managers: this.teamManagementService.getManagers(organizationId),
      projects: this.projectService.getProjects(organizationId),
    })
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: ({ departments, managers, projects }) => {
          this.departments.set(departments);
          this.managers.set(managers);
          this.projectOptions.set(
            projects.map((project) => ({
              value: project.id,
              label: `${project.name} (${project.projectCode})`,
            })),
          );
        },
        error: () => this.error.set('Failed to load teams and departments.'),
      });
  }

  openModal(): void {
    this.isModalOpen.set(true);
  }

  openAddMemberModal(departmentName = '', departmentId = ''): void {
    this.selectedDeptName.set(departmentName);
    this.selectedDeptId.set(departmentId);
    this.isAddMemberOpen.set(true);
  }

  openMembersModal(department: Department): void {
    this.selectedDeptName.set(department.name);
    this.selectedDeptId.set(department.id);
    this.activeMembers.set([]);
    this.isMembersOpen.set(true);
    this.membersLoading.set(true);

    this.teamManagementService
      .getMembersByDepartment(this.organizationId(), department.id)
      .pipe(
        finalize(() => this.membersLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (members) => this.activeMembers.set(members),
        error: () => this.toastService.error('Unable to load department members right now.'),
      });
  }

  closeModal(): void {
    this.isModalOpen.set(false);
  }

  setViewMode(mode: DepartmentViewMode): void {
    this.viewMode.set(mode);
  }

  onViewModeChange(value: string): void {
    this.setViewMode(value as DepartmentViewMode);
  }

  setSortMode(event: Event): void {
    this.sortMode.set((event.target as HTMLSelectElement).value as DepartmentSortMode);
  }

  updateSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  createDepartment(payload: CreateDepartmentDto): void {
    this.saving.set(true);
    this.error.set(null);

    this.teamManagementService
      .createDepartment(this.organizationId(), payload)
      .pipe(
        finalize(() => this.saving.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (department) => {
          this.departments.update((list) => [department, ...list]);
          this.closeModal();
          this.toastService.success(`Department "${department.name}" created successfully`);
        },
        error: (err) => this.error.set(err?.error?.message || 'Unable to create the department right now.'),
      });
  }

  createMember(payload: CreateTeamMemberDto): void {
    this.saving.set(true);
    this.error.set(null);

    this.teamManagementService
      .createMember(this.organizationId(), payload)
      .pipe(
        finalize(() => this.saving.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (member) => {
          this.closeAddMember();
          this.toastService.success(`Invitation sent to ${member.fullName}`);
          this.loadData();
          if (member.departmentId && member.departmentId === this.selectedDeptId()) {
            this.activeMembers.update((list) => [member, ...list]);
          }
        },
        error: (err) => {
          this.error.set(err?.error?.message || 'Unable to add this team member right now.');
        },
      });
  }

  suspendDepartment(department: Department): void {
    this.teamManagementService
      .updateDepartmentStatus(this.organizationId(), department.id, 'suspended')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.departments.update((list) =>
            list.map((item) => (item.id === department.id ? { ...item, status: 'suspended' } : item)),
          );
          this.toastService.success(`Department "${department.name}" suspended`);
        },
        error: (err) => {
          this.toastService.error(err?.error?.message || 'Unable to suspend the department right now.');
        },
      });
  }

  trackDepartment(_: number, department: Department): string {
    return department.id;
  }

  initials(value: string): string {
    return value
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');
  }

  extraMembersLabel(count: number): string {
    return count > 0 ? `+${count} more` : 'New team';
  }

  previewMembers(department: Department): DepartmentMemberPreview[] {
    return department.membersPreview.slice(0, 4);
  }

  cardActions() {
    return [
      { label: 'View members', icon: 'pi-users', action: 'view' },
      { label: 'Add members', icon: 'pi-user-plus', action: 'add' },
      { label: 'Suspend department', icon: 'pi-ban', action: 'suspend', danger: true },
    ];
  }

  onMenuAction(action: string, department: Department): void {
    switch (action) {
      case 'view':
        this.openMembersModal(department);
        break;
      case 'add':
        this.openAddMemberModal(department.name, department.id);
        break;
      case 'suspend':
        this.suspendDepartment(department);
        break;
      default:
        break;
    }
    this.toggleMenu(department.id);
  }

  closeAddMember(): void {
    this.isAddMemberOpen.set(false);
    this.selectedDeptName.set('');
    this.selectedDeptId.set('');
  }

  closeMembersModal(): void {
    this.isMembersOpen.set(false);
    this.activeMembers.set([]);
  }

  private organizationId(): string {
    return this.orgContext.getOrgId();
  }
}
