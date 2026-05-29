import { Component, ChangeDetectionStrategy, OnInit, inject, signal } from '@angular/core';

import { AuthService } from '@core/services/auth.service';
import { WorkspaceService } from '@core/services/settings/workspace.service';
import { OrgWorkspace } from '@core/models/organization-settings.models';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { GeneralConfigSection } from './sections/general-config-section/general-config-section';
import { ContactInfoSection } from './sections/contact-info-section/contact-info-section';
import { RegionalSettingsSection } from './sections/regional-settings-section/regional-settings-section';
import { WorkspaceConfigModalComponent, WorkspaceConfig, WORKSPACE_META } from './components/workspace-config-modal/workspace-config-modal';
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
    WorkspaceSelectedModalComponent,
  ],
  templateUrl: './general-settings-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GeneralSettingsPage implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly workspaceService = inject(WorkspaceService);

  isConfigModalOpen = signal(false);
  isConfigSelectedModalOpen = signal(false);
  selectedWorkspace = signal<WorkspaceConfig | null>(null);
  currentWorkspace = signal<OrgWorkspace | null>(null);

  get activeConfig(): WorkspaceConfig | undefined {
    const key = this.currentWorkspace()?.packageKey;
    return key ? WORKSPACE_META.find(w => w.id === key) : undefined;
  }

  ngOnInit(): void {
    const org = this.auth.getCurrentOrganization();
    if (!org) return;
    this.workspaceService.getOrgWorkspace(org.id).subscribe({
      next: ws => this.currentWorkspace.set(ws),
    });
  }

  openConfigModal(): void {
    this.isConfigModalOpen.set(true);
  }

  onWorkspaceSelected(workspace: WorkspaceConfig): void {
    this.selectedWorkspace.set(workspace);
    this.currentWorkspace.set({ packageKey: workspace.id, name: workspace.title });
    this.isConfigSelectedModalOpen.set(true);
  }
}
