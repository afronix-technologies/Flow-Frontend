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
              [style]="getIndicatorStyle($index)"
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
                [style.background-color]="$index + 1 < currentStep() ? 'var(--wazi-accent-blue)' : 'var(--wazi-border-light)'"
              ></div>
            }
          </div>

          <!-- Step Label Column -->
          <div class="pb-6 pt-0.5">
            <h4 class="text-sm font-semibold tracking-tight"
                [style.color]="$index + 1 <= currentStep() ? 'var(--wazi-text-dark)' : 'var(--wazi-text-lighter)'">
              {{ step.label }}
            </h4>
            <p class="mt-0.5 text-xs"
               [style.color]="$index + 1 <= currentStep() ? 'var(--wazi-text-light)' : 'var(--wazi-text-lighter)'">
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

  getIndicatorStyle(index: number): string {
    const step = index + 1;
    const current = this.currentStep();
    if (step === current) {
      return 'background-color: var(--wazi-accent-blue); border-color: var(--wazi-accent-blue); color: white;';
    }
    if (step < current) {
      return 'background-color: var(--wazi-accent-blue-light); border-color: var(--wazi-accent-blue); color: var(--wazi-accent-blue);';
    }
    return 'background-color: var(--wazi-light-bg); border-color: var(--wazi-border-light); color: var(--wazi-text-lighter);';
  }
}
