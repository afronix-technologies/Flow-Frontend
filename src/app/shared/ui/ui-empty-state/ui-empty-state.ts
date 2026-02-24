import { Component, ChangeDetectionStrategy, input } from '@angular/core';

@Component({
  selector: 'ui-empty-state',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center justify-center py-12 text-center">
      <div class="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-4">
        <i [class]="'pi ' + icon() + ' text-lg text-slate-400'"></i>
      </div>
      <p class="text-sm font-medium text-slate-500 mb-1">{{ title() }}</p>
      @if (description()) {
        <p class="text-xs text-slate-400 max-w-xs">{{ description() }}</p>
      }
      <ng-content />
    </div>
  `,
  styles: [`:host { display: block; }`],
})
export class UiEmptyState {
  title = input.required<string>();
  description = input<string>('');
  icon = input<string>('pi-inbox');
}
