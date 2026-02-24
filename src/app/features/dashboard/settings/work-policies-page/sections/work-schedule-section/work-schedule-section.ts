import {
  Component,
  ChangeDetectionStrategy,
  computed,
  DestroyRef,
  inject,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePicker } from 'primeng/datepicker';

import { DayOfWeek, WorkSchedule } from '@core/models/work-policy.models';
import { UiDayPicker } from '@shared/ui/ui-day-picker/ui-day-picker';
import { UiCard } from '@shared/ui/ui-card/ui-card';

function createTime(hours: number, minutes: number): Date {
  const d = new Date();
  d.setHours(hours, minutes, 0, 0);
  return d;
}

@Component({
  selector: 'app-work-schedule-section',
  standalone: true,
  imports: [ReactiveFormsModule, UiDayPicker, UiCard, DatePicker],
  templateUrl: './work-schedule-section.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkScheduleSection implements OnInit {
  scheduleChange = output<WorkSchedule>();

  private readonly destroyRef = inject(DestroyRef);

  form = new FormGroup({
    workDays: new FormControl<DayOfWeek[]>(
      ['mon', 'tue', 'wed', 'thu', 'fri'],
      { nonNullable: true },
    ),
    startTime: new FormControl<Date>(createTime(8, 0), { nonNullable: true }),
    endTime: new FormControl<Date>(createTime(17, 30), { nonNullable: true }),
  });

  private formSnapshot = signal(this.form.getRawValue());

  totalHours = computed(() => {
    const val = this.formSnapshot();
    const days = val.workDays.length;
    const startMins = this.dateToMinutes(val.startTime);
    const endMins = this.dateToMinutes(val.endTime);
    if (endMins <= startMins) return 0;
    return ((endMins - startMins) / 60) * days;
  });

  previewStart = computed(() => {
    const val = this.formSnapshot();
    const startMins = this.dateToMinutes(val.startTime);
    const bufferStart = Math.max(0, startMins - 75);
    return (bufferStart / 1440) * 100;
  });

  previewWidth = computed(() => {
    const val = this.formSnapshot();
    const startMins = this.dateToMinutes(val.startTime);
    const endMins = this.dateToMinutes(val.endTime);
    const bufferStart = Math.max(0, startMins - 75);
    if (endMins <= bufferStart) return 0;
    return ((endMins - bufferStart) / 1440) * 100;
  });

  previewLabel = computed(() => {
    const val = this.formSnapshot();
    const startMins = this.dateToMinutes(val.startTime);
    const endMins = this.dateToMinutes(val.endTime);
    const bufferStart = Math.max(0, startMins - 75);
    return `Employees will be expected to clock in between ${this.formatMinutes(bufferStart)} and ${this.formatMinutes(endMins)}`;
  });

  previewBarLabel = computed(() => {
    const val = this.formSnapshot();
    const startMins = this.dateToMinutes(val.startTime);
    const bufferStart = Math.max(0, startMins - 75);
    return this.formatMinutes(bufferStart);
  });

  ngOnInit(): void {
    this.form.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.formSnapshot.set(this.form.getRawValue());
        this.scheduleChange.emit(this.form.getRawValue());
      });
  }

  readonly timelineHours = ['12 am', '6 am', '9 am', '3 pm', '6 pm', '12 am'];

  private dateToMinutes(date: Date): number {
    return date.getHours() * 60 + date.getMinutes();
  }

  private formatMinutes(totalMins: number): string {
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    const period = h >= 12 ? 'pm' : 'am';
    const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return m === 0 ? `${displayH} ${period}` : `${displayH}:${m.toString().padStart(2, '0')} ${period}`;
  }
}
