import { Component, ChangeDetectionStrategy, signal } from '@angular/core';

import { PageHeader } from '@shared/ui/page-header/page-header';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { GeneralConfigSection } from './sections/general-config-section/general-config-section';
import { ContactInfoSection } from './sections/contact-info-section/contact-info-section';
import { RegionalSettingsSection } from './sections/regional-settings-section/regional-settings-section';
import { WorkspaceConfigModalComponent, WorkspaceConfig } from './components/workspace-config-modal/workspace-config-modal';
import { WorkspaceSelectedModalComponent } from '@shared/ui/workspace-selected-modal/workspace-selected-modal';

@Component({
  selector: 'app-general-settings-page',
  standalone: true,
  imports: [
    PageHeader,
    UiButton,
    GeneralConfigSection,
    ContactInfoSection,
    RegionalSettingsSection,
    WorkspaceConfigModalComponent,
    WorkspaceSelectedModalComponent
  ],
  templateUrl: './general-settings-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GeneralSettingsPage {
  isConfigModalOpen = signal(false);
  isConfigSelectedModalOpen = signal(false);
  selectedWorkspace = signal<WorkspaceConfig | null>(null);

  openConfigModal() {
    this.isConfigModalOpen.set(true);
  }

  onWorkspaceSelected(workspace: WorkspaceConfig) {
    this.selectedWorkspace.set(workspace);
    this.isConfigSelectedModalOpen.set(true);
  }
}
