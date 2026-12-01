import { describe, expect, it } from 'vitest';
import { readyToProgress, targetRepCount, weightHistory } from '../src/lib/progression';
import type { CompletedSession, SetLog } from '../src/lib/types';

function gym(finishedAt: number, sets: Partial<SetLog>[]): CompletedSession {
  return {
    id: `g${finishedAt}`,
    type: 'gym',
    workoutId: 'A',
    week: 1,
    phaseId: 'phase1',
    startedAt: finishedAt - 1000,
    finishedAt,
    durationSec: 1,
    hurts: [],
    log: sets.map((s, i) => ({
      stepId: `x${i}`,
      exerciseId: 'legPress',
      block: 'workout',
      setIndex: i + 1,
      status: 'done',
      at: finishedAt,
      targetReps: 12,
      reps: 12,
      weight: 30,
      ...s,
    })),
  };
}

describe('progression hint', () => {
  it('needs two sessions with the exercise', () => {
    expect(readyToProgress('legPress', [gym(1, [{}, {}])])).toBe(false);
  });
  it('shows when all target reps were hit at the same weight twice in a row', () => {
    expect(readyToProgress('legPress', [gym(1, [{}, {}]), gym(2, [{}, {}])])).toBe(true);
  });
  it('does not show when a set fell short of the target', () => {
    expect(readyToProgress('legPress', [gym(1, [{}, { reps: 10 }]), gym(2, [{}, {}])])).toBe(false);
  });
  it('does not show when the weight changed between the two sessions', () => {
    expect(readyToProgress('legPress', [gym(1, [{ weight: 25 }, { weight: 25 }]), gym(2, [{}, {}])])).toBe(false);
  });
  it('does not show when the weight changed within a session', () => {
    expect(readyToProgress('legPress', [gym(1, [{ weight: 25 }, { weight: 30 }]), gym(2, [{}, {}])])).toBe(false);
  });
  it('ignores skipped sets and older sessions', () => {
    const older = gym(1, [{ reps: 5 }, { reps: 5 }]);
    expect(readyToProgress('legPress', [older, gym(2, [{}, {}]), gym(3, [{}, {}])])).toBe(true);
    expect(readyToProgress('legPress', [gym(2, [{}, { status: 'skipped', reps: undefined }]), gym(3, [{}, {}])])).toBe(false);
  });
  it('uses the top of a rep range as the target', () => {
    expect(targetRepCount([8, 10])).toBe(10);
    expect(targetRepCount(12)).toBe(12);
    expect(targetRepCount(undefined)).toBeUndefined();
  });
  it('builds a weight history with the heaviest set per session', () => {
    const h = weightHistory('legPress', [gym(2, [{ weight: 30 }, { weight: 32.5 }]), gym(1, [{ weight: 25 }])]);
    expect(h).toEqual([
      { at: 1, weight: 25 },
      { at: 2, weight: 32.5 },
    ]);
  });
});
