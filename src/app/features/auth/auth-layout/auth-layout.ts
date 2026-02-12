import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './auth-layout.html',
  styleUrls: ['./auth-layout.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthLayout {
  currentYear = new Date().getFullYear();
}
