import type { CompletedSession, SetLog } from './types';

export function targetRepCount(target: number | [number, number] | undefined): number | undefined {
  if (target === undefined) return undefined;
  return Array.isArray(target) ? target[1] : target;
}

/**
 * True when, in the last two gym sessions that included this exercise, every
 * set was completed with all target reps at one and the same weight.
 */
export function readyToProgress(exerciseId: string, sessions: CompletedSession[]): boolean {
  const relevant = [...sessions]
    .filter((s) => s.type === 'gym' && s.log.some((l) => l.exerciseId === exerciseId))
    .sort((a, b) => b.finishedAt - a.finishedAt)
    .slice(0, 2);
  if (relevant.length < 2) return false;

  const weights: number[] = [];
  for (const session of relevant) {
    const sets = session.log.filter((l) => l.exerciseId === exerciseId);
    if (!allSetsHitTarget(sets)) return false;
    const w = sets[0].weight;
    if (w === undefined) return false;
    weights.push(w);
  }
  return weights[0] === weights[1];
}

function allSetsHitTarget(sets: SetLog[]): boolean {
  if (sets.length === 0) return false;
  const weight = sets[0].weight;
  return sets.every(
    (s) =>
      s.status === 'done' &&
      s.weight === weight &&
      s.targetReps !== undefined &&
      s.reps !== undefined &&
      s.reps >= s.targetReps,
  );
}

/** Weight history for the library chart: one point per gym session. */
export function weightHistory(
  exerciseId: string,
  sessions: CompletedSession[],
): { at: number; weight: number }[] {
  return [...sessions]
    .filter((s) => s.type === 'gym')
    .sort((a, b) => a.finishedAt - b.finishedAt)
    .map((s) => {
      const sets = s.log.filter((l) => l.exerciseId === exerciseId && l.weight !== undefined);
      if (sets.length === 0) return undefined;
      const weight = Math.max(...sets.map((l) => l.weight as number));
      return { at: s.finishedAt, weight };
    })
    .filter((p): p is { at: number; weight: number } => p !== undefined);
}
