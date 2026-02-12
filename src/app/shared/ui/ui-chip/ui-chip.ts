import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { importProvidersFrom } from '@angular/core';

@Component({
  selector: 'ui-chip',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  providers: [],
  template: `
    <div
      class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200"
      [class.bg-orange-50]="variant() === 'orange'"
      [class.text-orange-700]="variant() === 'orange'"
      [class.border]="true"
      [class.border-orange-200]="variant() === 'orange'"
      [class.bg-slate-100]="variant() === 'default'"
      [class.text-slate-700]="variant() === 'default'"
      [class.border-slate-200]="variant() === 'default'"
    >
      <span><ng-content></ng-content></span>
      @if (removable()) {
        <button
          type="button"
          (click)="remove.emit()"
          class="inline-flex items-center justify-center rounded-full p-0.5 hover:bg-black/5 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-orange-500/40"
        >
          <lucide-icon name="x" class="w-3.5 h-3.5"></lucide-icon>
        </button>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: inline-block;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiChip {
  variant = input<'default' | 'orange'>('orange');
  removable = input<boolean>(false);
  remove = output<void>();
}
