import { describe, expect, it } from 'vitest';
import {
  createTimer,
  extendTimer,
  formatClock,
  isFinished,
  pauseTimer,
  progress,
  remainingMs,
  remainingSeconds,
  resumeTimer,
} from '../src/lib/timer';

describe('rest timer maths', () => {
  const t0 = 1_700_000_000_000;

  it('computes remaining time from timestamps, not from ticks', () => {
    const t = createTimer(90, t0);
    expect(remainingSeconds(t, t0)).toBe(90);
    expect(remainingSeconds(t, t0 + 30_000)).toBe(60);
    // The phone was locked for 2 minutes: the timer is simply over.
    expect(remainingSeconds(t, t0 + 120_000)).toBe(0);
    expect(isFinished(t, t0 + 120_000)).toBe(true);
    expect(remainingMs(t, t0 + 999_999)).toBe(0);
  });

  it('rounds up so "1" shows until the very end', () => {
    const t = createTimer(10, t0);
    expect(remainingSeconds(t, t0 + 9_001)).toBe(1);
    expect(remainingSeconds(t, t0 + 9_999)).toBe(1);
    expect(remainingSeconds(t, t0 + 10_000)).toBe(0);
  });

  it('adds 15 seconds without shifting the start', () => {
    const t = extendTimer(createTimer(60, t0), 15);
    expect(t.totalSeconds).toBe(75);
    expect(remainingSeconds(t, t0 + 60_000)).toBe(15);
    expect(t.startedAt).toBe(t0);
  });

  it('pauses and resumes keeping the remaining time', () => {
    let t = createTimer(60, t0);
    t = pauseTimer(t, t0 + 20_000);
    expect(remainingSeconds(t, t0 + 50_000)).toBe(40); // frozen while paused
    t = resumeTimer(t, t0 + 50_000);
    expect(t.pausedAt).toBeUndefined();
    expect(remainingSeconds(t, t0 + 50_000)).toBe(40);
    expect(remainingSeconds(t, t0 + 90_000)).toBe(0);
  });

  it('pausing twice or resuming an unpaused timer is harmless', () => {
    const t = createTimer(60, t0);
    expect(resumeTimer(t, t0 + 5_000)).toEqual(t);
    const p = pauseTimer(t, t0 + 1_000);
    expect(pauseTimer(p, t0 + 2_000)).toEqual(p);
  });

  it('reports progress 0..1', () => {
    const t = createTimer(100, t0);
    expect(progress(t, t0)).toBe(0);
    expect(progress(t, t0 + 25_000)).toBeCloseTo(0.25);
    expect(progress(t, t0 + 500_000)).toBe(1);
  });

  it('formats clocks', () => {
    expect(formatClock(90)).toBe('1:30');
    expect(formatClock(300)).toBe('5:00');
    expect(formatClock(7)).toBe('7');
    expect(formatClock(0)).toBe('0');
  });
});
