import { Component, ChangeDetectionStrategy } from '@angular/core';

import { PageHeader } from '@shared/ui/page-header/page-header';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { GeneralConfigSection } from './sections/general-config-section/general-config-section';
import { ContactInfoSection } from './sections/contact-info-section/contact-info-section';
import { RegionalSettingsSection } from './sections/regional-settings-section/regional-settings-section';

@Component({
  selector: 'app-general-settings-page',
  standalone: true,
  imports: [PageHeader, UiButton, GeneralConfigSection, ContactInfoSection, RegionalSettingsSection],
  templateUrl: './general-settings-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GeneralSettingsPage {}
