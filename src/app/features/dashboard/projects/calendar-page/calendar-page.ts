import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { PageHeader } from '@shared/ui/page-header/page-header';

@Component({
  selector: 'app-calendar-page',
  standalone: true,
  imports: [CommonModule, UiButton, PageHeader],
  templateUrl: './calendar-page.html',
  styleUrls: ['./calendar-page.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarPage {}
