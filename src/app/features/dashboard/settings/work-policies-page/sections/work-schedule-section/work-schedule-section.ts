import {
  Component,
  ChangeDetectionStrategy,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePicker } from 'primeng/datepicker';

import { DayOfWeek, WorkSchedule, UpdateWorkScheduleDto } from '@core/models/work-policy.models';
import { WorkPolicyService } from '@core/services/settings/work-policy.service';
import { OrgContextService } from '@core/services/org-context.service';
import { UiDayPicker } from '@shared/ui/ui-day-picker/ui-day-picker';
import { UiCard } from '@shared/ui/ui-card/ui-card';
import { UiButton } from '@shared/ui/ui-button/ui-button';

function timeStringToDate(time: string): Date {
  const [h, m] = time.split(':').map(Number);
  const d = new Date();
  d.setHours(h ?? 8, m ?? 0, 0, 0);
  return d;
}

function dateToTimeString(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

@Component({
  selector: 'app-work-schedule-section',
  standalone: true,
  imports: [ReactiveFormsModule, UiDayPicker, UiCard, UiButton, DatePicker],
  templateUrl: './work-schedule-section.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkScheduleSection implements OnInit {
  private readonly service    = inject(WorkPolicyService);
  private readonly orgContext = inject(OrgContextService);
  private readonly destroyRef = inject(DestroyRef);

  private get orgId(): string {
    return this.orgContext.getOrgId();
  }

  readonly loading = signal(false);
  readonly saving  = signal(false);
  readonly saved   = signal(false);

  form = new FormGroup({
    workDays:  new FormControl<DayOfWeek[]>(['mon', 'tue', 'wed', 'thu', 'fri'], { nonNullable: true }),
    startTime: new FormControl<Date>(timeStringToDate('08:00'), { nonNullable: true }),
    endTime:   new FormControl<Date>(timeStringToDate('17:00'), { nonNullable: true }),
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
    this.loading.set(true);
    this.service.getWorkSchedule(this.orgId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.form.patchValue({
            workDays:  data.workDays,
            startTime: timeStringToDate(data.startTime),
            endTime:   timeStringToDate(data.endTime),
          });
          this.formSnapshot.set(this.form.getRawValue());
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });

    this.form.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.formSnapshot.set(this.form.getRawValue());
        this.saved.set(false);
      });
  }

  save(): void {
    if (this.saving()) return;
    const val = this.form.getRawValue();
    const dto: UpdateWorkScheduleDto = {
      workDays:  val.workDays,
      startTime: dateToTimeString(val.startTime),
      endTime:   dateToTimeString(val.endTime),
    };

    this.saving.set(true);
    this.service.updateWorkSchedule(this.orgId, dto)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.saved.set(true);
          const timerId = setTimeout(() => this.saved.set(false), 3000);
          this.destroyRef.onDestroy(() => clearTimeout(timerId));
        },
        error: () => this.saving.set(false),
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
