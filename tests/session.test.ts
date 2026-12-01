import { describe, expect, it } from 'vitest';
import { program } from '../src/data/program';
import { buildSteps, newSession } from '../src/lib/sessionBuilder';
import {
  completeSet,
  currentStep,
  extendRest,
  finalize,
  holdFinished,
  pauseSession,
  restFinished,
  resumeSession,
  skipExercise,
  startHold,
  switchFinished,
} from '../src/lib/sessionEngine';
import { migrate } from '../src/lib/storage';

describe('session builder', () => {
  it('builds a gym session: treadmill, mobility, workout, hinge', () => {
    const steps = buildSteps(program, 'gym', 1, 'A');
    expect(steps[0].exerciseId).toBe('treadmill');
    expect(steps[0].kind).toBe('timed');
    expect(steps[0].holdSeconds).toBe(300);
    expect(steps.filter((s) => s.block === 'mobility').length).toBeGreaterThan(0);
    expect(steps[steps.length - 1].exerciseId).toBe('hipHinge');
  });

  it('uses 2 sets in weeks 1-2 and 3 sets in weeks 3-4', () => {
    const w1 = buildSteps(program, 'gym', 1, 'A').filter((s) => s.exerciseId === 'legPress');
    const w3 = buildSteps(program, 'gym', 3, 'A').filter((s) => s.exerciseId === 'legPress');
    expect(w1).toHaveLength(2);
    expect(w3).toHaveLength(3);
    expect(w3[2].setIndex).toBe(3);
    expect(w3[2].totalSets).toBe(3);
  });

  it('splits per-side rep exercises into left then right, resting only after right', () => {
    const steps = buildSteps(program, 'gym', 1, 'A').filter((s) => s.exerciseId === 'deadBug');
    expect(steps.map((s) => s.side)).toEqual(['left', 'right', 'left', 'right']);
    expect(steps[0].restSeconds).toBe(0);
    expect(steps[1].restSeconds).toBe(45);
  });

  it('keeps per-side holds as one step with two countdowns', () => {
    const steps = buildSteps(program, 'mobility', 1).filter((s) => s.exerciseId === 'hipFlexorStretch');
    expect(steps).toHaveLength(1);
    expect(steps[0].perSideHold).toBe(true);
    expect(steps[0].holdSeconds).toBe(30);
  });

  it('gives the supported deep squat 3 rounds with 20 s rest', () => {
    const steps = buildSteps(program, 'mobility', 1).filter((s) => s.exerciseId === 'deepSquatHold');
    expect(steps).toHaveLength(3);
    expect(steps.every((s) => s.restSeconds === 20 && s.holdSeconds === 20)).toBe(true);
  });

  it('mobility-only sessions have no treadmill, workout or hinge', () => {
    const steps = buildSteps(program, 'mobility', 2);
    expect(steps.every((s) => s.block === 'mobility')).toBe(true);
  });
});

describe('session engine', () => {
  const t0 = 1_700_000_000_000;

  it('completing a set starts the rest timer and then moves on', () => {
    let s = newSession(program, 'gym', 1, 'A', t0);
    const legPressIndex = s.steps.findIndex((st) => st.exerciseId === 'legPress');
    s = { ...s, stepIndex: legPressIndex };
    s = completeSet(s, { reps: 12, weight: 30 }, t0);
    expect(s.mode).toBe('rest');
    expect(s.timer?.totalSeconds).toBe(90);
    expect(s.log[0]).toMatchObject({ exerciseId: 'legPress', reps: 12, weight: 30, targetReps: 12, status: 'done' });
    s = extendRest(s, 15);
    expect(s.timer?.totalSeconds).toBe(105);
    s = restFinished(s);
    expect(s.mode).toBe('exercise');
    expect(currentStep(s)?.setIndex).toBe(2);
  });

  it('runs a per-side hold: hold, switch, hold, done', () => {
    let s = newSession(program, 'mobility', 1, undefined, t0);
    const idx = s.steps.findIndex((st) => st.exerciseId === 'hipFlexorStretch');
    s = { ...s, stepIndex: idx };
    s = startHold(s, t0);
    expect(s.mode).toBe('hold');
    expect(s.holdStage).toBe(1);
    s = holdFinished(s, t0 + 30_000);
    expect(s.mode).toBe('switch');
    s = switchFinished(s, t0 + 35_000);
    expect(s.mode).toBe('hold');
    expect(s.holdStage).toBe(2);
    s = holdFinished(s, t0 + 65_000);
    expect(s.stepIndex).toBe(idx + 1);
    expect(s.log).toHaveLength(1);
  });

  it('"this hurts" skips every remaining set of that exercise and records it', () => {
    let s = newSession(program, 'gym', 3, 'A', t0);
    const idx = s.steps.findIndex((st) => st.exerciseId === 'legPress');
    s = { ...s, stepIndex: idx };
    s = skipExercise(s, 'hurt', t0);
    expect(currentStep(s)?.exerciseId).toBe('latPulldown');
    expect(s.log.filter((l) => l.exerciseId === 'legPress' && l.status === 'hurt')).toHaveLength(3);
    expect(s.hurts).toEqual(['legPress']);
  });

  it('pausing freezes the timer and excludes paused time from the duration', () => {
    let s = newSession(program, 'gym', 1, 'A', t0);
    s = startHold(s, t0);
    s = pauseSession(s, t0 + 10_000);
    s = resumeSession(s, t0 + 70_000);
    expect(s.pausedMs).toBe(60_000);
    expect(s.timer?.endsAt).toBe(t0 + 300_000 + 60_000);
    const done = finalize(s, { rating: 3 }, t0 + 100_000);
    expect(done.durationSec).toBe(40);
    expect(done.rating).toBe(3);
  });

  it('ends on the summary after the last step', () => {
    let s = newSession(program, 'mobility', 1, undefined, t0);
    while (s.mode !== 'summary') {
      const step = currentStep(s)!;
      if (s.mode === 'exercise') s = step.kind === 'timed' ? startHold(s, t0) : completeSet(s, { reps: 8 }, t0);
      else if (s.mode === 'hold') s = holdFinished(s, t0);
      else if (s.mode === 'switch') s = switchFinished(s, t0);
      else if (s.mode === 'rest') s = restFinished(s);
    }
    expect(s.log.length).toBeGreaterThanOrEqual(s.steps.length);
  });
});

describe('storage migration', () => {
  it('fills defaults for missing fields and keeps sessions', () => {
    const d = migrate({ version: 1, settings: { sound: false }, sessions: [{ id: 'x' }] });
    expect(d.settings.sound).toBe(false);
    expect(d.settings.gymDays).toEqual([1, 3, 5]);
    expect(d.sessions).toHaveLength(1);
    expect(d.version).toBe(1);
  });
  it('returns defaults for garbage', () => {
    expect(migrate('nope').sessions).toEqual([]);
    expect(migrate(null).equipmentNotes).toEqual({});
  });
});
