import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface StepItem {
  title: string;
  label: string;
}

@Component({
  selector: 'ui-vertical-stepper',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col space-y-0">
      @for (step of steps(); track $index; let last = $last) {
        <div class="flex items-start gap-3">
          <!-- Step Indicator Column -->
          <div class="flex flex-col items-center">
            <div
              class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-all duration-300"
              [ngClass]="{
                'bg-blue-600 border-blue-600 text-white': $index + 1 === currentStep(),
                'bg-blue-50 border-blue-200 text-blue-600': $index + 1 < currentStep(),
                'bg-white border-slate-200 text-slate-400': $index + 1 > currentStep()
              }"
            >
              @if ($index + 1 < currentStep()) {
                <i class="pi pi-check text-[0.6rem]"></i>
              } @else {
                {{ $index + 1 }}
              }
            </div>

            @if (!last) {
              <div
                class="h-10 w-px transition-colors duration-300"
                [ngClass]="{
                  'bg-blue-300': $index + 1 < currentStep(),
                  'bg-slate-200': $index + 1 >= currentStep()
                }"
              ></div>
            }
          </div>

          <!-- Step Label Column -->
          <div class="pb-6 pt-0.5">
            <h4 class="text-sm font-semibold tracking-tight"
                [class.text-slate-900]="$index + 1 <= currentStep()"
                [class.text-slate-400]="$index + 1 > currentStep()">
              {{ step.label }}
            </h4>
            <p class="mt-0.5 text-xs" [class.text-slate-500]="$index + 1 <= currentStep()" [class.text-slate-300]="$index + 1 > currentStep()">
              {{ step.title }}
            </p>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VerticalStepper {
  currentStep = input.required<number>();
  steps = input.required<StepItem[]>();
}
