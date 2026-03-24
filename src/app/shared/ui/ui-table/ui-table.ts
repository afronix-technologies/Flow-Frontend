import {
  Component,
  ChangeDetectionStrategy,
  ContentChild,
  TemplateRef,
  Directive,
  input,
  output,
  signal,
  computed,
  ViewEncapsulation,
} from '@angular/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { UiEmptyState } from '@shared/ui/ui-empty-state/ui-empty-state';

// ─── Directives ─────────────────────────────────────────────────────────────

@Directive({ selector: '[uiTableHeader]', standalone: true })
export class UiTableHeader {
  static ngTemplateContextGuard(_dir: UiTableHeader, _ctx: unknown): _ctx is void {
    return true;
  }
}

@Directive({ selector: '[uiTableRow]', standalone: true })
export class UiTableRow<T> {
  static ngTemplateContextGuard<T>(
    _dir: UiTableRow<T>,
    ctx: unknown,
  ): ctx is { $implicit: T; index: number; selected: boolean } {
    return true;
  }
}

@Directive({ selector: '[uiTableFooter]', standalone: true })
export class UiTableFooter {
  static ngTemplateContextGuard(_dir: UiTableFooter, _ctx: unknown): _ctx is void {
    return true;
  }
}

// ─── Filter option shape ─────────────────────────────────────────────────────

export interface TableFilterOption {
  label: string;
  value: string;
}

// ─── Component ───────────────────────────────────────────────────────────────

@Component({
  selector: 'ui-table',
  standalone: true,
  imports: [NgTemplateOutlet, NgClass, FormsModule, UiEmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <!-- ── Toolbar: search + filters ─────────────────────── -->
    @if (searchable() || filterOptions().length) {
      <div class="ui-table-toolbar">
        @if (searchable()) {
          <div class="ui-table-search-wrap">
            <i class="pi pi-search ui-table-search-icon"></i>
            <input
              class="ui-table-search"
              type="text"
              [placeholder]="searchPlaceholder()"
              [(ngModel)]="searchQuery"
              (ngModelChange)="onSearchChange($event)" />
          </div>
        }

        @if (filterOptions().length) {
          <div class="ui-table-filters">
            <button
              type="button"
              class="ui-table-filter-chip"
              [class.ui-table-filter-chip-active]="activeFilter() === null"
              (click)="setFilter(null)">
              All
            </button>
            @for (opt of filterOptions(); track opt.value) {
              <button
                type="button"
                class="ui-table-filter-chip"
                [class.ui-table-filter-chip-active]="activeFilter() === opt.value"
                (click)="setFilter(opt.value)">
                {{ opt.label }}
              </button>
            }
          </div>
        }
      </div>
    }

    <!-- ── Table ─────────────────────────────────────────── -->
    @if (filteredData().length > 0) {
      <div class="ui-table-wrap overflow-x-auto">
        <table class="ui-table-el w-full">

          <thead>
            <tr class="ui-table-head-row">
              <!-- S/N -->
              @if (showSerialNumber()) {
                <th class="ui-table-sn-cell">S/N</th>
              }
              <!-- Master checkbox -->
              @if (selectable()) {
                <th class="ui-table-cb-cell">
                  <input
                    type="checkbox"
                    class="ui-table-checkbox"
                    [checked]="allSelected()"
                    [indeterminate]="someSelected()"
                    (change)="toggleAll($any($event.target).checked)" />
                </th>
              }
              <ng-container [ngTemplateOutlet]="headerTemplate" />
            </tr>
          </thead>

          <tbody>
            @for (item of filteredData(); track $index; let i = $index) {
              <tr
                class="ui-table-body-row transition-colors"
                [ngClass]="[
                  i % 2 === 0 ? 'ui-table-row-alt' : 'ui-table-row-plain',
                  selectedIndices().has(i) ? 'ui-table-row-selected' : ''
                ]">
                <!-- S/N cell -->
                @if (showSerialNumber()) {
                  <td class="ui-table-sn-cell">{{ i + 1 }}</td>
                }
                <!-- Row checkbox -->
                @if (selectable()) {
                  <td class="ui-table-cb-cell">
                    <input
                      type="checkbox"
                      class="ui-table-checkbox"
                      [checked]="selectedIndices().has(i)"
                      (change)="toggleRow(i)" />
                  </td>
                }
                <ng-container
                  [ngTemplateOutlet]="rowTemplate"
                  [ngTemplateOutletContext]="{ $implicit: item, index: i, selected: selectedIndices().has(i) }" />
              </tr>
            }
          </tbody>

          @if (footerTemplate) {
            <tfoot>
              <tr class="ui-table-foot-row">
                <!-- Pad S/N + checkbox columns in footer -->
                @if (showSerialNumber()) { <td></td> }
                @if (selectable()) { <td></td> }
                <ng-container [ngTemplateOutlet]="footerTemplate" />
              </tr>
            </tfoot>
          }

        </table>
      </div>

      <!-- Selection summary -->
      @if (selectable() && selectedIndices().size > 0) {
        <div class="ui-table-selection-bar">
          <span>{{ selectedIndices().size }} row{{ selectedIndices().size > 1 ? 's' : '' }} selected</span>
          <button type="button" class="ui-table-clear-btn" (click)="clearSelection()">Clear</button>
        </div>
      }

    } @else {
      <ui-empty-state
        [title]="emptyTitle()"
        [description]="emptyDescription()"
        [icon]="emptyIcon()" />
    }
  `,
  styles: [`
    ui-table { display: block; }

    /* ── Toolbar ─────────────────────────────────────────── */
    .ui-table-toolbar {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 0 0 14px;
      flex-wrap: wrap;
    }

    .ui-table-search-wrap {
      position: relative;
      flex: 1;
      min-width: 200px;
      max-width: 320px;
    }

    .ui-table-search-icon {
      position: absolute;
      left: 11px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 0.75rem;
      color: #94a3b8;
      pointer-events: none;
    }

    .ui-table-search {
      width: 100%;
      padding: 0.5rem 0.75rem 0.5rem 2rem;
      font-size: 0.8125rem;
      color: #334155;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      outline: none;
      transition: border-color 0.15s, box-shadow 0.15s;
    }

    .ui-table-search:focus {
      border-color: #93c5fd;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
      background: #fff;
    }

    /* ── Filter chips ────────────────────────────────────── */
    .ui-table-filters {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }

    .ui-table-filter-chip {
      padding: 0.3rem 0.875rem;
      font-size: 0.75rem;
      font-weight: 500;
      color: #64748b;
      background: #f1f5f9;
      border: 1px solid transparent;
      border-radius: 999px;
      cursor: pointer;
      transition: all 0.15s;
    }

    .ui-table-filter-chip:hover {
      background: #e2e8f0;
    }

    .ui-table-filter-chip-active {
      background: #eff6ff;
      border-color: #bfdbfe;
      color: #2563eb;
    }

    /* ── Table base ──────────────────────────────────────── */
    .ui-table-el {
      width: 100%;
      border-collapse: collapse;
      table-layout: auto;
    }

    /* ── Header ──────────────────────────────────────────── */
    .ui-table-head-row th {
      padding: 0.75rem 1.25rem;
      font-size: 0.8125rem;
      font-weight: 600;
      color: #1e293b;
      text-align: left;
      white-space: nowrap;
      background: #ffffff;
    }

    /* ── S/N + checkbox shared cell ──────────────────────── */
    .ui-table-sn-cell {
      width: 48px;
      min-width: 48px;
      padding: 0.75rem 0.75rem 0.75rem 1.25rem !important;
      color: #94a3b8 !important;
      font-size: 0.75rem !important;
      font-weight: 500 !important;
    }

    .ui-table-cb-cell {
      width: 44px;
      min-width: 44px;
      padding: 0.75rem !important;
    }

    .ui-table-checkbox {
      width: 15px;
      height: 15px;
      border-radius: 4px;
      border: 1.5px solid #cbd5e1;
      cursor: pointer;
      accent-color: #2563eb;
    }

    /* ── Body rows ───────────────────────────────────────── */
    .ui-table-body-row td {
      padding: 0.9375rem 1.25rem;
      font-size: 0.8125rem;
      color: #475569;
      vertical-align: middle;
    }

    .ui-table-row-alt  { background-color: #eef3fb; }
    .ui-table-row-plain { background-color: #ffffff; }
    .ui-table-row-plain:hover { background-color: #f8fafc; }

    .ui-table-row-selected {
      background-color: #eff6ff !important;
      outline: 1px solid #bfdbfe;
      outline-offset: -1px;
    }

    /* ── Footer ──────────────────────────────────────────── */
    .ui-table-foot-row td {
      padding: 0.9375rem 1.25rem;
      font-size: 0.8125rem;
      font-weight: 700;
      color: #1e293b;
      border-top: 2px solid #e2e8f0;
      background: #ffffff;
      vertical-align: middle;
    }

    /* ── Selection bar ───────────────────────────────────── */
    .ui-table-selection-bar {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 0.5rem 1.25rem;
      font-size: 0.8125rem;
      color: #2563eb;
      background: #eff6ff;
      border-top: 1px solid #bfdbfe;
    }

    .ui-table-clear-btn {
      background: none;
      border: none;
      font-size: 0.8125rem;
      color: #64748b;
      cursor: pointer;
      text-decoration: underline;
      padding: 0;
    }

    .ui-table-clear-btn:hover { color: #334155; }
  `],
})
export class UiTable<T> {
  // ── Data ──────────────────────────────────────────────
  data = input.required<T[]>();
  emptyTitle       = input<string>('No data available');
  emptyDescription = input<string>('');
  emptyIcon        = input<string>('pi-inbox');

  // ── Feature toggles ───────────────────────────────────
  selectable       = input<boolean>(false);
  showSerialNumber = input<boolean>(false);
  searchable       = input<boolean>(false);
  searchPlaceholder = input<string>('Search...');
  filterOptions    = input<TableFilterOption[]>([]);

  // ── Outputs ───────────────────────────────────────────
  selectionChange = output<T[]>();
  filterChange    = output<string | null>();

  // ── Templates ─────────────────────────────────────────
  @ContentChild(UiTableHeader, { read: TemplateRef })
  headerTemplate!: TemplateRef<void>;

  @ContentChild(UiTableRow, { read: TemplateRef })
  rowTemplate!: TemplateRef<{ $implicit: T; index: number; selected: boolean }>;

  @ContentChild(UiTableFooter, { read: TemplateRef })
  footerTemplate?: TemplateRef<void>;

  // ── Internal state ────────────────────────────────────
  searchQuery       = '';
  activeFilter      = signal<string | null>(null);
  selectedIndices   = signal<Set<number>>(new Set());

  filteredData = computed(() => {
    const q = this.searchQuery.toLowerCase().trim();
    return q
      ? this.data().filter(item => JSON.stringify(item).toLowerCase().includes(q))
      : this.data();
  });

  allSelected = computed(() =>
    this.filteredData().length > 0 &&
    this.selectedIndices().size === this.filteredData().length
  );

  someSelected = computed(() =>
    this.selectedIndices().size > 0 && !this.allSelected()
  );

  // ── Handlers ──────────────────────────────────────────
  onSearchChange(_q: string) {
    this.selectedIndices.set(new Set());
  }

  setFilter(value: string | null) {
    this.activeFilter.set(value);
    this.filterChange.emit(value);
  }

  toggleAll(checked: boolean) {
    this.selectedIndices.set(
      checked ? new Set(this.filteredData().map((_, i) => i)) : new Set()
    );
    this._emitSelection();
  }

  toggleRow(index: number) {
    this.selectedIndices.update(set => {
      const next = new Set(set);
      next.has(index) ? next.delete(index) : next.add(index);
      return next;
    });
    this._emitSelection();
  }

  clearSelection() {
    this.selectedIndices.set(new Set());
    this.selectionChange.emit([]);
  }

  private _emitSelection() {
    const selected = this.filteredData().filter((_, i) => this.selectedIndices().has(i));
    this.selectionChange.emit(selected);
  }
}
