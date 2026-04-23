import { inject, Injectable, InjectionToken } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable, delay, of } from 'rxjs';

import {
  Project,
  ProjectTask,
  ProjectOverviewStats,
} from '@core/models/project.models';
import {
  ALL_PROJECT_MOCKS,
  PROJECT_TASKS_MOCK,
} from '@core/data/project-mock-data';
import { environment } from '../../../../environments/environment';

interface ApiProjectStatsResponse {
  total: number;
  byHealth: {
    onTrack: number;
    atRisk: number;
    critical: number;
  };
}

interface ApiProjectTaskResponse {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: ProjectTask['status'];
  priority: ProjectTask['priority'];
  assigneeId?: string;
  assigneeName?: string;
  dueDate?: string;
  createdAt: string;
  updatedAt?: string;
}

/**
 * Abstract repository for Project Management data.
 * Adheres to the 'Plug-and-play' requirement for backend transition.
 */
export abstract class ProjectRepository {
  abstract getAllProjects(orgId: string): Observable<Project[]>;
  abstract getProjectById(orgId: string, projectId: string): Observable<Project>;
  abstract createProject(orgId: string, project: Partial<Project>): Observable<Project>;
  abstract updateProject(orgId: string, projectId: string, project: Partial<Project>): Observable<Project>;
  abstract deleteProject(orgId: string, projectId: string): Observable<void>;

  abstract getProjectTasks(orgId: string, projectId: string): Observable<ProjectTask[]>;
  abstract createTask(orgId: string, projectId: string, task: Partial<ProjectTask>): Observable<ProjectTask>;
  abstract updateTask(orgId: string, projectId: string, taskId: string, task: Partial<ProjectTask>): Observable<ProjectTask>;
  abstract deleteTask(orgId: string, projectId: string, taskId: string): Observable<void>;
  
  abstract getOverviewStats(orgId: string): Observable<ProjectOverviewStats>;
}

/**
 * Mock implementation for development.
 * Provides dummy data for immediate frontend feedback.
 */
@Injectable({ providedIn: 'root' })
export class MockProjectRepository implements ProjectRepository {
  getAllProjects(_orgId: string): Observable<Project[]> {
    return of(structuredClone(ALL_PROJECT_MOCKS)).pipe(delay(500));
  }

  getProjectById(_orgId: string, projectId: string): Observable<Project> {
    const project = ALL_PROJECT_MOCKS.find(p => p.id === projectId) || ALL_PROJECT_MOCKS[0];
    return of(structuredClone(project)).pipe(delay(300));
  }

  createProject(_orgId: string, project: Partial<Project>): Observable<Project> {
    const newProject: Project = {
      id: `proj-${Math.random().toString(36).substr(2, 9)}`,
      projectCode: project.projectCode || 'NEW-000',
      name: project.name || 'New Project',
      status: 'Active',
      health: 'On Track',
      isDefault: project.isDefault || false,
      teamMemberCount: 0,
      completionPercentage: 0,
      lastActivityAt: new Date().toISOString(),
      ...project
    } as Project;
    return of(newProject).pipe(delay(800));
  }

  updateProject(_orgId: string, _projectId: string, project: Partial<Project>): Observable<Project> {
    return of({ ...ALL_PROJECT_MOCKS[0], ...project } as Project).pipe(delay(400));
  }

  deleteProject(_orgId: string, _projectId: string): Observable<void> {
    return of(undefined).pipe(delay(300));
  }

  getProjectTasks(_orgId: string, _projectId: string): Observable<ProjectTask[]> {
    const tasks =
      _projectId === 'all'
        ? PROJECT_TASKS_MOCK
        : PROJECT_TASKS_MOCK.filter((task) => task.projectId === _projectId);

    return of(structuredClone(tasks)).pipe(delay(400));
  }

  createTask(_orgId: string, projectId: string, task: Partial<ProjectTask>): Observable<ProjectTask> {
    const newTask: ProjectTask = {
      id: `task-${Math.random().toString(36).substr(2, 9)}`,
      projectId,
      title: task.title || 'New Task',
      status: 'Todo',
      priority: 'Medium',
      assigneeId: 'user-1',
      assigneeName: 'John Doe',
      createdAt: new Date().toISOString(),
      ...task
    } as ProjectTask;
    return of(newTask).pipe(delay(500));
  }

  updateTask(_orgId: string, _projectId: string, _taskId: string, task: Partial<ProjectTask>): Observable<ProjectTask> {
    return of({ ...PROJECT_TASKS_MOCK[0], ...task } as ProjectTask).pipe(delay(300));
  }

  deleteTask(_orgId: string, _projectId: string, _taskId: string): Observable<void> {
    return of(undefined).pipe(delay(300));
  }

  getOverviewStats(_orgId: string): Observable<ProjectOverviewStats> {
    const stats: ProjectOverviewStats = {
      totalProjects: ALL_PROJECT_MOCKS.length,
      onTrackCount: ALL_PROJECT_MOCKS.filter((project) => project.health === 'On Track').length,
      atRiskCount: ALL_PROJECT_MOCKS.filter((project) => project.health === 'At Risk').length,
      criticalCount: ALL_PROJECT_MOCKS.filter((project) => project.health === 'Critical').length,
      totalTasks: PROJECT_TASKS_MOCK.length,
      completedTasks: PROJECT_TASKS_MOCK.filter((task) => task.status === 'Done').length,
    };

    return of(stats).pipe(delay(300));
  }
}

/**
 * API implementation for production.
 * Ready for backend integration.
 */
@Injectable({ providedIn: 'root' })
export class ApiProjectRepository implements ProjectRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = (orgId: string) => `${environment.apiUrl}/organizations/${orgId}/projects`;

  private normalizeProject(project: Partial<Project>): Project {
    return {
      id: project.id ?? '',
      organizationId: project.organizationId,
      projectCode: project.projectCode ?? 'N/A',
      name: project.name ?? 'Untitled Project',
      description: project.description,
      clientName: project.clientName,
      startDate: project.startDate,
      endDate: project.endDate,
      status: project.status ?? 'Active',
      health: project.health ?? 'On Track',
      isDefault: project.isDefault ?? false,
      teamMemberCount: project.teamMemberCount ?? 0,
      completionPercentage: project.completionPercentage ?? 0,
      timeEstimate: project.timeEstimate,
      timeEstimateAmount: project.timeEstimateAmount,
      timeEstimateUnit: project.timeEstimateUnit,
      budget: project.budget,
      budgetCurrency: project.budgetCurrency,
      category: project.category ?? 'Internal',
      loggedTime: project.loggedTime,
      lastActivityAt: project.lastActivityAt ?? project.updatedAt ?? project.createdAt ?? new Date().toISOString(),
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    };
  }

  private normalizeTask(task: ApiProjectTaskResponse): ProjectTask {
    return {
      id: task.id,
      projectId: task.projectId,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      assigneeId: task.assigneeId,
      assigneeName: task.assigneeName,
      dueDate: task.dueDate,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    };
  }

  getAllProjects(orgId: string): Observable<Project[]> {
    return this.http
      .get<Project[]>(this.baseUrl(orgId))
      .pipe(map((projects) => projects.map((project) => this.normalizeProject(project))));
  }

  getProjectById(orgId: string, projectId: string): Observable<Project> {
    return this.http
      .get<Project>(`${this.baseUrl(orgId)}/${projectId}`)
      .pipe(map((project) => this.normalizeProject(project)));
  }

  createProject(orgId: string, project: Partial<Project>): Observable<Project> {
    return this.http
      .post<Project>(this.baseUrl(orgId), project)
      .pipe(map((createdProject) => this.normalizeProject(createdProject)));
  }

  updateProject(orgId: string, projectId: string, project: Partial<Project>): Observable<Project> {
    return this.http
      .patch<Project>(`${this.baseUrl(orgId)}/${projectId}`, project)
      .pipe(map((updatedProject) => this.normalizeProject(updatedProject)));
  }

  deleteProject(orgId: string, projectId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl(orgId)}/${projectId}`);
  }

  getProjectTasks(orgId: string, projectId: string): Observable<ProjectTask[]> {
    return this.http
      .get<ApiProjectTaskResponse[]>(`${this.baseUrl(orgId)}/${projectId}/tasks`)
      .pipe(map((tasks) => tasks.map((task) => this.normalizeTask(task))));
  }

  createTask(orgId: string, projectId: string, task: Partial<ProjectTask>): Observable<ProjectTask> {
    return this.http
      .post<ApiProjectTaskResponse>(`${this.baseUrl(orgId)}/${projectId}/tasks`, task)
      .pipe(map((createdTask) => this.normalizeTask(createdTask)));
  }

  updateTask(orgId: string, projectId: string, taskId: string, task: Partial<ProjectTask>): Observable<ProjectTask> {
    return this.http
      .patch<ApiProjectTaskResponse>(`${this.baseUrl(orgId)}/${projectId}/tasks/${taskId}`, task)
      .pipe(map((updatedTask) => this.normalizeTask(updatedTask)));
  }

  deleteTask(orgId: string, projectId: string, taskId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl(orgId)}/${projectId}/tasks/${taskId}`);
  }

  getOverviewStats(orgId: string): Observable<ProjectOverviewStats> {
    return this.http
      .get<ApiProjectStatsResponse>(`${this.baseUrl(orgId)}/stats`)
      .pipe(
        map((stats) => ({
          totalProjects: stats.total,
          onTrackCount: stats.byHealth.onTrack,
          atRiskCount: stats.byHealth.atRisk,
          criticalCount: stats.byHealth.critical,
          totalTasks: 0,
          completedTasks: 0,
        })),
      );
  }
}

/**
 * Injection Token for ProjectRepository.
 * Defaults to the API repository now that backend integration is available.
 */
export const PROJECT_REPOSITORY = new InjectionToken<ProjectRepository>(
  'PROJECT_REPOSITORY',
  {
    providedIn: 'root',
    factory: () => inject(ApiProjectRepository),
  },
);
