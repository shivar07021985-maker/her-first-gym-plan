import { useEffect, useState, useSyncExternalStore } from 'react';
import { setAudioPrefs } from '../lib/audio';
import { loadData, saveData } from '../lib/storage';
import type { AppData } from '../lib/types';

let data: AppData = loadData();
const listeners = new Set<() => void>();

setAudioPrefs({ sound: data.settings.sound, voice: data.settings.voice });

function emit() {
  listeners.forEach((l) => l());
}

export function getData(): AppData {
  return data;
}

export function updateData(fn: (d: AppData) => AppData): void {
  data = fn(data);
  saveData(data);
  setAudioPrefs({ sound: data.settings.sound, voice: data.settings.voice });
  emit();
}

export function replaceData(next: AppData): void {
  updateData(() => next);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAppData(): AppData {
  return useSyncExternalStore(subscribe, getData, getData);
}

/**
 * Re-render on a fixed tick and whenever the page becomes visible again.
 * Timers compute their remaining time from timestamps, so the tick only
 * drives the display.
 */
export function useNow(intervalMs = 250, enabled = true): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!enabled) return;
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    const onVis = () => setNow(Date.now());
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('focus', onVis);
    window.addEventListener('pageshow', onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('focus', onVis);
      window.removeEventListener('pageshow', onVis);
    };
  }, [intervalMs, enabled]);
  return now;
}

// Hash based routing, enough for a tiny PWA and it works offline on GitHub Pages.
export function useRoute(): string {
  const get = () => (window.location.hash || '#/').replace(/^#/, '');
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener('hashchange', cb);
      return () => window.removeEventListener('hashchange', cb);
    },
    get,
    () => '/',
  );
}

export function navigate(path: string) {
  window.location.hash = path.startsWith('#') ? path : `#${path}`;
}
