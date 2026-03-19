import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';

export interface WorkspaceConfig {
  id: string;
  title: string;
  badge: string;
  recommended: boolean;
  description: string;
  perfectFor: string[];
  features: string[];
  actionText: string;
  isSelected?: boolean;
}

@Component({
  selector: 'app-workspace-config-modal',
  standalone: true,
  imports: [CommonModule, DialogModule],
  templateUrl: './workspace-config-modal.html',
})
export class WorkspaceConfigModalComponent {
  @Input() visible = false;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() workspaceSelected = new EventEmitter<WorkspaceConfig>();

  workspaces: WorkspaceConfig[] = [
    {
      id: 'time-tracking',
      title: 'Time Tracking',
      badge: 'Professional',
      recommended: false,
      description: 'Simple time tracking for accurate payroll and client billing. Perfect for small teams that value trust and autonomy.',
      perfectFor: [
        'Freelancers & Solo Consultants',
        'Small Teams (2-10 people)',
        'Trust-based Management'
      ],
      features: [
        'Start/Stop Timer',
        'Manual Time Entry',
        'Basic Project Assignment',
        'Weekly/Monthly Reports'
      ],
      actionText: 'Select Time Tracking',
    },
    {
      id: 'project-management',
      title: 'Project Management',
      badge: 'Standard',
      recommended: true,
      description: 'Manage projects and tasks while tracking time and team performance. The perfect balance of trust and accountability.',
      perfectFor: [
        'Growing Agencies (10-30 people)',
        'Project-based Businesses',
        'SMEs and Consultancies'
      ],
      features: [
        'Full Time Tracking',
        'Project & Task Management',
        'Deadlines & Priorities',
        'Performance Insights',
        'Team Collaboration'
      ],
      actionText: 'Selected Package',
      isSelected: true
    },
    {
      id: 'workforce-management',
      title: 'Workforce Management',
      badge: 'Professional',
      recommended: false,
      description: 'Comprehensive team oversight with mandatory attendance tracking, shift management, and workforce coordination.',
      perfectFor: [
        'Retail & Hospitality',
        'Manufacturing & Warehousing',
        'Shift-based Operations'
      ],
      features: [
        'Everything in Project Management',
        'Mandatory Clock In/Out',
        'Attendance Tracking',
        'Leave Management',
        'Shift Scheduling'
      ],
      actionText: 'Select Workforce Management',
    }
  ];

  close() {
    this.visible = false;
    this.visibleChange.emit(this.visible);
  }

  selectWorkspace(workspace: WorkspaceConfig) {
    this.workspaces.forEach(w => w.isSelected = false);
    workspace.isSelected = true;
    
    // Close modal on selection and emit the selected workspace
    this.workspaceSelected.emit(workspace);
    this.visible = false;
    this.visibleChange.emit(this.visible);
  }
}
