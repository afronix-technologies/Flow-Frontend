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

import { OvertimePolicy, UpdateOvertimePolicyDto } from '@core/models/work-policy.models';
import { WorkPolicyService } from '@core/services/settings/work-policy.service';
import { OrgContextService } from '@core/services/org-context.service';
import { UiToggle } from '@shared/ui/ui-toggle/ui-toggle';
import { UiCard } from '@shared/ui/ui-card/ui-card';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiButton } from '@shared/ui/ui-button/ui-button';

@Component({
  selector: 'app-overtime-policy-section',
  standalone: true,
  imports: [ReactiveFormsModule, UiToggle, UiCard, UiInput, UiButton],
  templateUrl: './overtime-policy-section.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OvertimePolicySection implements OnInit {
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
    enabled:             new FormControl<boolean>(true,  { nonNullable: true }),
    requireApproval:     new FormControl<boolean>(false, { nonNullable: true }),
    weeklyThresholdHrs:  new FormControl<number>(40,     { nonNullable: true }),
    rateMultiplier:      new FormControl<number>(1.5,    { nonNullable: true }),
  });

  ngOnInit(): void {
    this.loading.set(true);
    this.service.getOvertimePolicy(this.orgId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.form.patchValue({
            enabled:            data.enabled,
            requireApproval:    data.requireApproval,
            weeklyThresholdHrs: data.weeklyThresholdHrs ?? 40,
            rateMultiplier:     data.rateMultiplier ?? 1.5,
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
    const dto: UpdateOvertimePolicyDto = {
      enabled:         val.enabled,
      requireApproval: val.requireApproval,
      ...(val.enabled && {
        weeklyThresholdHrs: val.weeklyThresholdHrs,
        rateMultiplier:     val.rateMultiplier,
      }),
    };

    this.saving.set(true);
    this.service.updateOvertimePolicy(this.orgId, dto)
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
    const enabled = this.form.controls.enabled.value;
    if (enabled) {
      this.form.controls.requireApproval.enable({ emitEvent: false });
      this.form.controls.weeklyThresholdHrs.enable({ emitEvent: false });
      this.form.controls.rateMultiplier.enable({ emitEvent: false });
    } else {
      this.form.controls.requireApproval.disable({ emitEvent: false });
      this.form.controls.weeklyThresholdHrs.disable({ emitEvent: false });
      this.form.controls.rateMultiplier.disable({ emitEvent: false });
    }
  }
}
