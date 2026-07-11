import {
  Component,
  ChangeDetectionStrategy,
  forwardRef,
  input,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'ui-toggle',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiToggle),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center justify-between gap-4">
      @if (label() || subtitle()) {
      <div class="flex flex-col">
        @if (label()) {
        <span class="text-sm font-medium" style="color: var(--wazi-text-dark);">{{ label() }}</span>
        }
        @if (subtitle()) {
        <span class="text-xs" style="color: var(--wazi-text-light);">{{ subtitle() }}</span>
        }
      </div>
      }
      <button
        type="button"
        role="switch"
        [attr.aria-checked]="value"
        [attr.aria-label]="label()"
        class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
        [style.background-color]="value ? 'var(--wazi-accent-blue)' : 'var(--wazi-border-dark)'"
        [class.opacity-50]="disabled"
        [class.cursor-not-allowed]="disabled"
        (click)="toggle()">
        <span
          class="pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200"
          [class.translate-x-5]="value"
          [class.translate-x-0]="!value">
        </span>
      </button>
    </div>
  `,
  styles: [`:host { display: block; }`],
})
export class UiToggle implements ControlValueAccessor {
  label = input<string>('');
  subtitle = input<string>('');

  value = false;
  disabled = false;

  onChange: (val: boolean) => void = () => {};
  onTouched: () => void = () => {};

  toggle(): void {
    if (this.disabled) return;
    this.value = !this.value;
    this.onChange(this.value);
    this.onTouched();
  }

  writeValue(value: boolean): void {
    this.value = !!value;
  }

  registerOnChange(fn: (val: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}
