import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';

interface CalendarCell {
  date: Date;
  dayNumber: number;
  isCurrentMonth: boolean;
  isSelected: boolean;
  isToday: boolean;
}

@Component({
  selector: 'ui-calendar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-calendar.html',
  styleUrl: './ui-calendar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiCalendar {
  selectedDate = input<Date | null>(null);
  valueChange = output<Date>();

  private readonly viewedMonth = signal(this.startOfMonth(this.selectedDate() ?? new Date()));

  protected readonly weekdayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  protected readonly monthLabel = computed(() =>
    new Intl.DateTimeFormat('en-GB', {
      month: 'long',
      year: 'numeric',
    }).format(this.viewedMonth()),
  );

  protected readonly cells = computed(() => {
    const monthStart = this.viewedMonth();
    const gridStart = new Date(monthStart);
    gridStart.setDate(monthStart.getDate() - monthStart.getDay());

    const selected = this.selectedDate();
    const today = new Date();

    return Array.from({ length: 35 }, (_, index) => {
      const date = new Date(gridStart);
      date.setDate(gridStart.getDate() + index);

      return {
        date,
        dayNumber: date.getDate(),
        isCurrentMonth: date.getMonth() === monthStart.getMonth(),
        isSelected: selected ? this.isSameDay(date, selected) : false,
        isToday: this.isSameDay(date, today),
      } satisfies CalendarCell;
    });
  });

  constructor() {
    const selected = this.selectedDate();
    if (selected) {
      this.viewedMonth.set(this.startOfMonth(selected));
    }
  }

  protected goToPreviousMonth(): void {
    const next = new Date(this.viewedMonth());
    next.setMonth(next.getMonth() - 1);
    this.viewedMonth.set(this.startOfMonth(next));
  }

  protected goToNextMonth(): void {
    const next = new Date(this.viewedMonth());
    next.setMonth(next.getMonth() + 1);
    this.viewedMonth.set(this.startOfMonth(next));
  }

  protected selectDate(date: Date): void {
    this.valueChange.emit(new Date(date));
    this.viewedMonth.set(this.startOfMonth(date));
  }

  private startOfMonth(value: Date): Date {
    return new Date(value.getFullYear(), value.getMonth(), 1);
  }

  private isSameDay(left: Date, right: Date): boolean {
    return (
      left.getFullYear() === right.getFullYear()
      && left.getMonth() === right.getMonth()
      && left.getDate() === right.getDate()
    );
  }
}
