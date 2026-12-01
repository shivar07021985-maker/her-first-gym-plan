import { createTimer, extendTimer, pauseTimer, resumeTimer } from './timer';
import type { ActiveSession, CompletedSession, SetLog, Step } from './types';
import { targetRepCount } from './progression';

export const SWITCH_SECONDS = 5;

export function currentStep(s: ActiveSession): Step | undefined {
  return s.steps[s.stepIndex];
}

export function nextStepPreview(s: ActiveSession): Step | undefined {
  return s.steps[s.stepIndex + 1];
}

function advance(s: ActiveSession): ActiveSession {
  const stepIndex = s.stepIndex + 1;
  if (stepIndex >= s.steps.length) {
    return { ...s, stepIndex: s.steps.length, mode: 'summary', timer: undefined, holdStage: 1 };
  }
  return { ...s, stepIndex, mode: 'exercise', timer: undefined, holdStage: 1 };
}

function afterStep(s: ActiveSession, now: number): ActiveSession {
  const step = currentStep(s);
  const isLast = s.stepIndex >= s.steps.length - 1;
  if (step && step.restSeconds > 0 && !isLast) {
    return { ...s, mode: 'rest', timer: createTimer(step.restSeconds, now), holdStage: 1 };
  }
  return advance(s);
}

export function startHold(s: ActiveSession, now = Date.now()): ActiveSession {
  const step = currentStep(s);
  if (!step || step.kind !== 'timed') return s;
  return { ...s, mode: 'hold', timer: createTimer(step.holdSeconds ?? 30, now) };
}

/** Called when the hold countdown reaches zero (or she taps "Done early"). */
export function holdFinished(s: ActiveSession, now = Date.now()): ActiveSession {
  const step = currentStep(s);
  if (!step) return s;
  if (step.perSideHold && s.holdStage === 1) {
    return { ...s, mode: 'switch', timer: createTimer(SWITCH_SECONDS, now) };
  }
  const log: SetLog = {
    stepId: step.id,
    exerciseId: step.exerciseId,
    block: step.block,
    setIndex: step.setIndex,
    holdSeconds: step.holdSeconds,
    status: 'done',
    at: now,
  };
  return afterStep({ ...s, log: [...s.log, log] }, now);
}

/** Called when the "Switch sides" countdown ends or she taps "Start now". */
export function switchFinished(s: ActiveSession, now = Date.now()): ActiveSession {
  const step = currentStep(s);
  if (!step) return s;
  return { ...s, mode: 'hold', holdStage: 2, timer: createTimer(step.holdSeconds ?? 30, now) };
}

export function completeSet(
  s: ActiveSession,
  result: { reps?: number; weight?: number },
  now = Date.now(),
): ActiveSession {
  const step = currentStep(s);
  if (!step) return s;
  const log: SetLog = {
    stepId: step.id,
    exerciseId: step.exerciseId,
    block: step.block,
    setIndex: step.setIndex,
    side: step.side,
    reps: result.reps,
    targetReps: targetRepCount(step.targetReps),
    weight: result.weight,
    status: 'done',
    at: now,
  };
  return afterStep({ ...s, log: [...s.log, log] }, now);
}

export function restFinished(s: ActiveSession): ActiveSession {
  if (s.mode !== 'rest') return s;
  return advance(s);
}

export function extendRest(s: ActiveSession, seconds = 15): ActiveSession {
  if (s.mode !== 'rest' || !s.timer) return s;
  return { ...s, timer: extendTimer(s.timer, seconds) };
}

/** Skip the current exercise (all its remaining sets). */
export function skipExercise(
  s: ActiveSession,
  status: 'skipped' | 'hurt',
  now = Date.now(),
): ActiveSession {
  const step = currentStep(s);
  if (!step) return s;
  const log = [...s.log];
  let idx = s.stepIndex;
  while (idx < s.steps.length && s.steps[idx].exerciseId === step.exerciseId) {
    const st = s.steps[idx];
    log.push({
      stepId: st.id,
      exerciseId: st.exerciseId,
      block: st.block,
      setIndex: st.setIndex,
      side: st.side,
      status,
      at: now,
    });
    idx += 1;
  }
  const hurts = status === 'hurt' && !s.hurts.includes(step.exerciseId) ? [...s.hurts, step.exerciseId] : s.hurts;
  const next: ActiveSession = { ...s, log, hurts, stepIndex: idx - 1, timer: undefined, holdStage: 1 };
  return advance(next);
}

export function pauseSession(s: ActiveSession, now = Date.now()): ActiveSession {
  if (s.pausedAt !== undefined) return s;
  return { ...s, pausedAt: now, timer: s.timer ? pauseTimer(s.timer, now) : undefined };
}

export function resumeSession(s: ActiveSession, now = Date.now()): ActiveSession {
  if (s.pausedAt === undefined) return s;
  return {
    ...s,
    pausedAt: undefined,
    pausedMs: s.pausedMs + (now - s.pausedAt),
    timer: s.timer ? resumeTimer(s.timer, now) : undefined,
  };
}

export function endEarly(s: ActiveSession, now = Date.now()): ActiveSession {
  const resumed = resumeSession(s, now);
  return { ...resumed, mode: 'summary', timer: undefined };
}

export function activeSeconds(s: ActiveSession, now = Date.now()): number {
  const pausedNow = s.pausedAt !== undefined ? now - s.pausedAt : 0;
  return Math.max(0, Math.round((now - s.startedAt - s.pausedMs - pausedNow) / 1000));
}

export function finalize(
  s: ActiveSession,
  extra: { rating?: number; note?: string },
  now = Date.now(),
): CompletedSession {
  return {
    id: s.id,
    type: s.type,
    workoutId: s.workoutId,
    week: s.week,
    phaseId: s.phaseId,
    startedAt: s.startedAt,
    finishedAt: now,
    durationSec: activeSeconds(s, now),
    log: s.log,
    hurts: s.hurts,
    rating: extra.rating,
    note: extra.note?.trim() || undefined,
  };
}

/** 0..1 progress for the whole session. */
export function sessionProgress(s: ActiveSession): number {
  if (s.steps.length === 0) return 1;
  if (s.mode === 'summary') return 1;
  return s.stepIndex / s.steps.length;
}
