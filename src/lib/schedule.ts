import type { CompletedSession, Phase, Program, Settings } from './types';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Parse "yyyy-mm-dd" as a local-time midnight. */
export function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function toLocalISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function startOfDay(ts: number | Date): Date {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Program week number (1-based) for a given day. Week 1 starts on the start
 * date. Days before the start date count as week 1.
 */
export function weekNumber(startDate: string, today: Date): number {
  const start = startOfDay(parseLocalDate(startDate)).getTime();
  const now = startOfDay(today).getTime();
  const days = Math.round((now - start) / DAY_MS);
  if (days < 0) return 1;
  return Math.floor(days / 7) + 1;
}

export function phaseForWeek(program: Program, week: number): Phase {
  const found = program.phases.find((p) => week >= p.weeks[0] && week <= p.weeks[1]);
  return found ?? program.phases[program.phases.length - 1];
}

/** Week number within the current phase (1-based). */
export function weekInPhase(phase: Phase, week: number): number {
  return Math.max(1, week - phase.weeks[0] + 1);
}

export function setsForWeek(phase: Phase, week: number): number {
  const rule = phase.setRules.find((r) => week >= r.weeks[0] && week <= r.weeks[1]);
  if (rule) return rule.sets;
  // Fall back to the last rule so weeks past the table still work.
  return phase.setRules[phase.setRules.length - 1]?.sets ?? 2;
}

/**
 * The next workout alternates from the most recent completed gym session.
 * With no history the first workout of the phase is used.
 */
export function nextWorkoutId(phase: Phase, sessions: CompletedSession[]): string | undefined {
  if (phase.workouts.length === 0) return undefined;
  const lastGym = [...sessions]
    .filter((s) => s.type === 'gym' && s.workoutId)
    .sort((a, b) => b.finishedAt - a.finishedAt)[0];
  if (!lastGym) return phase.workouts[0].id;
  const idx = phase.workouts.findIndex((w) => w.id === lastGym.workoutId);
  if (idx < 0) return phase.workouts[0].id;
  return phase.workouts[(idx + 1) % phase.workouts.length].id;
}

export function sameLocalDay(a: number, b: number): boolean {
  return startOfDay(a).getTime() === startOfDay(b).getTime();
}

export interface TodayTask {
  type: 'gym' | 'mobility';
  workoutId?: string;
  workoutName?: string;
  title: string;
  gymDoneToday: boolean;
  mobilityDoneToday: boolean;
  isGymDay: boolean;
}

export function todayTask(
  program: Program,
  settings: Settings,
  sessions: CompletedSession[],
  today: Date,
): TodayTask {
  const week = weekNumber(settings.startDate, today);
  const phase = phaseForWeek(program, week);
  const isGymDay = settings.gymDays.includes(today.getDay());
  const todayTs = today.getTime();
  const gymDoneToday = sessions.some((s) => s.type === 'gym' && sameLocalDay(s.finishedAt, todayTs));
  const mobilityDoneToday = sessions.some(
    (s) => (s.type === 'mobility' || s.type === 'gym') && sameLocalDay(s.finishedAt, todayTs),
  );
  const workoutId = nextWorkoutId(phase, sessions);
  const workout = phase.workouts.find((w) => w.id === workoutId);
  if (isGymDay && !gymDoneToday && workout) {
    return {
      type: 'gym',
      workoutId: workout.id,
      workoutName: workout.name,
      title: `Gym: ${workout.name}`,
      gymDoneToday,
      mobilityDoneToday,
      isGymDay,
    };
  }
  return {
    type: 'mobility',
    workoutId: workout?.id,
    workoutName: workout?.name,
    title: 'Mobility only',
    gymDoneToday,
    mobilityDoneToday,
    isGymDay,
  };
}

/** Monday-based start of the week containing `date`. */
export function startOfWeek(date: Date): Date {
  const d = startOfDay(date);
  const day = (d.getDay() + 6) % 7; // Monday = 0
  d.setDate(d.getDate() - day);
  return d;
}

export function sessionsThisWeek(sessions: CompletedSession[], today: Date) {
  const start = startOfWeek(today).getTime();
  const end = start + 7 * DAY_MS;
  const inWeek = sessions.filter((s) => s.finishedAt >= start && s.finishedAt < end);
  const gym = inWeek.filter((s) => s.type === 'gym').length;
  // A gym session includes the mobility routine, so it counts as a mobility day.
  const mobilityDays = new Set(inWeek.map((s) => startOfDay(s.finishedAt).getTime())).size;
  return { gym, mobility: mobilityDays };
}

/** Consecutive days (ending today or yesterday) with at least one session. */
export function dayStreak(sessions: CompletedSession[], today: Date): number {
  const days = new Set(sessions.map((s) => startOfDay(s.finishedAt).getTime()));
  let cursor = startOfDay(today).getTime();
  if (!days.has(cursor)) cursor -= DAY_MS; // allow today to be not yet done
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor -= DAY_MS;
  }
  return streak;
}
