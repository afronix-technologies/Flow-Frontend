import {
  Component,
  ChangeDetectionStrategy,
  DestroyRef,
  inject,
  OnInit,
  output,
} from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { OvertimePolicy } from '@core/models/work-policy.models';
import { UiToggle } from '@shared/ui/ui-toggle/ui-toggle';
import { UiCard } from '@shared/ui/ui-card/ui-card';
import { UiInput } from '@shared/ui/ui-input/ui-input';

@Component({
  selector: 'app-overtime-policy-section',
  standalone: true,
  imports: [ReactiveFormsModule, UiToggle, UiCard, UiInput],
  templateUrl: './overtime-policy-section.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OvertimePolicySection implements OnInit {
  overtimePolicyChange = output<OvertimePolicy>();

  private readonly destroyRef = inject(DestroyRef);

  form = new FormGroup({
    enabled: new FormControl<boolean>(true, { nonNullable: true }),
    requireApproval: new FormControl<boolean>(false, { nonNullable: true }),
    weeklyThresholdHrs: new FormControl<number>(34, { nonNullable: true }),
    rateMultiplier: new FormControl<number>(1.5, { nonNullable: true }),
  });

  ngOnInit(): void {
    this.form.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.syncDisabledState();
        this.overtimePolicyChange.emit(this.form.getRawValue());
      });

    this.syncDisabledState();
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
