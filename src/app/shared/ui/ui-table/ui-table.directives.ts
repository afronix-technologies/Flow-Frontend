import { Directive } from '@angular/core';

export interface TableFilterOption {
  label: string;
  value: string;
}

@Directive({ selector: '[uiTableHeader]', standalone: true })
export class UiTableHeader {
  static ngTemplateContextGuard(_dir: UiTableHeader, _ctx: unknown): _ctx is void { return true; }
}

@Directive({ selector: '[uiTableRow]', standalone: true })
export class UiTableRow<T> {
  static ngTemplateContextGuard<T>(_dir: UiTableRow<T>, ctx: unknown): ctx is { $implicit: T; index: number; selected: boolean } { return true; }
}

@Directive({ selector: '[uiTableFooter]', standalone: true })
export class UiTableFooter {
  static ngTemplateContextGuard(_dir: UiTableFooter, _ctx: unknown): _ctx is void { return true; }
}
