import { Component, input, output, ChangeDetectionStrategy, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';

type ChipVariant = 'default' | 'orange';

interface ChipStyleMap {
  bg: Record<ChipVariant, string>;
  text: Record<ChipVariant, string>;
  border: Record<ChipVariant, string>;
}

const CHIP_STYLE_MAP: ChipStyleMap = {
  bg: {
    default: 'bg-slate-100',
    orange: 'bg-orange-50',
  },
  text: {
    default: 'text-slate-700',
    orange: 'text-orange-700',
  },
  border: {
    default: 'border-slate-200',
    orange: 'border-orange-200',
  },
};

@Component({
  selector: 'ui-chip',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div [ngClass]="chipClasses()">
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
  variant = input<ChipVariant>('orange');
  removable = input<boolean>(false);
  remove = output<void>();

  chipClasses = computed(() => {
    const baseClasses = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border';
    const variantValue = this.variant();

    return `${baseClasses} ${CHIP_STYLE_MAP.bg[variantValue]} ${CHIP_STYLE_MAP.text[variantValue]} ${CHIP_STYLE_MAP.border[variantValue]}`;
  });
}
