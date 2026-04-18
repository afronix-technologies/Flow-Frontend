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
        <div class="flex items-start gap-2">
          <!-- Step Indicator Column -->
          <div class="flex flex-col items-center">
            <div 
              class="h-6 w-6 rounded-md flex items-center justify-center border transition-all duration-300"
              [ngClass]="{
                'bg-blue-600 border-blue-600 text-white': $index + 1 === currentStep(),
                'bg-blue-50 border-blue-100 text-blue-600': $index + 1 < currentStep(),
                'bg-white border-slate-200 text-slate-400': $index + 1 > currentStep()
              }"
            >
              <i class="pi pi-check text-[0.5rem]"></i>
            </div>
            
            @if (!last) {
              <div 
                class="w-0.5 h-10 transition-colors duration-300"
                [ngClass]="{
                  'bg-blue-600': $index + 1 < currentStep(),
                  'bg-slate-200': $index + 1 >= currentStep()
                }"
              ></div>
            }
          </div>

          <!-- Step Label Column -->
          <div class="pt-1 pb-6">
            <p class="text-[0.55rem] font-bold uppercase tracking-[0.15em]" 
               [class.text-blue-600]="$index + 1 === currentStep()"
               [class.text-slate-400]="$index + 1 !== currentStep()">
              Step {{ $index + 1 }}
            </p>
            <h4 class="text-xs font-bold tracking-tight mt-0.5"
                [class.text-slate-900]="$index + 1 <= currentStep()"
                [class.text-slate-400]="$index + 1 > currentStep()">
              {{ step.label }}
            </h4>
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
