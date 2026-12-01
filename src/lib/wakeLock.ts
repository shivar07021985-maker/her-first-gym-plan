/**
 * Screen Wake Lock with graceful fallback. Safari on iOS 16.4+ supports it;
 * older versions simply ignore it (the screen will dim as usual).
 */

type WakeLockSentinelLike = { release: () => Promise<void>; addEventListener?: (t: string, cb: () => void) => void };

let sentinel: WakeLockSentinelLike | null = null;
let wanted = false;

export function wakeLockSupported(): boolean {
  return typeof navigator !== 'undefined' && 'wakeLock' in navigator;
}

async function acquire() {
  if (!wakeLockSupported() || sentinel) return;
  try {
    const nav = navigator as Navigator & { wakeLock: { request: (t: 'screen') => Promise<WakeLockSentinelLike> } };
    sentinel = await nav.wakeLock.request('screen');
    sentinel.addEventListener?.('release', () => {
      sentinel = null;
    });
  } catch {
    sentinel = null;
  }
}

function onVisibility() {
  if (wanted && document.visibilityState === 'visible') void acquire();
}

export async function requestWakeLock(): Promise<boolean> {
  wanted = true;
  document.addEventListener('visibilitychange', onVisibility);
  await acquire();
  return sentinel !== null;
}

export async function releaseWakeLock(): Promise<void> {
  wanted = false;
  document.removeEventListener('visibilitychange', onVisibility);
  if (sentinel) {
    try {
      await sentinel.release();
    } catch {
      // ignore
    }
    sentinel = null;
  }
}
