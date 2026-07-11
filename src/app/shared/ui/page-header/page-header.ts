import { Component, ChangeDetectionStrategy, input } from '@angular/core';

@Component({
  selector: 'page-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="py-4">
      <div class="flex flex-wrap items-center gap-1 text-sm mb-1" style="color: var(--wazi-text-light);">
        @for (crumb of breadcrumbs(); track $index; let last = $last) {
          @if ($index === 0) {
            <span class="inline-flex items-center gap-1">
              <i class="pi pi-home text-xs"></i>
              {{ crumb }}
            </span>
          } @else if (last) {
            <span class="font-medium" style="color: var(--wazi-text-dark);">{{ crumb }}</span>
          } @else {
            <span>{{ crumb }}</span>
          }
          @if (!last) {
            <i class="pi pi-chevron-right text-[0.6rem] mx-0.5"></i>
          }
        }
      </div>
      @if (description()) {
        <p class="text-sm mt-1" style="color: var(--wazi-text-light);">{{ description() }}</p>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
    `,
  ],
})
export class PageHeader {
  breadcrumbs = input.required<string[]>();
  description = input<string>('');
}
