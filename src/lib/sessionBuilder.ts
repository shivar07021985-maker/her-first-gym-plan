import { getExercise } from '../data/program';
import { phaseForWeek, setsForWeek } from './schedule';
import type { ActiveSession, BlockId, Prescription, Program, SessionType, Step } from './types';

function stepsFor(
  p: Prescription,
  block: BlockId,
  blockTitle: string,
  defaultSets: number,
  prefix: string,
): Step[] {
  const ex = getExercise(p.exerciseId);
  const totalSets = p.sets ?? defaultSets;
  const steps: Step[] = [];
  for (let set = 1; set <= totalSets; set += 1) {
    const base = {
      block,
      blockTitle,
      exerciseId: ex.id,
      kind: ex.kind,
      setIndex: set,
      totalSets,
      targetReps: p.reps,
      holdSeconds: p.holdSeconds,
    };
    if (ex.kind === 'reps' && ex.perSide) {
      steps.push({ ...base, id: `${prefix}-${ex.id}-${set}-L`, side: 'left', restSeconds: 0 });
      steps.push({ ...base, id: `${prefix}-${ex.id}-${set}-R`, side: 'right', restSeconds: p.restSeconds });
    } else if (ex.kind === 'timed' && ex.perSide) {
      steps.push({ ...base, id: `${prefix}-${ex.id}-${set}`, perSideHold: true, restSeconds: p.restSeconds });
    } else {
      steps.push({ ...base, id: `${prefix}-${ex.id}-${set}`, restSeconds: p.restSeconds });
    }
  }
  return steps;
}

export function buildSteps(program: Program, type: SessionType, week: number, workoutId?: string): Step[] {
  const phase = phaseForWeek(program, week);
  const steps: Step[] = [];
  if (type === 'gym') {
    steps.push(
      ...stepsFor(
        { exerciseId: program.treadmill.exerciseId, holdSeconds: program.treadmill.seconds, sets: 1, restSeconds: 0 },
        'warmup',
        'Warm-up',
        1,
        'w',
      ),
    );
  }
  for (const item of program.mobility.items) {
    steps.push(...stepsFor(item, 'mobility', program.mobility.name, 1, 'm'));
  }
  if (type === 'gym') {
    const workout = phase.workouts.find((w) => w.id === workoutId) ?? phase.workouts[0];
    if (workout) {
      const sets = setsForWeek(phase, week);
      for (const item of workout.items) {
        steps.push(...stepsFor(item, 'workout', workout.name, sets, 'g'));
      }
    }
    steps.push(...stepsFor(program.hinge, 'hinge', 'Hip hinge practice', 1, 'h'));
  }
  return steps;
}

export function newSession(
  program: Program,
  type: SessionType,
  week: number,
  workoutId: string | undefined,
  now = Date.now(),
): ActiveSession {
  const phase = phaseForWeek(program, week);
  return {
    id: `s-${now}`,
    type,
    workoutId: type === 'gym' ? workoutId : undefined,
    week,
    phaseId: phase.id,
    steps: buildSteps(program, type, week, workoutId),
    stepIndex: 0,
    mode: 'exercise',
    holdStage: 1,
    startedAt: now,
    pausedMs: 0,
    log: [],
    hurts: [],
  };
}

/** Rough duration estimate in minutes for the home screen. */
export function estimateMinutes(steps: Step[]): number {
  let seconds = 0;
  for (const s of steps) {
    if (s.kind === 'timed') seconds += (s.holdSeconds ?? 0) * (s.perSideHold ? 2 : 1) + 10;
    else seconds += 40;
    seconds += s.restSeconds;
  }
  return Math.max(5, Math.round(seconds / 60));
}
