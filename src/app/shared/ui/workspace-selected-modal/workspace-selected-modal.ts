import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { animate, style, transition, trigger } from '@angular/animations';
import { WorkspaceConfig } from '../../../features/dashboard/settings/general-settings-page/components/workspace-config-modal/workspace-config-modal';

export type ModalState = 'confirmed' | 'setting_up' | 'ready';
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
  
  // Emit when user clicks "Change configuration"
  @Output() changeConfiguration = new EventEmitter<void>();

  // Emit when user clicks "View Details" or "Continue"
  @Output() viewDetails = new EventEmitter<void>();

  modalState: ModalState = 'confirmed';
  
  setupSteps: SetupStep[] = [
    { label: 'Creating Workspace', status: 'pending' },
    { label: 'Configuring Features', status: 'pending' },
    { label: 'Setting up dashboard', status: 'pending' },
    { label: 'Informing teams members of new update', status: 'pending' },
  ];

  close() {
    this.visible = false;
    this.visibleChange.emit(this.visible);
    
    // Reset state after transition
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
    // Instead of closing immediately, start the setup flow
    this.startSetupFlow();
    this.viewDetails.emit();
  }

  startSetupFlow() {
    this.modalState = 'setting_up';
    this.setupSteps.forEach(s => s.status = 'pending');
    
    let currentStepIndex = 0;
    this.setupSteps[currentStepIndex].status = 'loading';

    const interval = setInterval(() => {
      // Complete current step
      this.setupSteps[currentStepIndex].status = 'completed';
      currentStepIndex++;
      
      if (currentStepIndex < this.setupSteps.length) {
        // Start next step
        this.setupSteps[currentStepIndex].status = 'loading';
      } else {
        // All steps done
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
