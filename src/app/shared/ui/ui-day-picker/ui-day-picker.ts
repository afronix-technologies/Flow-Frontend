import {
  Component,
  ChangeDetectionStrategy,
  forwardRef,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

import { DayOfWeek, DAYS_OF_WEEK } from '@core/models/work-policy.models';

@Component({
  selector: 'ui-day-picker',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiDayPicker),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center gap-2">
      @for (day of days; track day.key) {
      <button
        type="button"
        class="w-10 h-10 rounded-xl text-sm font-medium transition-colors duration-150 border-none cursor-pointer"
        [class.bg-orange-500]="isSelected(day.key)"
        [class.text-white]="isSelected(day.key)"
        [class.bg-slate-200]="!isSelected(day.key)"
        [class.text-slate-600]="!isSelected(day.key)"
        [class.hover:bg-slate-300]="!isSelected(day.key)"
        [class.opacity-50]="disabled"
        [class.cursor-not-allowed]="disabled"
        (click)="toggleDay(day.key)">
        {{ day.short }}
      </button>
      }
    </div>
  `,
  styles: [`:host { display: block; }`],
})
export class UiDayPicker implements ControlValueAccessor {
  readonly days = DAYS_OF_WEEK;

  selectedDays: DayOfWeek[] = [];
  disabled = false;

  onChange: (val: DayOfWeek[]) => void = () => {};
  onTouched: () => void = () => {};

  isSelected(day: DayOfWeek): boolean {
    return this.selectedDays.includes(day);
  }

  toggleDay(day: DayOfWeek): void {
    if (this.disabled) return;

    if (this.isSelected(day)) {
      this.selectedDays = this.selectedDays.filter((d) => d !== day);
    } else {
      this.selectedDays = [...this.selectedDays, day];
    }

    this.onChange(this.selectedDays);
    this.onTouched();
  }

  writeValue(value: DayOfWeek[]): void {
    this.selectedDays = value ?? [];
  }

  registerOnChange(fn: (val: DayOfWeek[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}
