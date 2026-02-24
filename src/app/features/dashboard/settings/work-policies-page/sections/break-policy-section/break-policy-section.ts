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

import { BreakPolicy, BreakType } from '@core/models/work-policy.models';
import { UiToggle } from '@shared/ui/ui-toggle/ui-toggle';
import { UiCard } from '@shared/ui/ui-card/ui-card';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiSelect, SelectOption } from '@shared/ui/ui-select/ui-select';

@Component({
  selector: 'app-break-policy-section',
  standalone: true,
  imports: [ReactiveFormsModule, UiToggle, UiCard, UiInput, UiSelect],
  templateUrl: './break-policy-section.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreakPolicySection implements OnInit {
  breakPolicyChange = output<BreakPolicy>();

  private readonly destroyRef = inject(DestroyRef);

  form = new FormGroup({
    includeLunchBreak: new FormControl<boolean>(true, { nonNullable: true }),
    durationMins: new FormControl<number>(23, { nonNullable: true }),
    breakType: new FormControl<BreakType>('unpaid', { nonNullable: true }),
  });

  readonly breakTypeOptions: SelectOption[] = [
    { value: 'unpaid', label: 'Unpaid' },
    { value: 'paid', label: 'Paid' },
  ];

  ngOnInit(): void {
    this.form.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.syncDisabledState();
        this.breakPolicyChange.emit(this.form.getRawValue());
      });

    this.syncDisabledState();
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
