import { Component, EventEmitter, Input, OnChanges, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DialogModule } from 'primeng/dialog';
import { AuthService } from '@core/services/auth.service';
import { WorkspaceService } from '@core/services/settings/workspace.service';
import { BillingService } from '@core/services/settings/billing.service';
import { PlanName } from '@core/models/billing.models';

export interface WorkspaceConfig {
  id: string;
  title: string;
  badge: string;
  recommended: boolean;
  description: string;
  perfectFor: string[];
  features: string[];
  actionText: string;
  minimumPlan: 'Free' | 'Starter' | 'Professional' | 'Enterprise';
  isSelected?: boolean;
}

export const WORKSPACE_META: WorkspaceConfig[] = [
  {
    id: 'time-tracking',
    title: 'Time Tracking',
    badge: 'Free',
    recommended: false,
    minimumPlan: 'Free',
    description: 'Simple time tracking for accurate payroll and client billing. Perfect for small teams that value trust and autonomy.',
    perfectFor: ['Freelancers & Solo Consultants', 'Small Teams (2-10 people)', 'Trust-based Management'],
    features: ['Start/Stop Timer', 'Manual Time Entry', 'Basic Project Assignment', 'Weekly/Monthly Reports'],
    actionText: 'Select Time Tracking',
  },
  {
    id: 'project-management',
    title: 'Project Management',
    badge: 'Starter',
    recommended: true,
    minimumPlan: 'Starter',
    description: 'Manage projects and tasks while tracking time and team performance. The perfect balance of trust and accountability.',
    perfectFor: ['Growing Agencies (10-30 people)', 'Project-based Businesses', 'SMEs and Consultancies'],
    features: ['Full Time Tracking', 'Project & Task Management', 'Deadlines & Priorities', 'Performance Insights', 'Team Collaboration'],
    actionText: 'Select Project Management',
  },
  {
    id: 'workforce',
    title: 'Workforce Management',
    badge: 'Professional',
    recommended: false,
    minimumPlan: 'Professional',
    description: 'Comprehensive team oversight with mandatory attendance tracking, shift management, and workforce coordination.',
    perfectFor: ['Retail & Hospitality', 'Manufacturing & Warehousing', 'Shift-based Operations'],
    features: ['Everything in Project Management', 'Mandatory Clock In/Out', 'Attendance Tracking', 'Leave Management', 'Shift Scheduling'],
    actionText: 'Select Workforce Management',
  },
];

const PLAN_RANK: Record<PlanName, number> = { Free: 0, Starter: 1, Professional: 2, Enterprise: 3 };

@Component({
  selector: 'app-workspace-config-modal',
  standalone: true,
  imports: [CommonModule, RouterModule, DialogModule],
  templateUrl: './workspace-config-modal.html',
})
export class WorkspaceConfigModalComponent implements OnChanges {
  @Input() visible = false;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() workspaceSelected = new EventEmitter<WorkspaceConfig>();

  private readonly authService    = inject(AuthService);
  private readonly workspaceService = inject(WorkspaceService);
  private readonly billingService = inject(BillingService);

  workspaces: WorkspaceConfig[] = WORKSPACE_META.map(w => ({ ...w }));
  currentPlan: PlanName = 'Free';

  ngOnChanges(): void {
    if (this.visible) {
      this.loadCurrentWorkspace();
      this.loadCurrentPlan();
    }
  }

  isLocked(workspace: WorkspaceConfig): boolean {
    return PLAN_RANK[workspace.minimumPlan] > PLAN_RANK[this.currentPlan];
  }

  requiredPlan(workspace: WorkspaceConfig): string {
    return workspace.minimumPlan;
  }

  private loadCurrentWorkspace(): void {
    const org = this.authService.getCurrentOrganization();
    if (!org) return;
    this.workspaceService.getOrgWorkspace(org.id).subscribe({
      next: (orgWorkspace) => {
        this.workspaces.forEach(w => {
          w.isSelected = w.id === orgWorkspace.packageKey;
          w.actionText = w.isSelected ? 'Selected Package' : `Select ${w.title}`;
        });
      },
    });
  }

  private loadCurrentPlan(): void {
    const org = this.authService.getCurrentOrganization();
    if (!org) return;
    this.billingService.getSubscription(org.id).subscribe({
      next: sub => { this.currentPlan = sub.planName; },
    });
  }

  close() {
    this.visible = false;
    this.visibleChange.emit(this.visible);
  }

  selectWorkspace(workspace: WorkspaceConfig) {
    if (this.isLocked(workspace)) return;
    this.workspaces.forEach(w => {
      w.isSelected = false;
      w.actionText = `Select ${w.title}`;
    });
    workspace.isSelected = true;
    workspace.actionText = 'Selected Package';
    this.workspaceSelected.emit(workspace);
    this.visible = false;
    this.visibleChange.emit(this.visible);
  }
}
