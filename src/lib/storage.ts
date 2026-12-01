import { toLocalISODate } from './schedule';
import type { AppData, Settings } from './types';

export const STORAGE_KEY = 'her-first-gym-plan';
export const DATA_VERSION = 1 as const;

export function defaultSettings(today = new Date()): Settings {
  return {
    startDate: toLocalISODate(today),
    gymDays: [1, 3, 5], // Mon, Wed, Fri
    gymReminderTime: '18:00',
    mobilityReminderTime: '08:00',
    sound: true,
    voice: true,
    theme: 'system',
    onboarded: false,
  };
}

export function defaultData(today = new Date()): AppData {
  return {
    version: DATA_VERSION,
    settings: defaultSettings(today),
    sessions: [],
    equipmentNotes: {},
    lastWeights: {},
  };
}

/** Upgrade older saved data to the current schema. */
export function migrate(raw: unknown): AppData {
  const base = defaultData();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<AppData> & { version?: number };
  // Future migrations go here: if (obj.version === 1) { ... obj.version = 2 }
  return {
    version: DATA_VERSION,
    settings: { ...base.settings, ...(obj.settings ?? {}) },
    sessions: Array.isArray(obj.sessions) ? obj.sessions : [],
    equipmentNotes: obj.equipmentNotes ?? {},
    lastWeights: obj.lastWeights ?? {},
    active: obj.active,
  };
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData();
    return migrate(JSON.parse(raw));
  } catch {
    return defaultData();
  }
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage full or unavailable (private mode). Nothing sensible to do.
  }
}

export function exportJSON(data: AppData): string {
  return JSON.stringify({ ...data, exportedAt: new Date().toISOString() }, null, 2);
}

export function importJSON(text: string): AppData {
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== 'object' || !('settings' in parsed)) {
    throw new Error('That file does not look like a Her First Gym Plan backup.');
  }
  return migrate(parsed);
}
