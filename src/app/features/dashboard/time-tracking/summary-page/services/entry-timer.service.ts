import { Injectable, OnDestroy, signal } from '@angular/core';

import { TimeTrackingEntry } from '@core/models/time-tracking.models';
import {
  formatElapsedHuman,
  formatMins,
  formatSeconds,
  parseDurationToMins,
} from '@core/utils/time-format.utils';

@Injectable()
export class EntryTimerService implements OnDestroy {
  readonly runningEntries  = signal<Map<string, number>>(new Map());
  readonly durationOverrides = signal<Map<string, string>>(new Map());
  readonly stoppedTooltips = signal<Map<string, string>>(new Map());

  private timerHandle: ReturnType<typeof setInterval> | null = null;
  private tooltipTimers = new Map<string, ReturnType<typeof setTimeout>>();

  ngOnDestroy(): void {
    this.clearTimer();
    this.tooltipTimers.forEach((t) => clearTimeout(t));
    this.tooltipTimers.clear();
  }

  start(entryId: string, hours: number, minutes: number): void {
    const initialSecs = hours * 3600 + minutes * 60;
    this.runningEntries.update((map) => new Map(map).set(entryId, initialSecs));
    this.ensureTimer();
  }

  stop(entryId: string): void {
    const elapsed = this.runningEntries().get(entryId);

    this.runningEntries.update((map) => {
      const next = new Map(map);
      next.delete(entryId);
      return next;
    });

    if (this.runningEntries().size === 0) this.clearTimer();

    if (elapsed !== undefined) {
      this.showStoppedTooltip(entryId, elapsed);
    }
  }

  updateDuration(entryId: string, hours: number, minutes: number): void {
    this.durationOverrides.update((map) =>
      new Map(map).set(entryId, formatMins(hours * 60 + minutes)),
    );
  }

  isRunning(entryId: string): boolean {
    return this.runningEntries().has(entryId);
  }

  entryDuration(entry: TimeTrackingEntry): string {
    const secs = this.runningEntries().get(entry.id);
    if (secs !== undefined) return formatSeconds(secs);
    return this.durationOverrides().get(entry.id) ?? entry.duration;
  }

  /** Returns the current elapsed seconds for an entry — running, overridden, or static. */
  entrySeconds(entry: TimeTrackingEntry): number {
    const running = this.runningEntries().get(entry.id);
    if (running !== undefined) return running;
    const override = this.durationOverrides().get(entry.id);
    return parseDurationToMins(override ?? entry.duration) * 60;
  }

  tooltipFor(entryId: string): string | null {
    return this.stoppedTooltips().get(entryId) ?? null;
  }

  private ensureTimer(): void {
    if (this.timerHandle !== null) return;
    this.timerHandle = setInterval(() => {
      this.runningEntries.update((map) => {
        const next = new Map(map);
        for (const [id, secs] of next) next.set(id, secs + 1);
        return next;
      });
    }, 1000);
  }

  private clearTimer(): void {
    if (this.timerHandle !== null) {
      clearInterval(this.timerHandle);
      this.timerHandle = null;
    }
  }

  private showStoppedTooltip(entryId: string, elapsed: number): void {
    this.stoppedTooltips.update((map) =>
      new Map(map).set(entryId, formatElapsedHuman(elapsed)),
    );
    if (this.tooltipTimers.has(entryId)) clearTimeout(this.tooltipTimers.get(entryId)!);
    this.tooltipTimers.set(
      entryId,
      setTimeout(() => {
        this.stoppedTooltips.update((map) => {
          const next = new Map(map);
          next.delete(entryId);
          return next;
        });
        this.tooltipTimers.delete(entryId);
      }, 3500),
    );
  }
}
