import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { UiToast } from './shared/ui/ui-toast/ui-toast';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, UiToast],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('afronix-wazi');
}
