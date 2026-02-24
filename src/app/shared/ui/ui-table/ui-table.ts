import {
  Component,
  ChangeDetectionStrategy,
  ContentChild,
  TemplateRef,
  Directive,
  input,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

import { UiEmptyState } from '@shared/ui/ui-empty-state/ui-empty-state';

@Directive({ selector: '[uiTableHeader]', standalone: true })
export class UiTableHeader {
  static ngTemplateContextGuard(
    _dir: UiTableHeader,
    _ctx: unknown,
  ): _ctx is void {
    return true;
  }
}

@Directive({ selector: '[uiTableRow]', standalone: true })
export class UiTableRow<T> {
  static ngTemplateContextGuard<T>(
    _dir: UiTableRow<T>,
    ctx: unknown,
  ): ctx is { $implicit: T; index: number } {
    return true;
  }
}

@Component({
  selector: 'ui-table',
  standalone: true,
  imports: [NgTemplateOutlet, UiEmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (data().length > 0) {
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="border-b border-slate-100">
              <ng-container
                [ngTemplateOutlet]="headerTemplate" />
            </tr>
          </thead>
          <tbody>
            @for (item of data(); track $index; let i = $index) {
              <tr class="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                <ng-container
                  [ngTemplateOutlet]="rowTemplate"
                  [ngTemplateOutletContext]="{ $implicit: item, index: i }" />
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else {
      <ui-empty-state
        [title]="emptyTitle()"
        [description]="emptyDescription()"
        [icon]="emptyIcon()" />
    }
  `,
  styles: [`:host { display: block; }`],
})
export class UiTable<T> {
  data = input.required<T[]>();
  emptyTitle = input<string>('No data available');
  emptyDescription = input<string>('');
  emptyIcon = input<string>('pi-inbox');

  @ContentChild(UiTableHeader, { read: TemplateRef })
  headerTemplate!: TemplateRef<void>;

  @ContentChild(UiTableRow, { read: TemplateRef })
  rowTemplate!: TemplateRef<{ $implicit: T; index: number }>;
}
