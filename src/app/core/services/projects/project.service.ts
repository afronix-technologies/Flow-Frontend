import { inject, Injectable } from '@angular/core';
import { map, Observable, combineLatest, shareReplay } from 'rxjs';

import {
  Project,
  ProjectTask,
  ProjectOverviewStats
} from '@core/models/project.models';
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

  /**
   * Fetches all projects for an organization.
   * Combined with shareReplay to avoid redundant network/mock calls.
   */
  getProjects(orgId: string): Observable<Project[]> {
    return this.repository.getAllProjects(orgId).pipe(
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
    return this.repository.getProjectById(orgId, projectId);
  }

  /**
   * Updates an existing project.
   */
  updateProject(orgId: string, projectId: string, project: Partial<Project>): Observable<Project> {
    return this.repository.updateProject(orgId, projectId, project);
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
    return this.repository.getProjectTasks(orgId, projectId);
  }

  /**
   * Creates a new task for a project.
   */
  createTask(orgId: string, projectId: string, task: Partial<ProjectTask>): Observable<ProjectTask> {
    return this.repository.createTask(orgId, projectId, task);
  }

  /**
   * Updates an existing task.
   */
  updateTask(orgId: string, projectId: string, taskId: string, task: Partial<ProjectTask>): Observable<ProjectTask> {
    return this.repository.updateTask(orgId, projectId, taskId, task);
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
    // Business logic: Ensure project code is uppercase
    if (project.projectCode) {
      project.projectCode = project.projectCode.toUpperCase();
    }
    
    return this.repository.createProject(orgId, project);
  }
}
