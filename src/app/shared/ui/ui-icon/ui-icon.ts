import { Component, ChangeDetectionStrategy, input, computed } from '@angular/core';

type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
type IconColor = 'default' | 'muted' | 'blue' | 'green' | 'yellow' | 'red' | 'white';

const SIZE: Record<IconSize, string> = {
  xs: 'text-[10px]',
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
  xl: 'text-lg',
};

const COLOR: Record<IconColor, string> = {
  default: 'text-slate-700',
  muted:   'text-slate-400',
  blue:    'text-blue-600',
  green:   'text-emerald-500',
  yellow:  'text-amber-500',
  red:     'text-red-500',
  white:   'text-white',
};

@Component({
  selector: 'ui-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<i [class]="cls()"></i>`,
  styles: [`:host { display: inline-flex; align-items: center; }`],
})
export class UiIcon {
  name  = input.required<string>();
  size  = input<IconSize>('md');
  color = input<IconColor>('default');

  cls = computed(() => `pi ${this.name()} ${SIZE[this.size()]} ${COLOR[this.color()]}`);
}
