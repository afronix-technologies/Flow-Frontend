import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ui-stepper',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-stepper.html',
})
export class UiStepper {
  @Input() currentStep: number = 1;
  @Input() totalSteps: number = 4;

  get steps(): number[] {
    return Array(this.totalSteps)
      .fill(0)
      .map((x, i) => i + 1);
  }
}
