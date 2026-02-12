import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from './toast';
import { slideInRightAnimation } from '../../animations/slide.animation';

@Component({
  selector: 'ui-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-toast.html',
  styleUrls: ['./ui-toast.css'],
  animations: [slideInRightAnimation],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiToast {
  toastService = inject(ToastService);

  remove(id: string) {
    this.toastService.remove(id);
  }
}
