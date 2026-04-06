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

import { AuthService } from '@core/services/auth.service';
import { TeamManagementService } from '@core/services/teams/team-management.service';
import {
  CreateDepartmentDto,
  Department,
  DepartmentMemberPreview,
  TeamManager,
} from '@core/models/team-management.models';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { AddDepartmentModalComponent } from './components/add-department-modal/add-department-modal';
import { AddMemberModalComponent } from './components/add-member-modal/add-member-modal';

type DepartmentViewMode = 'card' | 'table';
type DepartmentSortMode = 'name' | 'members' | 'projects';

@Component({
  selector: 'app-departments-page',
  standalone: true,
  imports: [CommonModule, PageHeader, UiButton, AddDepartmentModalComponent, AddMemberModalComponent],
  templateUrl: './departments-page.html',
  styleUrl: './departments-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DepartmentsPage implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly teamManagementService = inject(TeamManagementService);
  private readonly destroyRef = inject(DestroyRef);

  readonly departments = signal<Department[]>([]);
  readonly managers = signal<TeamManager[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly searchQuery = signal('');
  readonly viewMode = signal<DepartmentViewMode>('card');
  readonly sortMode = signal<DepartmentSortMode>('name');
  readonly isModalOpen = signal(false);
  readonly menuOpenId = signal<string | null>(null);
  readonly isAddMemberOpen = signal(false);
  readonly selectedDeptName = signal<string>('');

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
    })
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: ({ departments, managers }) => {
          this.departments.set(departments);
          this.managers.set(managers);
        },
        error: () => this.error.set('Failed to load teams and departments.'),
      });
  }

  openModal(): void {
    this.isModalOpen.set(true);
  }

  openAddMemberModal(departmentName = ''): void {
    this.selectedDeptName.set(departmentName);
    this.isAddMemberOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
  }

  setViewMode(mode: DepartmentViewMode): void {
    this.viewMode.set(mode);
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
        },
        error: () => this.error.set('Unable to create the department right now.'),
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
      case 'add':
        this.openAddMemberModal(department.name);
        break;
      default:
        break;
    }
    this.toggleMenu(department.id);
  }

  closeAddMember(): void {
    this.isAddMemberOpen.set(false);
    this.selectedDeptName.set('');
  }

  private organizationId(): string {
    return this.authService.getCurrentOrganization()?.id ?? 'mock-organization';
  }
}
