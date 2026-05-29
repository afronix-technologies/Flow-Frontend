import { Component, ChangeDetectionStrategy, input, computed } from '@angular/core';

export type BadgeTone = 'blue' | 'green' | 'yellow' | 'red' | 'slate' | 'purple';

const TONE: Record<BadgeTone, string> = {
  blue:   'bg-blue-50 text-blue-700 ring-blue-200',
  green:  'bg-emerald-50 text-emerald-700 ring-emerald-200',
  yellow: 'bg-amber-50 text-amber-700 ring-amber-200',
  red:    'bg-red-50 text-red-700 ring-red-200',
  slate:  'bg-slate-100 text-slate-600 ring-slate-200',
  purple: 'bg-purple-50 text-purple-700 ring-purple-200',
};

@Component({
  selector: 'ui-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span [class]="cls()">
      <ng-content></ng-content>
    </span>
  `,
  styles: [`:host { display: inline-flex; }`],
})
export class UiBadge {
  tone = input<BadgeTone>('slate');

  cls = computed(() =>
    `inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONE[this.tone()]}`
  );
}
