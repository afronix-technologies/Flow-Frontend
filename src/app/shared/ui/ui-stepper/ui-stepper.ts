import { Component, input, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ui-stepper',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-stepper.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiStepper {
  currentStep = input<number>(1);
  totalSteps = input<number>(4);

  steps = computed(() =>
    Array(this.totalSteps())
      .fill(0)
      .map((x, i) => i + 1),
  );
}
