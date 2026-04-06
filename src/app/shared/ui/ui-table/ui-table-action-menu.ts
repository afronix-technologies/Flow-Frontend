import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  OnDestroy,
  input,
  signal,
  computed,
} from '@angular/core';
import { NgStyle } from '@angular/common';

export interface TableActionItem {
  label: string;
  icon?: string;
  danger?: boolean;
  action: () => void;
}

@Component({
  selector: 'ui-table-action-menu',
  standalone: true,
  imports: [NgStyle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="uitam-wrap">
      <button #triggerBtn type="button" class="uitam-trigger" (click)="toggle(triggerBtn)">
        <i class="pi pi-ellipsis-v"></i>
      </button>

      @if (showDropdown()) {
        <div
          class="uitam-dropdown"
          [class.uitam-closing]="closing()"
          [ngStyle]="dropdownPos()">
          @for (item of actions(); track item.label) {
            <button
              type="button"
              class="uitam-item"
              [class.uitam-item-danger]="item.danger"
              (click)="run(item)">
              @if (item.icon) {
                <i class="pi {{ item.icon }} uitam-item-icon"></i>
              }
              {{ item.label }}
            </button>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    ui-table-action-menu { display: inline-block; }

    .uitam-wrap {
      position: relative;
      display: inline-block;
    }

    .uitam-trigger {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 30px;
      height: 30px;
      border-radius: 8px;
      border: none;
      background: transparent;
      color: #94a3b8;
      cursor: pointer;
      font-size: 0.875rem;
      transition: background 0.15s, color 0.15s;
    }

    .uitam-trigger:hover {
      background: #f1f5f9;
      color: #475569;
    }

    /* ── Dropdown ───────────────────────────────────────── */
    .uitam-dropdown {
      position: fixed;
      min-width: 168px;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.10);
      z-index: 1000;
      overflow: hidden;
      padding: 4px;
      animation: uitam-fade-in 0.15s ease forwards;
    }

    .uitam-dropdown.uitam-closing {
      animation: uitam-fade-out 0.12s ease forwards;
      pointer-events: none;
    }

    @keyframes uitam-fade-in {
      from { opacity: 0; transform: scale(0.97); }
      to   { opacity: 1; transform: scale(1); }
    }

    @keyframes uitam-fade-out {
      from { opacity: 1; }
      to   { opacity: 0; }
    }

    /* ── Items ──────────────────────────────────────────── */
    .uitam-item {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 0.5rem 0.75rem;
      font-size: 0.8125rem;
      color: #334155;
      background: transparent;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      text-align: left;
      transition: background 0.12s;
    }

    .uitam-item:hover { background: #f8fafc; }

    .uitam-item-icon { font-size: 0.75rem; color: #64748b; }

    .uitam-item-danger                  { color: #ef4444; }
    .uitam-item-danger .uitam-item-icon { color: #ef4444; }
    .uitam-item-danger:hover            { background: #fef2f2; }
  `],
})
export class UiTableActionMenu implements OnDestroy {
  private static current: UiTableActionMenu | null = null;

  actions    = input.required<TableActionItem[]>();
  open       = signal(false);
  closing    = signal(false);
  dropdownPos = signal<Record<string, string>>({});

  showDropdown = computed(() => this.open() || this.closing());

  // openUpward is now derived from dropdownPos, kept for compat
  openUpward = signal(false);

  private readonly CLOSE_MS = 120;
  private closeTimer: ReturnType<typeof setTimeout> | null = null;
  private openTimer:  ReturnType<typeof setTimeout> | null = null;
  private readonly outsideClick = () => this.startClose();

  toggle(btn: HTMLButtonElement) {
    this.open() ? this.startClose() : this.startOpen(btn);
  }

  run(item: TableActionItem) {
    item.action();
    this.startClose();
  }

  forceClose() {
    if (this.openTimer)  { clearTimeout(this.openTimer);  this.openTimer  = null; }
    if (this.closeTimer) { clearTimeout(this.closeTimer); this.closeTimer = null; }
    this.open.set(false);
    this.closing.set(false);
    document.removeEventListener('click', this.outsideClick);
  }

  ngOnDestroy() {
    if (this.openTimer)  clearTimeout(this.openTimer);
    if (this.closeTimer) clearTimeout(this.closeTimer);
    document.removeEventListener('click', this.outsideClick);
    if (UiTableActionMenu.current === this) UiTableActionMenu.current = null;
  }

  private startOpen(btn: HTMLButtonElement) {
    if (this.closeTimer) { clearTimeout(this.closeTimer); this.closeTimer = null; }

    if (UiTableActionMenu.current && UiTableActionMenu.current !== this) {
      UiTableActionMenu.current.forceClose();
    }
    UiTableActionMenu.current = this;

    const rect = btn.getBoundingClientRect();
    const openUp = window.innerHeight - rect.bottom < 220;
    this.openUpward.set(openUp);

    // Position the fixed dropdown aligned to the trigger button
    const pos: Record<string, string> = {
      right: `${window.innerWidth - rect.right}px`,
    };
    if (openUp) {
      pos['bottom'] = `${window.innerHeight - rect.top + 4}px`;
    } else {
      pos['top'] = `${rect.bottom + 4}px`;
    }
    this.dropdownPos.set(pos);

    this.closing.set(false);
    this.open.set(true);
    this.openTimer = setTimeout(() => {
      this.openTimer = null;
      document.addEventListener('click', this.outsideClick, { once: true });
    }, 0);
  }

  private startClose() {
    if (!this.open()) return;
    document.removeEventListener('click', this.outsideClick);
    this.closing.set(true);
    this.closeTimer = setTimeout(() => {
      this.open.set(false);
      this.closing.set(false);
      if (UiTableActionMenu.current === this) UiTableActionMenu.current = null;
    }, this.CLOSE_MS);
  }
}
