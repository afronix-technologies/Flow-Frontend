import { inject, Injectable, InjectionToken } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, delay, of } from 'rxjs';

import {
  Project,
  ProjectTask,
  ProjectOverviewStats
} from '@core/models/project.models';
import {
  ALL_PROJECT_MOCKS,
  PROJECT_TASKS_MOCK,
  PROJECT_STATS_MOCK
} from '@core/data/project-mock-data';
import { environment } from '../../../../environments/environment';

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
    return of(structuredClone(PROJECT_TASKS_MOCK)).pipe(delay(400));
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
    return of(structuredClone(PROJECT_STATS_MOCK)).pipe(delay(300));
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

  getAllProjects(orgId: string): Observable<Project[]> {
    return this.http.get<Project[]>(this.baseUrl(orgId));
  }

  getProjectById(orgId: string, projectId: string): Observable<Project> {
    return this.http.get<Project>(`${this.baseUrl(orgId)}/${projectId}`);
  }

  createProject(orgId: string, project: Partial<Project>): Observable<Project> {
    return this.http.post<Project>(this.baseUrl(orgId), project);
  }

  updateProject(orgId: string, projectId: string, project: Partial<Project>): Observable<Project> {
    return this.http.patch<Project>(`${this.baseUrl(orgId)}/${projectId}`, project);
  }

  deleteProject(orgId: string, projectId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl(orgId)}/${projectId}`);
  }

  getProjectTasks(orgId: string, projectId: string): Observable<ProjectTask[]> {
    return this.http.get<ProjectTask[]>(`${this.baseUrl(orgId)}/${projectId}/tasks`);
  }

  createTask(orgId: string, projectId: string, task: Partial<ProjectTask>): Observable<ProjectTask> {
    return this.http.post<ProjectTask>(`${this.baseUrl(orgId)}/${projectId}/tasks`, task);
  }

  updateTask(orgId: string, projectId: string, taskId: string, task: Partial<ProjectTask>): Observable<ProjectTask> {
    return this.http.patch<ProjectTask>(`${this.baseUrl(orgId)}/${projectId}/tasks/${taskId}`, task);
  }

  deleteTask(orgId: string, projectId: string, taskId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl(orgId)}/${projectId}/tasks/${taskId}`);
  }

  getOverviewStats(orgId: string): Observable<ProjectOverviewStats> {
    return this.http.get<ProjectOverviewStats>(`${this.baseUrl(orgId)}/stats`);
  }
}

/**
 * Injection Token for ProjectRepository.
 * Currently defaults to MockProjectRepository for development.
 */
export const PROJECT_REPOSITORY = new InjectionToken<ProjectRepository>(
  'PROJECT_REPOSITORY',
  {
    providedIn: 'root',
    factory: () => inject(MockProjectRepository),
  },
);
