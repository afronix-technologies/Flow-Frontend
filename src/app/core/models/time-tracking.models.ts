export interface TimeTrackingMetric {
  id: string;
  label: string;
  value: string;
  icon: string;
  accentClass?: string;
}

export interface TimeTrackingEntry {
  id: string;
  entryDate: string;
  projectName: string;
  taskSummary: string;
  duration: string;
  billingType: 'Billable' | 'Non Billable';
  status: 'idle' | 'running';
}

export interface TimeTrackingSummary {
  breadcrumbs: string[];
  description: string;
  currentDate: string;
  currentDateLabel: string;
  metrics: TimeTrackingMetric[];
  quickActions: TimeTrackingOption[];
  taskViews: TimeTrackingOption[];
  startTaskProjects: TimeTrackingOption[];
  entries: TimeTrackingEntry[];
  ctaTitle: string;
  ctaDescription: string;
  ctaActionLabel: string;
}

export interface LeaveBalance {
  id: string;
  label: string;
  totalDays: number;
  usedDays: number;
  accentClass: string;
}

export interface LeaveRequest {
  id: string;
  leaveType: string;
  dateRange: string;
  durationLabel: string;
  status: 'Approved' | 'Pending' | 'Needs Review' | 'Rejected';
  approver: string;
}

export interface LeaveOverview {
  breadcrumbs: string[];
  description: string;
  balances: LeaveBalance[];
  requests: LeaveRequest[];
  leaveTypes: TimeTrackingOption[];
}

export interface ApprovalItem {
  id: string;
  employeeName: string;
  department: string;
  requestType: 'Timesheet' | 'Leave Request' | 'Overtime';
  submittedAt: string;
  summary: string;
  status: 'Pending' | 'Escalated';
}

export interface ApprovalsOverview {
  breadcrumbs: string[];
  description: string;
  metrics: TimeTrackingMetric[];
  requests: ApprovalItem[];
}

export interface TimeTrackingOption {
  value: string;
  label: string;
  disabled?: boolean;
}
