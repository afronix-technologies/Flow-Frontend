import {
  AfterContentInit,
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  Directive,
  input,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Directive({
  selector: '[summaryCardIcon]',
  standalone: true,
})
export class SummaryCardIconSlot {}

@Directive({
  selector: '[summaryCardValue]',
  standalone: true,
})
export class SummaryCardValueSlot {}

export type StatCardTone = 'neutral' | 'blue' | 'green' | 'amber' | 'red' | 'purple';

@Component({
  selector: 'ui-summary-stat-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-summary-stat-card.html',
  styleUrls: ['./ui-summary-stat-card.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiSummaryStatCard implements AfterContentInit {
  @ContentChild(SummaryCardIconSlot) private readonly iconSlot?: SummaryCardIconSlot;

  readonly label = input('');
  readonly description = input('');
  readonly tone = input<StatCardTone>('neutral');
  readonly hasProjectedIcon = signal(false);

  ngAfterContentInit(): void {
    this.hasProjectedIcon.set(!!this.iconSlot);
  }
}
