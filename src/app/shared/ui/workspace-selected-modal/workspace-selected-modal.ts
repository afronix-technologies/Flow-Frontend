import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { animate, style, transition, trigger } from '@angular/animations';
import { WorkspaceConfig } from '../../../features/dashboard/settings/general-settings-page/components/workspace-config-modal/workspace-config-modal';
import { AuthService } from '@core/services/auth.service';
import { WorkspaceService } from '@core/services/settings/workspace.service';

export type ModalState = 'confirmed' | 'setting_up' | 'ready' | 'error';
export type SetupStepStatus = 'pending' | 'loading' | 'completed';

export interface SetupStep {
  label: string;
  status: SetupStepStatus;
}

@Component({
  selector: 'app-workspace-selected-modal',
  standalone: true,
  imports: [CommonModule, DialogModule],
  templateUrl: './workspace-selected-modal.html',
  animations: [
    trigger('contentAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.95) translateY(10px)' }),
        animate('400ms cubic-bezier(0.16, 1, 0.3, 1)', style({ opacity: 1, transform: 'scale(1) translateY(0)' }))
      ])
    ])
  ]
})
export class WorkspaceSelectedModalComponent {
  @Input() visible = false;
  @Input() workspace: WorkspaceConfig | null | undefined = null;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() changeConfiguration = new EventEmitter<void>();
  @Output() viewDetails = new EventEmitter<void>();

  private readonly authService = inject(AuthService);
  private readonly workspaceService = inject(WorkspaceService);

  modalState: ModalState = 'confirmed';

  setupSteps: SetupStep[] = [
    { label: 'Creating Workspace', status: 'pending' },
    { label: 'Configuring Features', status: 'pending' },
    { label: 'Setting up dashboard', status: 'pending' },
    { label: 'Informing team members of new update', status: 'pending' },
  ];

  close() {
    this.visible = false;
    this.visibleChange.emit(this.visible);
    setTimeout(() => {
      this.modalState = 'confirmed';
      this.setupSteps.forEach(s => s.status = 'pending');
    }, 400);
  }

  onChangeConfiguration() {
    this.close();
    this.changeConfiguration.emit();
  }

  onViewDetails() {
    this.viewDetails.emit();
    this.startSetupFlow();
  }

  startSetupFlow() {
    const org = this.authService.getCurrentOrganization();
    if (!org || !this.workspace) return;

    this.modalState = 'setting_up';
    this.setupSteps.forEach(s => s.status = 'pending');
    this.setupSteps[0].status = 'loading';

    this.workspaceService.setOrgWorkspace(org.id, this.workspace.id).subscribe({
      next: () => this.runStepAnimation(),
      error: () => {
        this.modalState = 'error';
        this.setupSteps[0].status = 'pending';
      },
    });
  }

  private runStepAnimation() {
    let currentStepIndex = 0;

    const interval = setInterval(() => {
      this.setupSteps[currentStepIndex].status = 'completed';
      currentStepIndex++;

      if (currentStepIndex < this.setupSteps.length) {
        this.setupSteps[currentStepIndex].status = 'loading';
      } else {
        clearInterval(interval);
        setTimeout(() => {
          this.modalState = 'ready';
        }, 600);
      }
    }, 1200);
  }

  goToDashboard() {
    this.close();
  }
}
