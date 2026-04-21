import {
  Component,
  ChangeDetectionStrategy,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { BreakPolicy, BreakType, UpdateBreakPolicyDto } from '@core/models/work-policy.models';
import { WorkPolicyService } from '@core/services/settings/work-policy.service';
import { OrgContextService } from '@core/services/org-context.service';
import { UiToggle } from '@shared/ui/ui-toggle/ui-toggle';
import { UiCard } from '@shared/ui/ui-card/ui-card';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiSelect, SelectOption } from '@shared/ui/ui-select/ui-select';
import { UiButton } from '@shared/ui/ui-button/ui-button';

@Component({
  selector: 'app-break-policy-section',
  standalone: true,
  imports: [ReactiveFormsModule, UiToggle, UiCard, UiInput, UiSelect, UiButton],
  templateUrl: './break-policy-section.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreakPolicySection implements OnInit {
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
    includeLunchBreak: new FormControl<boolean>(true,     { nonNullable: true }),
    durationMins:      new FormControl<number>(30,        { nonNullable: true }),
    breakType:         new FormControl<BreakType>('unpaid', { nonNullable: true }),
  });

  readonly breakTypeOptions: SelectOption[] = [
    { value: 'unpaid', label: 'Unpaid' },
    { value: 'paid',   label: 'Paid'   },
  ];

  ngOnInit(): void {
    this.loading.set(true);
    this.service.getBreakPolicy(this.orgId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.form.patchValue({
            includeLunchBreak: data.includeLunchBreak,
            durationMins:      data.durationMins ?? 30,
            breakType:         data.breakType ?? 'unpaid',
          });
          this.syncDisabledState();
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });

    this.form.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.syncDisabledState();
        this.saved.set(false);
      });

    this.syncDisabledState();
  }

  save(): void {
    if (this.saving()) return;
    const val = this.form.getRawValue();
    const dto: UpdateBreakPolicyDto = {
      includeLunchBreak: val.includeLunchBreak,
      ...(val.includeLunchBreak && {
        durationMins: val.durationMins,
        breakType:    val.breakType,
      }),
    };

    this.saving.set(true);
    this.service.updateBreakPolicy(this.orgId, dto)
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

  private syncDisabledState(): void {
    const enabled = this.form.controls.includeLunchBreak.value;
    if (enabled) {
      this.form.controls.durationMins.enable({ emitEvent: false });
      this.form.controls.breakType.enable({ emitEvent: false });
    } else {
      this.form.controls.durationMins.disable({ emitEvent: false });
      this.form.controls.breakType.disable({ emitEvent: false });
    }
  }
}
