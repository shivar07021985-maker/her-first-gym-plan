import { describe, expect, it } from 'vitest';
import { program } from '../src/data/program';
import {
  dayStreak,
  nextWorkoutId,
  phaseForWeek,
  sessionsThisWeek,
  setsForWeek,
  todayTask,
  weekNumber,
} from '../src/lib/schedule';
import { defaultSettings } from '../src/lib/storage';
import type { CompletedSession } from '../src/lib/types';

function session(partial: Partial<CompletedSession> & { finishedAt: number }): CompletedSession {
  return {
    id: `s${partial.finishedAt}`,
    type: 'gym',
    workoutId: 'A',
    week: 1,
    phaseId: 'phase1',
    startedAt: partial.finishedAt - 60_000,
    durationSec: 60,
    log: [],
    hurts: [],
    ...partial,
  };
}

describe('weekNumber', () => {
  it('is week 1 on the start date and the next 6 days', () => {
    expect(weekNumber('2026-01-05', new Date(2026, 0, 5))).toBe(1);
    expect(weekNumber('2026-01-05', new Date(2026, 0, 11, 23, 59))).toBe(1);
  });
  it('rolls to week 2 after 7 days and keeps counting', () => {
    expect(weekNumber('2026-01-05', new Date(2026, 0, 12))).toBe(2);
    expect(weekNumber('2026-01-05', new Date(2026, 1, 2))).toBe(5);
  });
  it('treats days before the start as week 1', () => {
    expect(weekNumber('2026-01-05', new Date(2025, 11, 25))).toBe(1);
  });
  it('is not fooled by daylight saving changes', () => {
    // 29 March 2026 is the EU DST switch; 23 hours in that day.
    expect(weekNumber('2026-03-23', new Date(2026, 2, 30))).toBe(2);
  });
});

describe('phase and set rules', () => {
  it('weeks 1-4 are phase 1, week 5 is the locked phase 2', () => {
    expect(phaseForWeek(program, 1).id).toBe('phase1');
    expect(phaseForWeek(program, 4).id).toBe('phase1');
    expect(phaseForWeek(program, 5).id).toBe('phase2');
    expect(phaseForWeek(program, 5).locked).toBe(true);
    expect(phaseForWeek(program, 40).id).toBe('phase3');
  });
  it('weeks 1-2 use 2 sets, weeks 3-4 use 3 sets', () => {
    const p1 = phaseForWeek(program, 1);
    expect(setsForWeek(p1, 1)).toBe(2);
    expect(setsForWeek(p1, 2)).toBe(2);
    expect(setsForWeek(p1, 3)).toBe(3);
    expect(setsForWeek(p1, 4)).toBe(3);
  });
  it('falls back to the last rule past the table', () => {
    expect(setsForWeek(phaseForWeek(program, 1), 9)).toBe(3);
  });
});

describe('A/B alternation', () => {
  const p1 = phaseForWeek(program, 1);
  it('starts with A', () => {
    expect(nextWorkoutId(p1, [])).toBe('A');
  });
  it('alternates from the most recent gym session, ignoring mobility sessions', () => {
    const t = Date.UTC(2026, 0, 10);
    expect(nextWorkoutId(p1, [session({ finishedAt: t, workoutId: 'A' })])).toBe('B');
    expect(
      nextWorkoutId(p1, [
        session({ finishedAt: t, workoutId: 'A' }),
        session({ finishedAt: t + 1, workoutId: 'B' }),
        session({ finishedAt: t + 2, type: 'mobility', workoutId: undefined }),
      ]),
    ).toBe('A');
  });
  it('uses the most recent by time, not by array order', () => {
    const t = Date.UTC(2026, 0, 10);
    expect(nextWorkoutId(p1, [session({ finishedAt: t + 5, workoutId: 'B' }), session({ finishedAt: t, workoutId: 'A' })])).toBe('A');
  });
});

describe('todayTask', () => {
  const monday = new Date(2026, 0, 5, 9, 0); // Monday
  const tuesday = new Date(2026, 0, 6, 9, 0);
  const settings = { ...defaultSettings(monday), startDate: '2026-01-05', gymDays: [1, 3, 5] };

  it('is a gym day on Monday with Workout A', () => {
    const t = todayTask(program, settings, [], monday);
    expect(t.type).toBe('gym');
    expect(t.title).toBe('Gym: Workout A');
  });
  it('is mobility only on Tuesday', () => {
    expect(todayTask(program, settings, [], tuesday).title).toBe('Mobility only');
  });
  it('switches to mobility once the gym session is done today', () => {
    const done = session({ finishedAt: monday.getTime() + 3_600_000, workoutId: 'A' });
    const t = todayTask(program, settings, [done], monday);
    expect(t.type).toBe('mobility');
    expect(t.gymDoneToday).toBe(true);
    expect(t.workoutId).toBe('B');
  });
});

describe('weekly stats and streak', () => {
  it('counts gym and mobility days in the current Monday-based week', () => {
    const wed = new Date(2026, 0, 7, 12);
    const sessions = [
      session({ finishedAt: new Date(2026, 0, 5, 10).getTime(), workoutId: 'A' }),
      session({ finishedAt: new Date(2026, 0, 6, 10).getTime(), type: 'mobility' }),
      session({ finishedAt: new Date(2026, 0, 6, 18).getTime(), type: 'mobility' }),
      session({ finishedAt: new Date(2025, 11, 31, 10).getTime(), workoutId: 'A' }), // last week
    ];
    expect(sessionsThisWeek(sessions, wed)).toEqual({ gym: 1, mobility: 2 });
  });
  it('counts consecutive days ending today or yesterday', () => {
    const today = new Date(2026, 0, 8, 12);
    const sessions = [5, 6, 7].map((d) => session({ finishedAt: new Date(2026, 0, d, 10).getTime() }));
    expect(dayStreak(sessions, today)).toBe(3);
    expect(dayStreak(sessions, new Date(2026, 0, 10, 12))).toBe(0);
  });
});
