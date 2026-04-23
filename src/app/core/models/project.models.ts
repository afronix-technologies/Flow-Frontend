/**
 * Represents the health status of a project.
 * Primarily used for business owner visibility.
 */
export type ProjectHealth = 'On Track' | 'At Risk' | 'Critical';

/**
 * Represents the status of a project in the lifecycle.
 */
export type ProjectStatus = 'Active' | 'On Hold' | 'Completed' | 'Archived';

/**
 * Period-based time tracking.
 */
export interface LoggedTime {
  day: string;
  week: string;
  month: string;
}

/**
 * Project core interface for the Wazi platform.
 */
export interface Project {
  id: string;
  organizationId?: string;
  projectCode: string;          // e.g., 'ADMIN-001', 'PROJ-XYZ'
  name: string;
  description?: string;
  clientName?: string;
  startDate?: string;
  endDate?: string;
  status: ProjectStatus;
  health: ProjectHealth;
  isDefault: boolean;           // If true, available to all org members
  teamMemberCount: number;
  completionPercentage: number; // 0 to 100
  timeEstimate?: string;        // e.g. "120 Hours" (legacy)
  timeEstimateAmount?: number;  // e.g. 6
  timeEstimateUnit?: 'Days' | 'Weeks' | 'Months' | 'Years';
  budget?: number;              // Total cost
  budgetCurrency?: string;      // e.g. 'NGN', 'USD'
  category?: string;            // e.g. 'Billable', 'Internal'
  loggedTime?: LoggedTime;      // Submitted time for current user
  lastActivityAt: string;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Task status specifically for the simplified Wazi workflow.
 */
export type TaskStatus = 'Todo' | 'In Progress' | 'Done';

/**
 * Task priority levels.
 */
export type TaskPriority = 'Low' | 'Medium' | 'High';

/**
 * Task model for project management.
 */
export interface ProjectTask {
  id: string;
  projectId: string;
  projectCode?: string;
  projectName?: string;
  title: string;
  description?: string;
  assigneeId?: string;
  assigneeName?: string;
  dueDate?: string;
  status: TaskStatus;
  priority: TaskPriority;
  createdAt: string;
  updatedAt?: string;
}

/**
 * Statistics for the Project Overview dashboard.
 */
export interface ProjectOverviewStats {
  totalProjects: number;
  onTrackCount: number;
  atRiskCount: number;
  criticalCount: number;
  totalTasks: number;
  completedTasks: number;
}
