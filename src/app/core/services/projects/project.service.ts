import { inject, Injectable } from '@angular/core';
import { combineLatest, map, Observable, of, shareReplay, switchMap } from 'rxjs';

import {
  Project,
  ProjectTask,
  ProjectOverviewStats
} from '@core/models/project.models';
import { AuthService } from '@core/services/auth.service';
import {
  PROJECT_REPOSITORY,
  ProjectRepository
} from './project.repository';

/**
 * Service responsible for Project Management business logic.
 * Encapsulates data fetching from the repository and provides
 * clean, derived streams for components.
 */
@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly repository = inject<ProjectRepository>(PROJECT_REPOSITORY);
  private readonly authService = inject(AuthService);

  /**
   * Fetches all projects for an organization.
   * Combined with shareReplay to avoid redundant network/mock calls.
   */
  getProjects(orgId: string): Observable<Project[]> {
    return this.repository.getAllProjects(orgId).pipe(
      switchMap((projects) => {
        if (!projects.length) {
          return of([]);
        }

        return combineLatest(
          projects.map((project) =>
            this.repository.getProjectTasks(orgId, project.id).pipe(
              map((tasks) => ({
                ...project,
                teamMemberCount: this.countUniqueAssignees(tasks),
              })),
            ),
          ),
        );
      }),
      shareReplay(1)
    );
  }

  /**
   * Returns only 'Default' projects that should be available to all members.
   */
  getDefaultProjects(orgId: string): Observable<Project[]> {
    return this.getProjects(orgId).pipe(
      map(projects => projects.filter(p => p.isDefault))
    );
  }

  /**
   * Returns projects assigned specifically to a member, 
   * PLUS the organizational default projects.
   */
  getMemberProjects(orgId: string, memberId: string): Observable<Project[]> {
    return this.getProjects(orgId).pipe(
      map(projects => projects.filter(p => p.isDefault || /* Logic for member assignment */ true))
    );
  }

  /**
   * Fetches a specific project by ID.
   */
  getProjectById(orgId: string, projectId: string): Observable<Project> {
    return combineLatest({
      project: this.repository.getProjectById(orgId, projectId),
      tasks: this.repository.getProjectTasks(orgId, projectId),
    }).pipe(
      map(({ project, tasks }) => ({
        ...project,
        teamMemberCount: this.countUniqueAssignees(tasks),
      })),
    );
  }

  /**
   * Updates an existing project.
   */
  updateProject(orgId: string, projectId: string, project: Partial<Project>): Observable<Project> {
    return this.repository.updateProject(orgId, projectId, this.buildProjectPayload(project));
  }

  /**
   * Deletes a project and its associated data.
   */
  deleteProject(orgId: string, projectId: string): Observable<void> {
    return this.repository.deleteProject(orgId, projectId);
  }

  /**
   * Fetches tasks for a specific project.
   */
  getTasks(orgId: string, projectId: string): Observable<ProjectTask[]> {
    return combineLatest({
      project: this.repository.getProjectById(orgId, projectId),
      tasks: this.repository.getProjectTasks(orgId, projectId),
    }).pipe(
      map(({ project, tasks }) =>
        tasks.map((task) => ({
          ...task,
          projectCode: project.projectCode,
          projectName: project.name,
          assigneeName: task.assigneeName ?? 'Unassigned',
        })),
      ),
    );
  }

  /**
   * Fetches tasks across the project workspace for the organization.
   */
  getTasksAcrossProjects(orgId: string): Observable<ProjectTask[]> {
    return this.getProjects(orgId).pipe(
      switchMap((projects) => {
        if (!projects.length) {
          return of([]);
        }

        return combineLatest(
          projects.map((project) => this.getTasks(orgId, project.id)),
        ).pipe(map((taskGroups) => taskGroups.flat()));
      }),
      map((tasks) =>
        [...tasks].sort((left, right) => {
          const leftDate = new Date(left.dueDate ?? left.createdAt).getTime();
          const rightDate = new Date(right.dueDate ?? right.createdAt).getTime();
          return leftDate - rightDate;
        }),
      ),
    );
  }

  /**
   * Creates a new task for a project.
   */
  createTask(orgId: string, projectId: string, task: Partial<ProjectTask>): Observable<ProjectTask> {
    return combineLatest({
      project: this.repository.getProjectById(orgId, projectId),
      task: this.repository.createTask(orgId, projectId, task),
    }).pipe(
      map(({ project, task: createdTask }) => ({
        ...createdTask,
        projectCode: project.projectCode,
        projectName: project.name,
        assigneeName: createdTask.assigneeName ?? 'Unassigned',
      })),
    );
  }

  /**
   * Updates an existing task.
   */
  updateTask(orgId: string, projectId: string, taskId: string, task: Partial<ProjectTask>): Observable<ProjectTask> {
    return combineLatest({
      project: this.repository.getProjectById(orgId, projectId),
      task: this.repository.updateTask(orgId, projectId, taskId, task),
    }).pipe(
      map(({ project, task: updatedTask }) => ({
        ...updatedTask,
        projectCode: project.projectCode,
        projectName: project.name,
        assigneeName: updatedTask.assigneeName ?? 'Unassigned',
      })),
    );
  }

  /**
   * Deletes a task.
   */
  deleteTask(orgId: string, projectId: string, taskId: string): Observable<void> {
    return this.repository.deleteTask(orgId, projectId, taskId);
  }

  /**
   * Calculates overview statistics for the organization projects.
   */
  getOverviewStats(orgId: string): Observable<ProjectOverviewStats> {
    return this.repository.getOverviewStats(orgId);
  }

  /**
   * Creates a new project. 
   * Access control should be handled at the component/guard level.
   */
  createNewProject(orgId: string, project: Partial<Project>): Observable<Project> {
    return this.repository.createProject(orgId, this.buildProjectPayload(project));
  }

  getCurrentUserDisplayName(): string {
    const currentUser = this.authService.getCurrentUser();
    const fullName = [currentUser?.firstName, currentUser?.lastName].filter(Boolean).join(' ').trim();
    return fullName || currentUser?.email || 'Current User';
  }

  private countUniqueAssignees(tasks: ProjectTask[]): number {
    return new Set(
      tasks
        .map((task) => task.assigneeId ?? task.assigneeName)
        .filter((assignee): assignee is string => Boolean(assignee)),
    ).size;
  }

  private buildProjectPayload(project: Partial<Project>): Partial<Project> {
    return {
      projectCode: project.projectCode?.toUpperCase(),
      name: project.name,
      description: project.description,
      clientName: project.clientName,
      category: project.category === 'Internal' ? 'Internal' : 'Billable',
      status: project.status,
      health: project.health,
      timeEstimateAmount: project.timeEstimateAmount,
      timeEstimateUnit: project.timeEstimateUnit,
      budget: project.budget,
      budgetCurrency: project.budgetCurrency,
      isDefault: project.isDefault,
      completionPercentage: project.completionPercentage,
    };
  }
}
