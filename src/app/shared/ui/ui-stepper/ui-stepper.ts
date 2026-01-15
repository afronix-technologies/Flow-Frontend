import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ui-stepper',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-stepper.html',
  styleUrls: ['./ui-stepper.css'],
})
export class UiStepper implements OnChanges {
  @Input() currentStep: number = 1;
  @Input() totalSteps: number = 4;

  progressPercentage: number = 0;

  ngOnChanges(): void {
    // Calculate progress (e.g., step 1 of 4 = 25%)
    this.progressPercentage = (this.currentStep / this.totalSteps) * 100;
  }
}
