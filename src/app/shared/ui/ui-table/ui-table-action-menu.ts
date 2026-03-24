import {
  Component,
  ChangeDetectionStrategy,
  HostListener,
  ViewEncapsulation,
  input,
  signal,
  ElementRef,
  inject,
} from '@angular/core';

export interface TableActionItem {
  label: string;
  icon?: string;
  danger?: boolean;
  action: () => void;
}

@Component({
  selector: 'ui-table-action-menu',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="uitam-wrap" (click)="$event.stopPropagation()">
      <button type="button" class="uitam-trigger" (click)="toggle($event)">
        <i class="pi pi-ellipsis-v"></i>
      </button>

      @if (open()) {
        <div class="uitam-dropdown" [style.top.px]="dropTop()" [style.left.px]="dropLeft()">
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
    ui-table-action-menu {
      display: inline-block;
    }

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
      transition: background 0.15s, color 0.15s;
      font-size: 0.875rem;
    }

    .uitam-trigger:hover {
      background: #f1f5f9;
      color: #475569;
    }

    .uitam-dropdown {
      position: fixed;
      min-width: 172px;
      background: rgba(248, 250, 255, 0.55);
      backdrop-filter: blur(20px) saturate(200%) brightness(1.08);
      -webkit-backdrop-filter: blur(20px) saturate(200%) brightness(1.08);
      border: 1px solid rgba(203, 213, 255, 0.55);
      border-top: 1px solid rgba(255, 255, 255, 0.85);
      border-radius: 14px;
      box-shadow:
        0 12px 40px rgba(99, 102, 241, 0.12),
        0 2px 8px rgba(0, 0, 0, 0.08),
        inset 0 1px 0 rgba(255, 255, 255, 0.9);
      z-index: 9999;
      padding: 4px;
    }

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

    .uitam-item:hover {
      background: rgba(241, 245, 249, 0.7);
    }

    .uitam-item-icon {
      font-size: 0.75rem;
      color: #64748b;
    }

    .uitam-item-danger {
      color: #ef4444;
    }

    .uitam-item-danger .uitam-item-icon {
      color: #ef4444;
    }

    .uitam-item-danger:hover {
      background: rgba(254, 242, 242, 0.7);
    }
  `],
})
export class UiTableActionMenu {
  actions = input.required<TableActionItem[]>();

  private readonly el = inject(ElementRef);

  open     = signal(false);
  dropTop  = signal(0);
  dropLeft = signal(0);

  toggle(event: MouseEvent) {
    if (this.open()) {
      this.open.set(false);
      return;
    }
    const btn = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.dropTop.set(btn.bottom + 6);
    this.dropLeft.set(btn.right - 172);   // align right edge to button right
    this.open.set(true);
  }

  run(item: TableActionItem) {
    item.action();
    this.open.set(false);
  }

  @HostListener('document:click')
  onDocumentClick() {
    this.open.set(false);
  }
}
