import { Component, ChangeDetectionStrategy, input, computed } from '@angular/core';

type BarColor = 'blue' | 'green' | 'yellow' | 'red';

const BAR_COLOR: Record<BarColor, string> = {
  blue:   'bg-blue-600',
  green:  'bg-emerald-500',
  yellow: 'bg-amber-400',
  red:    'bg-red-500',
};

@Component({
  selector: 'ui-progress-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="w-full rounded-full bg-slate-100 overflow-hidden" [style.height.px]="height()">
      <div
        class="h-full rounded-full transition-all duration-500"
        [class]="barCls()"
        [style.width.%]="clamped()"
      ></div>
    </div>
    @if (showLabel()) {
      <p class="mt-1 text-xs text-slate-500">{{ clamped() }}%</p>
    }
  `,
  styles: [`:host { display: block; }`],
})
export class UiProgressBar {
  value     = input<number>(0);
  color     = input<BarColor>('blue');
  height    = input<number>(6);
  showLabel = input<boolean>(false);

  clamped = computed(() => Math.min(100, Math.max(0, this.value())));
  barCls  = computed(() => BAR_COLOR[this.color()]);
}
