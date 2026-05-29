import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { combineLatest, finalize } from 'rxjs';

import { AuthService } from '@core/services/auth.service';
import { Project, ProjectTask } from '@core/models/project.models';
import { OrgContextService } from '@core/services/org-context.service';
import { ProjectService } from '@core/services/projects/project.service';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { SelectOption, UiSelect } from '@shared/ui/ui-select/ui-select';
import {
  SummaryCardIconSlot,
  SummaryCardValueSlot,
  UiSummaryStatCard,
} from '@shared/ui/ui-summary-stat-card/ui-summary-stat-card';
import { UiTabs } from '@shared/ui/ui-tabs/ui-tabs';
import { ToastService } from '@shared/ui/ui-toast/toast';

@Component({
  selector: 'app-task-management-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    UiButton,
    UiInput,
    UiSelect,
    UiSummaryStatCard,
    SummaryCardIconSlot,
    SummaryCardValueSlot,
    UiTabs,
    PageHeader,
  ],
  templateUrl: './task-management-page.html',
  styleUrls: ['./task-management-page.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskManagementPage implements OnInit {
  private readonly projectService = inject(ProjectService);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly orgContext = inject(OrgContextService);
  private readonly toastService = inject(ToastService);
  private readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);

  loading = signal(true);
  isSavingTask = signal(false);
  isDeletingTask = signal<string | null>(null);
  dialogOpen = signal(false);
  dialogMode = signal<'create' | 'edit'>('create');
  // Confirm-inline delete state: holds the task.id pending confirmation
  pendingDeleteTaskId = signal<string | null>(null);
  activeTaskId = signal<string | null>(null);

  projects = signal<Project[]>([]);
  tasks = signal<ProjectTask[]>([]);
  selectedTab = signal('my-tasks');
  selectedPriority = signal<string | null>(null);
  projectFilter = signal<string | null>(null);
  projectName = signal<string | null>(null);
  currentUserName = signal(this.projectService.getCurrentUserDisplayName());
  // Fix #5: use ID-based matching, not name-based
  currentUserId = signal(this.authService.getCurrentUser()?.id ?? '');

  tabOptions = [
    { value: 'my-tasks', label: 'My Tasks' },
    { value: 'all-tasks', label: 'Organization Tasks' },
    { value: 'completed', label: 'Completed' },
  ];

  priorityOptions = ['High', 'Medium', 'Low'];
  prioritySelectOptions: SelectOption[] = this.priorityOptions.map((priority) => ({
    value: priority,
    label: priority,
  }));
  statusSelectOptions: SelectOption[] = [
    { value: 'Todo', label: 'Todo' },
    { value: 'In Progress', label: 'In Progress' },
    { value: 'Done', label: 'Done' },
  ];

  taskForm = this.fb.group({
    projectId: ['', Validators.required],
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: [''],
    status: ['Todo', Validators.required],
    priority: ['Medium', Validators.required],
    assigneeId: [this.currentUserId()],
    assigneeName: [this.currentUserName()],
    dueDate: [''],
  });

  projectOptions = computed<SelectOption[]>(() =>
    this.projects().map((project) => ({ value: project.id, label: `${project.name} (${project.projectCode})` })),
  );

  dialogTitle = computed(() => (this.dialogMode() === 'create' ? 'Create Task' : 'Edit Task'));

  filteredTasks = computed(() => {
    let filtered = this.tasks();

    // Fix #5: filter by assigneeId, fall back to name only when assigneeId is absent
    if (this.selectedTab() === 'my-tasks') {
      const uid = this.currentUserId();
      const uname = this.currentUserName();
      filtered = filtered.filter((task) =>
        task.assigneeId ? task.assigneeId === uid : task.assigneeName === uname,
      );
    }

    if (this.selectedTab() === 'completed') {
      filtered = filtered.filter((task) => task.status === 'Done');
    } else {
      filtered = filtered.filter((task) => task.status !== 'Done');
    }

    if (this.selectedPriority()) {
      filtered = filtered.filter((task) => task.priority === this.selectedPriority());
    }

    return [...filtered].sort((left, right) => {
      const leftDate = new Date(left.dueDate ?? left.createdAt).getTime();
      const rightDate = new Date(right.dueDate ?? right.createdAt).getTime();
      return leftDate - rightDate;
    });
  });

  // Fix #7: stat cards read from unfiltered tasks(), not filteredTasks()
  overdueCount = computed(
    () => this.tasks().filter((task) => task.status !== 'Done' && task.dueDate && this.isOverdue(task.dueDate)).length,
  );

  dueThisWeekCount = computed(() =>
    this.tasks().filter((task) => task.status !== 'Done' && task.dueDate && this.isDueThisWeek(task.dueDate)).length,
  );

  inProgressCount = computed(
    () => this.tasks().filter((task) => task.status === 'In Progress').length,
  );

  workspaceLabel = computed(() => {
    if (this.projectName()) {
      return `${this.projectName()} task workspace`;
    }
    if (this.selectedTab() === 'my-tasks') return 'Assigned work';
    if (this.selectedTab() === 'completed') return 'Completed work';
    return 'Organization task workspace';
  });

  ngOnInit(): void {
    this.activatedRoute.queryParams.subscribe((params) => {
      this.selectedTab.set(params['view'] || 'my-tasks');

      if (params['projectId']) {
        this.projectFilter.set(params['projectId']);
      } else {
        this.projectFilter.set(null);
        this.projectName.set(null);
      }

      this.loadTasks();
    });
  }

  loadTasks(): void {
    this.loading.set(true);
    const orgId = this.orgContext.getOrgId();

    combineLatest([
      this.projectService.getProjects(orgId),
      this.projectFilter()
        ? this.projectService.getTasks(orgId, this.projectFilter()!)
        : this.projectService.getTasksAcrossProjects(orgId),
    ])
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ([projects, tasks]) => {
          this.projects.set(projects);
          this.tasks.set(tasks);

          if (this.projectFilter()) {
            const project = projects.find((entry) => entry.id === this.projectFilter());
            this.projectName.set(project?.name ?? null);
          }
        },
        error: () => this.toastService.error('Unable to load tasks right now.'),
      });
  }

  openCreateTaskDialog(): void {
    const defaultProjectId = this.projectFilter() ?? this.projects()[0]?.id ?? '';
    this.dialogMode.set('create');
    this.activeTaskId.set(null);
    this.taskForm.reset({
      projectId: defaultProjectId,
      title: '',
      description: '',
      status: 'Todo',
      priority: 'Medium',
      assigneeId: this.currentUserId(),
      assigneeName: this.currentUserName(),
      dueDate: '',
    });
    this.dialogOpen.set(true);
  }

  openEditTaskDialog(task: ProjectTask): void {
    this.dialogMode.set('edit');
    this.activeTaskId.set(task.id);
    this.taskForm.reset({
      projectId: task.projectId,
      title: task.title,
      description: task.description ?? '',
      status: task.status,
      priority: task.priority,
      assigneeId: task.assigneeId ?? '',
      assigneeName: task.assigneeName ?? '',
      dueDate: this.toDatetimeLocal(task.dueDate),
    });
    this.dialogOpen.set(true);
  }

  closeTaskDialog(): void {
    this.dialogOpen.set(false);
    this.activeTaskId.set(null);
    this.taskForm.reset();
  }

  saveTask(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      this.toastService.error('Please complete the required task fields.');
      return;
    }

    const orgId = this.orgContext.getOrgId();
    const projectId = this.taskForm.get('projectId')?.value ?? '';
    const payload: Partial<ProjectTask> = {
      title: this.taskForm.get('title')?.value ?? '',
      description: this.taskForm.get('description')?.value ?? '',
      status: (this.taskForm.get('status')?.value ?? 'Todo') as ProjectTask['status'],
      priority: (this.taskForm.get('priority')?.value ?? 'Medium') as ProjectTask['priority'],
      assigneeId: this.taskForm.get('assigneeId')?.value ?? undefined,
      assigneeName: this.taskForm.get('assigneeName')?.value ?? undefined,
      dueDate: this.toIsoString(this.taskForm.get('dueDate')?.value ?? ''),
    };

    const request$ = this.dialogMode() === 'create'
      ? this.projectService.createTask(orgId, projectId, payload)
      : this.projectService.updateTask(orgId, projectId, this.activeTaskId()!, payload);

    this.isSavingTask.set(true);
    request$
      .pipe(finalize(() => this.isSavingTask.set(false)))
      .subscribe({
        next: () => {
          this.toastService.success(this.dialogMode() === 'create' ? 'Task created successfully' : 'Task updated successfully');
          this.closeTaskDialog();
          this.loadTasks();
        },
        error: (err) => {
          this.toastService.error(err?.error?.message || 'Failed to save task. Please try again.');
        },
      });
  }

  // Fix #6: inline confirm pattern — first click arms the pending state, second click executes
  requestDeleteTask(task: ProjectTask): void {
    this.pendingDeleteTaskId.set(task.id);
  }

  cancelDeleteTask(): void {
    this.pendingDeleteTaskId.set(null);
  }

  confirmDeleteTask(task: ProjectTask): void {
    const orgId = this.orgContext.getOrgId();
    this.pendingDeleteTaskId.set(null);
    this.isDeletingTask.set(task.id);
    this.projectService
      .deleteTask(orgId, task.projectId, task.id)
      .pipe(finalize(() => this.isDeletingTask.set(null)))
      .subscribe({
        next: () => {
          this.toastService.success('Task deleted');
          this.loadTasks();
        },
        error: (err) => {
          this.toastService.error(err?.error?.message || 'Failed to delete task. Please try again.');
        },
      });
  }

  formatDueDate(value?: string): string {
    if (!value) return 'No date';
    return new Intl.DateTimeFormat('en-NG', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(value));
  }

  setTab(view: string): void {
    this.selectedTab.set(view);
    this.router.navigate([], {
      queryParams: { ...this.activatedRoute.snapshot.queryParams, view },
      queryParamsHandling: 'merge',
    });
  }

  togglePriorityFilter(priority: string): void {
    this.selectedPriority.set(this.selectedPriority() === priority ? null : priority);
  }

  clearFilters(): void {
    this.selectedPriority.set(null);
    this.router.navigate([], {
      queryParams: this.selectedTab() === 'my-tasks' ? {} : { view: this.selectedTab() },
    });
  }

  isOverdue(dateStr: string): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(dateStr) < today;
  }

  isDueThisWeek(dateStr: string): boolean {
    const dueDate = new Date(dateStr);
    const today = new Date();
    const endOfWeek = new Date(today);
    endOfWeek.setDate(today.getDate() + 7);
    return dueDate >= today && dueDate <= endOfWeek;
  }

  getTaskStateLabel(task: ProjectTask): string {
    if (task.status === 'Done') return 'Completed';
    if (task.dueDate && this.isOverdue(task.dueDate)) return 'Overdue';
    if (task.status === 'In Progress') return 'In Progress';
    return 'Queued';
  }

  getTaskStateClasses(task: ProjectTask): string {
    if (task.status === 'Done') return 'bg-emerald-50 text-emerald-700';
    if (task.dueDate && this.isOverdue(task.dueDate)) return 'bg-rose-50 text-rose-700';
    if (task.status === 'In Progress') return 'bg-blue-50 text-blue-700';
    return 'bg-slate-100 text-slate-600';
  }

  private toDatetimeLocal(value?: string): string {
    if (!value) return '';
    const date = new Date(value);
    const pad = (part: number) => String(part).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  private toIsoString(value: string): string | undefined {
    if (!value) return undefined;
    return new Date(value).toISOString();
  }
}
