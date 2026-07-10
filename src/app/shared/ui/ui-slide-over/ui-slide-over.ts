import {
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  Directive,
  TemplateRef,
  input,
  output,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

@Directive({ selector: '[uiSlideOverContent]', standalone: true })
export class UiSlideOverContent {}

@Component({
  selector: 'ui-slide-over',
  standalone: true,
  imports: [NgTemplateOutlet],
  template: `
    @if (open()) {
      <!-- Backdrop -->
      <div
        class="slide-over-backdrop"
        (click)="closeRequest.emit()"
        aria-hidden="true"
      ></div>
    }

    <!-- Panel — always in DOM so the slide animation runs -->
    <div
      class="slide-over-panel"
      [class.slide-over-panel--open]="open()"
      [style.width]="width()"
      role="dialog"
      [attr.aria-modal]="open()"
      [attr.aria-label]="title()"
    >
      <!-- Header -->
      <div class="slide-over-header">
        <div class="min-w-0">
          @if (subtitle()) {
            <p class="label-small mb-1">{{ subtitle() }}</p>
          }
          <h2 class="header-secondary truncate">{{ title() }}</h2>
        </div>
        <button
          type="button"
          class="slide-over-close"
          (click)="closeRequest.emit()"
          aria-label="Close panel"
        >
          <i class="pi pi-times text-sm"></i>
        </button>
      </div>

      <!-- Body -->
      <div class="slide-over-body">
        @if (contentTemplate) {
          <ng-container [ngTemplateOutlet]="contentTemplate"></ng-container>
        }
      </div>
    </div>
  `,
  styleUrl: './ui-slide-over.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiSlideOver {
  open     = input<boolean>(false);
  title    = input<string>('');
  subtitle = input<string>('');
  /** Panel width as any valid CSS width value. Defaults to '70%'. */
  width    = input<string>('70%');

  closeRequest = output<void>();

  @ContentChild(UiSlideOverContent, { read: TemplateRef })
  contentTemplate?: TemplateRef<void>;
}
