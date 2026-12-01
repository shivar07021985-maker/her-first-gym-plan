// Shared types for the program data and the on-device data store.

export type ExerciseKind = 'reps' | 'timed';
export type BlockId = 'warmup' | 'mobility' | 'workout' | 'hinge';

export interface Exercise {
  id: string;
  name: string;
  kind: ExerciseKind;
  /** Left side then right side. */
  perSide?: boolean;
  /** Show a weight field and track weight history. */
  usesWeight: boolean;
  /** Short hint shown under the name, e.g. "Machine". */
  equipment: string;
  cues: [string, string, string];
  mistake: string;
  stopIf: string;
  /** Setup reminder, e.g. "Ask staff to show the seat setting". */
  setupHint?: string;
  /** Show the "3-4 reps in reserve" intensity note. */
  intensityNote?: boolean;
  /** Key into animations.ts */
  animation: string;
}

export interface Prescription {
  exerciseId: string;
  /** Target reps. A range like [8, 10] is allowed. */
  reps?: number | [number, number];
  /** Hold time per side (or total if not per side). */
  holdSeconds?: number;
  /** Fixed number of sets/rounds. If omitted the phase set rule applies. */
  sets?: number;
  /** Rest after each set, in seconds. */
  restSeconds: number;
}

export interface Workout {
  id: string;
  name: string;
  items: Prescription[];
}

export interface SetRule {
  /** Inclusive week range within the whole program. */
  weeks: [number, number];
  sets: number;
}

export interface Phase {
  id: string;
  name: string;
  /** Inclusive week range. Last phase may be open-ended with Infinity. */
  weeks: [number, number];
  locked?: boolean;
  lockNote?: string;
  gymDaysPerWeek: number;
  /** Workouts alternate in order. */
  workouts: Workout[];
  setRules: SetRule[];
  /** Names of exercises planned for a locked phase (display only). */
  plannedExercises?: string[];
}

export interface MobilityRoutine {
  id: string;
  name: string;
  note: string;
  items: Prescription[];
}

export interface Program {
  name: string;
  treadmill: { exerciseId: string; seconds: number };
  mobility: MobilityRoutine;
  hinge: Prescription;
  phases: Phase[];
  weeklyTargets: { gym: number; mobility: number };
}

// ---------- Session (runtime) ----------

export type SessionType = 'gym' | 'mobility';

export interface Step {
  id: string;
  block: BlockId;
  blockTitle: string;
  exerciseId: string;
  kind: ExerciseKind;
  setIndex: number; // 1-based
  totalSets: number;
  targetReps?: number | [number, number];
  holdSeconds?: number;
  /** For per-side rep exercises, which side this step is. */
  side?: 'left' | 'right';
  /** For per-side timed holds, both sides happen within this one step. */
  perSideHold?: boolean;
  restSeconds: number;
}

export interface TimerState {
  startedAt: number;
  endsAt: number;
  totalSeconds: number;
  pausedAt?: number;
}

export type PlayerMode = 'exercise' | 'hold' | 'switch' | 'rest' | 'summary';

export interface SetLog {
  stepId: string;
  exerciseId: string;
  block: BlockId;
  setIndex: number;
  side?: 'left' | 'right';
  reps?: number;
  targetReps?: number;
  weight?: number;
  holdSeconds?: number;
  status: 'done' | 'skipped' | 'hurt';
  at: number;
}

export interface ActiveSession {
  id: string;
  type: SessionType;
  workoutId?: string;
  week: number;
  phaseId: string;
  steps: Step[];
  stepIndex: number;
  mode: PlayerMode;
  /** 1 = first side, 2 = second side for per-side holds. */
  holdStage: 1 | 2;
  timer?: TimerState;
  startedAt: number;
  /** Total paused milliseconds so far. */
  pausedMs: number;
  pausedAt?: number;
  log: SetLog[];
  /** Exercise ids she marked as painful. */
  hurts: string[];
}

export interface CompletedSession {
  id: string;
  type: SessionType;
  workoutId?: string;
  week: number;
  phaseId: string;
  startedAt: number;
  finishedAt: number;
  durationSec: number;
  log: SetLog[];
  hurts: string[];
  rating?: number;
  note?: string;
}

export interface Settings {
  /** ISO date yyyy-mm-dd */
  startDate: string;
  /** 0 = Sunday ... 6 = Saturday */
  gymDays: number[];
  /** "HH:MM" */
  gymReminderTime: string;
  mobilityReminderTime: string;
  sound: boolean;
  voice: boolean;
  theme: 'system' | 'light' | 'dark';
  onboarded: boolean;
}

export interface AppData {
  version: 1;
  settings: Settings;
  sessions: CompletedSession[];
  equipmentNotes: Record<string, string>;
  lastWeights: Record<string, number>;
  active?: ActiveSession;
}
