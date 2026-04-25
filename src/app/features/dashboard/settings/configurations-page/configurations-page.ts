import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-configurations-page',
  standalone: true,
  template: `<div class="p-6">
    <h1 class="text-2xl font-bold">Configurations</h1>
    <p class="text-slate-600 mt-2">System defaults and customization settings</p>
  </div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfigurationsPage {}
