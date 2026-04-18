import {
  Project,
  ProjectTask,
  ProjectOverviewStats
} from '@core/models/project.models';

/**
 * Industry-standard default projects for internal time tracking.
 */
export const DEFAULT_PROJECTS: Project[] = [
  {
    id: 'def-admin',
    projectCode: 'ADMIN-001',
    name: 'General Administration',
    description: 'Internal meetings, emails, office management, and general coordination.',
    status: 'Active',
    health: 'On Track',
    isDefault: true,
    category: 'Internal',
    loggedTime: { day: '1h 20m', week: '6h 45m', month: '24h 10m' },
    teamMemberCount: 45,
    completionPercentage: 100,
    lastActivityAt: new Date().toISOString()
  },
  {
    id: 'def-train',
    projectCode: 'TRAIN-002',
    name: 'Training & Development',
    description: 'Upskilling, internal workshops, and professional certifications.',
    status: 'Active',
    health: 'On Track',
    isDefault: true,
    category: 'Internal',
    loggedTime: { day: '0h', week: '2h 15m', month: '8h 00m' },
    teamMemberCount: 45,
    completionPercentage: 100,
    lastActivityAt: new Date().toISOString()
  },
  {
    id: 'def-sales',
    projectCode: 'SALES-003',
    name: 'Business Development',
    description: 'Pitching, proposals, and client relationship management.',
    status: 'Active',
    health: 'On Track',
    isDefault: true,
    category: 'Internal',
    loggedTime: { day: '2h 30m', week: '12h 00m', month: '45h 30m' },
    teamMemberCount: 12,
    completionPercentage: 85,
    lastActivityAt: new Date().toISOString()
  },
  {
    id: 'def-support',
    projectCode: 'SUPPORT-004',
    name: 'Internal Operations',
    description: 'IT support, infrastructure maintenance, and internal tool updates.',
    status: 'Active',
    health: 'On Track',
    isDefault: true,
    category: 'Internal',
    loggedTime: { day: '0h 45m', week: '4h 30m', month: '18h 15m' },
    teamMemberCount: 5,
    completionPercentage: 90,
    lastActivityAt: new Date().toISOString()
  }
];

/**
 * Sample client projects.
 */
export const CLIENT_PROJECTS: Project[] = [
  {
    id: 'proj-101',
    projectCode: 'MON-2025-01',
    name: 'MoniePoint Onboarding Portal',
    clientName: 'MoniePoint',
    description: 'Redesigning the merchant onboarding flow for efficiency.',
    status: 'Active',
    health: 'At Risk',
    isDefault: false,
    category: 'Billable',
    loggedTime: { day: '5h 15m', week: '28h 45m', month: '112h 30m' },
    teamMemberCount: 8,
    completionPercentage: 45,
    timeEstimateAmount: 450,
    timeEstimateUnit: 'Weeks',
    budget: 1500000,
    budgetCurrency: 'NGN',
    lastActivityAt: new Date().toISOString()
  },
  {
    id: 'proj-102',
    projectCode: 'GTB-2025-05',
    name: 'Payments Reconciliation System',
    clientName: 'GTBank',
    description: 'Automated settlement and reconciliation engine.',
    status: 'Active',
    health: 'Critical',
    isDefault: false,
    category: 'Billable',
    loggedTime: { day: '8h 00m', week: '42h 10m', month: '168h 45m' },
    teamMemberCount: 12,
    completionPercentage: 62,
    lastActivityAt: '2025-10-20T14:30:00Z'
  },
  {
    id: 'proj-103',
    projectCode: 'FLU-2025-09',
    name: 'Unified Checkout Experience',
    clientName: 'Flutterwave',
    description: 'Optimizing checkout flows across multiple African markets.',
    status: 'Active',
    health: 'On Track',
    isDefault: false,
    category: 'Billable',
    loggedTime: { day: '3h 45m', week: '18h 30m', month: '72h 15m' },
    teamMemberCount: 15,
    completionPercentage: 28,
    lastActivityAt: new Date().toISOString()
  }
];

export const ALL_PROJECT_MOCKS: Project[] = [...DEFAULT_PROJECTS, ...CLIENT_PROJECTS];

/**
 * Sample tasks for the project management board.
 */
export const PROJECT_TASKS_MOCK: ProjectTask[] = [
  {
    id: 'task-1',
    projectId: 'proj-101',
    projectCode: 'MON-2025-01',
    projectName: 'MoniePoint Onboarding Portal',
    title: 'Design high-fidelity KYC screens',
    assigneeId: 'user-1',
    assigneeName: 'John Doe',
    dueDate: '2025-11-05',
    status: 'In Progress',
    priority: 'High',
    createdAt: '2025-10-25T10:00:00Z'
  },
  {
    id: 'task-2',
    projectId: 'proj-101',
    projectCode: 'MON-2025-01',
    projectName: 'MoniePoint Onboarding Portal',
    title: 'API integration for document verification',
    assigneeId: 'user-2',
    assigneeName: 'Jane Smith',
    dueDate: '2025-11-12',
    status: 'Todo',
    priority: 'Medium',
    createdAt: '2025-10-26T09:00:00Z'
  },
  {
    id: 'task-3',
    projectId: 'proj-103',
    projectCode: 'FLU-2025-09',
    projectName: 'Unified Checkout Experience',
    title: 'Review mobile money settlement logic',
    assigneeId: 'user-1',
    assigneeName: 'John Doe',
    dueDate: '2025-10-31',
    status: 'Done',
    priority: 'High',
    createdAt: '2025-10-20T11:00:00Z'
  }
];

export const PROJECT_STATS_MOCK: ProjectOverviewStats = {
  totalProjects: ALL_PROJECT_MOCKS.length,
  onTrackCount: 5,
  atRiskCount: 1,
  criticalCount: 1,
  totalTasks: 42,
  completedTasks: 28
};
