import {
  Component,
  ChangeDetectionStrategy,
  ContentChild,
  TemplateRef,
  input,
  output,
  signal,
  computed,
  ViewEncapsulation,
} from '@angular/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { UiEmptyState } from '@shared/ui/ui-empty-state/ui-empty-state';
import { UiTableHeader, UiTableRow, UiTableFooter, TableFilterOption } from './ui-table.directives';

export { UiTableHeader, UiTableRow, UiTableFooter };
export type { TableFilterOption };

@Component({
  selector: 'ui-table',
  standalone: true,
  imports: [NgTemplateOutlet, NgClass, FormsModule, UiEmptyState],
  templateUrl: './ui-table.html',
  styleUrl: './ui-table.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class UiTable<T> {
  // ── Inputs ────────────────────────────────────────────
  data              = input.required<T[]>();
  emptyTitle        = input<string>('No data available');
  emptyDescription  = input<string>('');
  emptyIcon         = input<string>('pi-inbox');
  selectable        = input<boolean>(false);
  showSerialNumber  = input<boolean>(false);
  searchable        = input<boolean>(false);
  searchPlaceholder = input<string>('Search...');
  filterOptions     = input<TableFilterOption[]>([]);
  paginate          = input<boolean>(false);
  pageSize          = input<number>(10);

  // ── Outputs ───────────────────────────────────────────
  selectionChange = output<T[]>();
  filterChange    = output<string | null>();

  // ── Templates ─────────────────────────────────────────
  @ContentChild(UiTableHeader, { read: TemplateRef }) headerTemplate!: TemplateRef<void>;
  @ContentChild(UiTableRow,    { read: TemplateRef }) rowTemplate!: TemplateRef<{ $implicit: T; index: number; selected: boolean }>;
  @ContentChild(UiTableFooter, { read: TemplateRef }) footerTemplate?: TemplateRef<void>;

  // ── State ─────────────────────────────────────────────
  searchQuery     = signal('');
  activeFilter    = signal<string | null>(null);
  selectedIndices = signal<Set<number>>(new Set());
  currentPage     = signal(1);

  filteredData = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    return q
      ? this.data().filter(item => JSON.stringify(item).toLowerCase().includes(q))
      : this.data();
  });

  totalPages  = computed(() => Math.ceil(this.filteredData().length / this.pageSize()));
  pageOffset  = computed(() => (this.currentPage() - 1) * this.pageSize());
  pageEnd     = computed(() => Math.min(this.pageOffset() + this.pageSize(), this.filteredData().length));
  pagedData   = computed(() =>
    this.paginate()
      ? this.filteredData().slice(this.pageOffset(), this.pageEnd())
      : this.filteredData()
  );

  allSelected  = computed(() => this.filteredData().length > 0 && this.selectedIndices().size === this.filteredData().length);
  someSelected = computed(() => this.selectedIndices().size > 0 && !this.allSelected());

  pageNumbers = computed(() => {
    const total = this.totalPages();
    const cur   = this.currentPage();
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

    const pages: number[] = [1];
    if (cur > 3) pages.push(-1);
    for (let p = Math.max(2, cur - 1); p <= Math.min(total - 1, cur + 1); p++) pages.push(p);
    if (cur < total - 2) pages.push(-1);
    pages.push(total);
    return pages;
  });

  // ── Handlers ──────────────────────────────────────────
  onSearchChange(query: string) {
    this.searchQuery.set(query);
    this.currentPage.set(1);
    this.selectedIndices.set(new Set());
  }

  setFilter(value: string | null) {
    this.activeFilter.set(value);
    this.currentPage.set(1);
    this.filterChange.emit(value);
  }

  goToPage(p: number) {
    this.currentPage.set(Math.max(1, Math.min(p, this.totalPages())));
  }

  toggleAll(checked: boolean) {
    this.selectedIndices.set(checked ? new Set(this.filteredData().map((_, i) => i)) : new Set());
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
