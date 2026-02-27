import { Component, ChangeDetectionStrategy, input } from '@angular/core';

@Component({
  selector: 'page-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="py-4">
      <div class="flex items-center gap-1 text-sm text-slate-500 mb-1">
        @for (crumb of breadcrumbs(); track $index; let last = $last) {
          @if ($index === 0) {
            <span class="inline-flex items-center gap-1">
              <i class="pi pi-home text-xs"></i>
              {{ crumb }}
            </span>
          } @else if (last) {
            <span class="text-slate-900 font-medium">{{ crumb }}</span>
          } @else {
            <span>{{ crumb }}</span>
          }
          @if (!last) {
            <i class="pi pi-chevron-right text-[0.6rem] mx-0.5"></i>
          }
        }
      </div>
      @if (description()) {
        <p class="text-sm text-slate-500 mt-1">{{ description() }}</p>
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
