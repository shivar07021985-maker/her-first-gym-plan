import type { TimerState } from './types';

/**
 * Timers are stored as timestamps so they stay correct when iOS freezes
 * JavaScript while the screen is locked or the app is in the background.
 */
export function createTimer(seconds: number, now = Date.now()): TimerState {
  return { startedAt: now, endsAt: now + seconds * 1000, totalSeconds: seconds };
}

/** Remaining milliseconds, never below 0. */
export function remainingMs(timer: TimerState, now = Date.now()): number {
  const ref = timer.pausedAt ?? now;
  return Math.max(0, timer.endsAt - ref);
}

/** Remaining whole seconds, rounded up so "1" shows until the timer ends. */
export function remainingSeconds(timer: TimerState, now = Date.now()): number {
  return Math.ceil(remainingMs(timer, now) / 1000);
}

export function isFinished(timer: TimerState, now = Date.now()): boolean {
  return remainingMs(timer, now) <= 0;
}

/** Fraction of the timer that has elapsed, 0..1. */
export function progress(timer: TimerState, now = Date.now()): number {
  const total = timer.totalSeconds * 1000;
  if (total <= 0) return 1;
  return Math.min(1, Math.max(0, 1 - remainingMs(timer, now) / total));
}

export function pauseTimer(timer: TimerState, now = Date.now()): TimerState {
  if (timer.pausedAt !== undefined) return timer;
  return { ...timer, pausedAt: now };
}

export function resumeTimer(timer: TimerState, now = Date.now()): TimerState {
  if (timer.pausedAt === undefined) return timer;
  const pausedFor = now - timer.pausedAt;
  const { pausedAt: _dropped, ...rest } = timer;
  void _dropped;
  return { ...rest, startedAt: timer.startedAt + pausedFor, endsAt: timer.endsAt + pausedFor };
}

export function extendTimer(timer: TimerState, seconds: number): TimerState {
  return {
    ...timer,
    endsAt: timer.endsAt + seconds * 1000,
    totalSeconds: timer.totalSeconds + seconds,
  };
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m > 0 ? `${m}:${String(r).padStart(2, '0')}` : `${r}`;
}

export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h} h ${m} min`;
  if (m > 0) return `${m} min`;
  return `${s} s`;
}
