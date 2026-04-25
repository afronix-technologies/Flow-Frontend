/**
 * UI Alert Component - Usage Examples
 *
 * This file demonstrates all the ways to use the ui-alert component
 * across different parts of the application.
 */

import { Component, ChangeDetectionStrategy } from '@angular/core';
import { UiAlert } from './ui-alert';

@Component({
  selector: 'app-ui-alert-examples',
  standalone: true,
  imports: [UiAlert],
  template: `
    <div class="space-y-6 p-6">
      <h1 class="text-3xl font-bold">Alert Component Examples</h1>

      <!-- Info Alert -->
      <section>
        <h2 class="text-xl font-semibold mb-3">Info Alert</h2>
        <ui-alert
          type="info"
          badge="Information"
          icon="pi-info-circle"
          title="System Update"
          description="A new version of the platform will be deployed tonight at 2:00 AM UTC. Expect brief service interruptions.">
        </ui-alert>
      </section>

      <!-- Success Alert -->
      <section>
        <h2 class="text-xl font-semibold mb-3">Success Alert</h2>
        <ui-alert
          type="success"
          badge="Success"
          icon="pi-check-circle"
          title="Changes Saved"
          description="Your project settings have been updated successfully and are now live.">
        </ui-alert>
      </section>

      <!-- Warning Alert -->
      <section>
        <h2 class="text-xl font-semibold mb-3">Warning Alert with Action</h2>
        <ui-alert
          type="warning"
          badge="Alert"
          icon="pi-exclamation-circle"
          title="Review Required"
          description="Please review the updated terms and conditions before continuing to use the platform."
          actionLabel="Review Now"
          actionIcon="pi-arrow-right"
          (actionClicked)="handleWarningAction()">
        </ui-alert>
      </section>

      <!-- Error Alert -->
      <section>
        <h2 class="text-xl font-semibold mb-3">Error Alert</h2>
        <ui-alert
          type="error"
          badge="Error"
          icon="pi-exclamation-triangle"
          title="Operation Failed"
          description="Could not save your changes due to a network error. Please check your connection and try again."
          actionLabel="Retry"
          actionIcon="pi-refresh"
          (actionClicked)="handleErrorAction()">
        </ui-alert>
      </section>

      <!-- Danger Alert -->
      <section>
        <h2 class="text-xl font-semibold mb-3">Danger Alert (Critical Action)</h2>
        <ui-alert
          type="danger"
          badge="Danger Zone"
          icon="pi-exclamation-triangle"
          title="Delete All Data"
          description="Permanently delete all your personal data from our systems. This action is irreversible and cannot be undone."
          actionLabel="Delete Data"
          actionIcon="pi-trash"
          (actionClicked)="handleDangerAction()">
        </ui-alert>
      </section>

      <!-- Compact Info Alert -->
      <section>
        <h2 class="text-xl font-semibold mb-3">Compact Size Alerts</h2>
        <div class="space-y-3">
          <ui-alert
            type="info"
            size="compact"
            icon="pi-info-circle"
            title="Quick Note"
            description="This is a compact alert for inline notifications.">
          </ui-alert>

          <ui-alert
            type="warning"
            size="compact"
            badge="Tip"
            icon="pi-lightbulb"
            title="Pro Tip"
            description="You can organize projects by team for better collaboration.">
          </ui-alert>
        </div>
      </section>

      <!-- Without Icon -->
      <section>
        <h2 class="text-xl font-semibold mb-3">Without Icon</h2>
        <ui-alert
          type="info"
          title="Configuration Update"
          description="Your workspace is currently running on balanced mode. This optimizes for both flexibility and productivity.">
        </ui-alert>
      </section>

      <!-- Without Badge -->
      <section>
        <h2 class="text-xl font-semibold mb-3">Without Badge</h2>
        <ui-alert
          type="success"
          icon="pi-check-circle"
          title="Import Complete"
          description="Successfully imported 156 projects from your previous account.">
        </ui-alert>
      </section>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiAlertExamplesComponent {
  handleWarningAction(): void {
    console.log('Warning action clicked');
    // Navigate to terms page or open modal
  }

  handleErrorAction(): void {
    console.log('Error action clicked - retrying operation');
    // Retry operation
  }

  handleDangerAction(): void {
    console.log('Danger action clicked - initiating data deletion');
    // Confirm deletion and proceed
  }
}
