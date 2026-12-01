/**
 * Beeps (Web Audio) and voice cues (speechSynthesis).
 *
 * iOS only allows sound after a user gesture, so `unlockAudio()` must be
 * called from the "Start session" tap. It resumes the AudioContext, plays a
 * silent buffer and fires an empty utterance so later cues work.
 */

let ctx: AudioContext | null = null;
let unlocked = false;
let soundOn = true;
let voiceOn = true;

export function setAudioPrefs(prefs: { sound: boolean; voice: boolean }) {
  soundOn = prefs.sound;
  voiceOn = prefs.voice;
}

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  return ctx;
}

export async function unlockAudio(): Promise<void> {
  const c = getContext();
  if (c) {
    try {
      if (c.state === 'suspended') await c.resume();
      const buffer = c.createBuffer(1, 1, 22050);
      const source = c.createBufferSource();
      source.buffer = buffer;
      source.connect(c.destination);
      source.start(0);
    } catch {
      // ignore
    }
  }
  if ('speechSynthesis' in window) {
    try {
      const u = new SpeechSynthesisUtterance('');
      u.volume = 0;
      window.speechSynthesis.speak(u);
    } catch {
      // ignore
    }
  }
  unlocked = true;
}

export function isUnlocked() {
  return unlocked;
}

export function beep(frequency = 880, durationMs = 120, volume = 0.3): void {
  if (!soundOn) return;
  const c = getContext();
  if (!c) return;
  try {
    if (c.state === 'suspended') void c.resume();
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + durationMs / 1000);
  } catch {
    // ignore
  }
}

/** Short beep for 3-2-1. */
export function countdownBeep() {
  beep(880, 120);
}

/** Longer, higher beep at the end of a rest or hold. */
export function finishBeep() {
  beep(1320, 350, 0.35);
  setTimeout(() => beep(1320, 350, 0.35), 450);
}

export function speak(text: string): void {
  if (!voiceOn) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.95;
    u.lang = 'en-US';
    window.speechSynthesis.speak(u);
  } catch {
    // ignore
  }
}
