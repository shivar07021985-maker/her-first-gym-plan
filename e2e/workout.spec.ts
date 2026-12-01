import { expect, test, type Page } from '@playwright/test';

const STORAGE_KEY = 'her-first-gym-plan';

function localISODate(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Seed settings so today is a gym day in week 1 and the intro is skipped. */
async function seed(page: Page) {
  const seedData = {
    version: 1,
    settings: {
      startDate: localISODate(),
      gymDays: [0, 1, 2, 3, 4, 5, 6],
      gymReminderTime: '18:00',
      mobilityReminderTime: '08:00',
      sound: false,
      voice: false,
      theme: 'system',
      onboarded: true,
    },
    sessions: [],
    equipmentNotes: {},
    lastWeights: {},
  };
  await page.addInitScript(
    ([key, value]) => {
      if (!window.localStorage.getItem(key)) window.localStorage.setItem(key, value);
    },
    [STORAGE_KEY, JSON.stringify(seedData)] as const,
  );
}

/** Tap through whatever the current step shows until the summary appears. */
async function tapThroughSession(page: Page, maxSteps = 200) {
  const player = page.getByTestId('player');
  for (let i = 0; i < maxSteps; i += 1) {
    const mode = await player.getAttribute('data-mode');
    if (mode === 'summary') return;
    if (mode === 'exercise') {
      const setDone = page.getByTestId('set-done');
      if (await setDone.isVisible()) await setDone.tap();
      else await page.getByTestId('start-hold').tap();
    } else if (mode === 'hold') {
      await page.getByTestId('hold-done').tap();
    } else if (mode === 'switch') {
      await page.getByRole('button', { name: 'Start right side now' }).tap();
    } else if (mode === 'rest') {
      await page.getByTestId('rest-skip').tap();
    }
    await page.waitForTimeout(50);
  }
  throw new Error('Session did not reach the summary');
}

test.describe('Her First Gym Plan on iPhone Safari (WebKit)', () => {
  test.beforeEach(async ({ page }) => {
    await seed(page);
  });

  test('completes Workout A end to end using only taps, and the data persists', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByTestId('today-title')).toHaveText('Gym: Workout A');
    await page.getByTestId('start').tap();

    await expect(page.getByTestId('exercise-name')).toHaveText('Incline treadmill walk');
    await page.getByTestId('start-hold').tap();
    await expect(page.getByTestId('countdown')).toHaveText(/^(5:00|4:5\d)$/);
    await page.getByTestId('hold-done').tap();

    // Mobility routine starts with cat-cow.
    await expect(page.getByTestId('exercise-name')).toHaveText('Cat-cow');
    await page.getByTestId('set-done').tap();

    // Walk until the first workout exercise and log a weight there.
    for (let i = 0; i < 100; i += 1) {
      const mode = await page.getByTestId('player').getAttribute('data-mode');
      if (mode === 'exercise') {
        const name = await page.getByTestId('exercise-name').textContent();
        if (name === 'Leg press') break;
        if (await page.getByTestId('set-done').isVisible()) await page.getByTestId('set-done').tap();
        else await page.getByTestId('start-hold').tap();
      } else if (mode === 'hold') await page.getByTestId('hold-done').tap();
      else if (mode === 'switch') await page.getByRole('button', { name: 'Start right side now' }).tap();
      else if (mode === 'rest') await page.getByTestId('rest-skip').tap();
      await page.waitForTimeout(50);
    }
    await expect(page.getByTestId('set-line')).toHaveText('Set 1 of 2');
    await expect(page.getByTestId('target')).toHaveText('12 reps');
    await page.getByTestId('setup-notes').fill('Seat 4');
    await page.getByRole('button', { name: 'Increase Weight' }).tap(); // 0 -> 2.5
    await page.getByRole('button', { name: 'Increase Weight' }).tap(); // 5
    await expect(page.getByTestId('weight')).toHaveValue('5');
    await page.getByTestId('set-done').tap();
    await expect(page.getByTestId('rest-view')).toBeVisible();
    await expect(page.getByTestId('countdown')).toHaveText(/^1:(30|29|28)$/);
    await page.getByTestId('rest-extend').tap();
    await expect(page.getByTestId('countdown')).toHaveText(/^1:4\d$/);
    await page.getByTestId('rest-skip').tap();
    await expect(page.getByTestId('set-line')).toHaveText('Set 2 of 2');
    await expect(page.getByTestId('weight')).toHaveValue('5'); // prefilled from the last set

    await tapThroughSession(page);
    await expect(page.getByTestId('summary-view')).toBeVisible();
    await expect(page.getByTestId('summary-sets')).toHaveText(/^\d+\/\d+$/);
    await page.getByTestId('rating-3').tap();
    await page.getByTestId('finish').tap();

    await expect(page.getByTestId('history-session')).toHaveCount(1);
    await expect(page.getByTestId('history-session')).toContainText('Gym: Workout A');

    // Reload: history still there, next workout is B, setup note saved.
    await page.reload();
    await page.goto('./#/');
    await expect(page.getByTestId('stat-gym')).toHaveText('1/3');
    await expect(page.getByTestId('today-title')).toHaveText(/All done for today/);
    await page.goto('./#/history');
    await expect(page.getByTestId('history-session')).toHaveCount(1);
    await page.goto('./#/library/legPress');
    await expect(page.getByText('Seat 4')).toBeVisible();
    await expect(page.getByTestId('weight-chart')).toBeVisible();
  });

  test('timers survive the app being backgrounded or closed, and the session resumes', async ({ page }) => {
    await page.clock.install();
    await page.goto('./');
    await page.getByTestId('start').tap();
    await page.getByTestId('start-hold').tap();
    await expect(page.getByTestId('countdown')).toHaveText('5:00');

    // Simulate the phone being locked for 2 minutes: time passes, JS timers fire at most once.
    await page.clock.fastForward('02:00');
    await expect(page.getByTestId('countdown')).toHaveText(/^(3:00|2:59)$/);

    // Finish the walk early and complete cat-cow to reach the rest of... no rest here, so
    // jump to the first weighted exercise and start a rest timer.
    await page.getByTestId('hold-done').tap();
    await page.getByTestId('set-done').tap(); // cat-cow
    await page.getByTestId('start-hold').tap(); // child's pose
    await page.clock.fastForward('00:45'); // 40 s hold finishes while "backgrounded"
    await expect(page.getByTestId('exercise-name')).toHaveText('Open book');

    // Close the app mid-session (reload) and resume where she left off.
    await page.reload();
    await page.goto('./#/');
    await expect(page.getByTestId('resume-card')).toBeVisible();
    await page.getByTestId('resume').tap();
    await expect(page.getByTestId('exercise-name')).toHaveText('Open book');
    await expect(page.getByText('Left side')).toBeVisible();
  });

  test('works offline after the first load (service worker)', async ({ page, context }) => {
    await page.goto('./');
    await expect(page.getByTestId('today-title')).toBeVisible();
    // Wait until the service worker controls the page and has cached the app shell.
    await page.waitForFunction(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      return !!reg?.active && !!navigator.serviceWorker.controller;
    });
    await page.waitForTimeout(1000);
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByTestId('today-title')).toBeVisible();
    await page.goto('./#/library');
    await expect(page.getByTestId('lib-legPress')).toBeVisible();
    await context.setOffline(false);
  });

  test('has an installable manifest and apple touch icon', async ({ page, request }) => {
    await page.goto('./');
    const manifestHref = await page.locator('link[rel="manifest"]').getAttribute('href');
    expect(manifestHref).toBeTruthy();
    const manifest = await request.get(new URL(manifestHref!, page.url()).toString());
    expect(manifest.ok()).toBe(true);
    const json = await manifest.json();
    expect(json.display).toBe('standalone');
    expect(json.icons.some((i: { sizes: string }) => i.sizes === '512x512')).toBe(true);
    const icon = await request.get(new URL('apple-touch-icon.png', page.url()).toString());
    expect(icon.ok()).toBe(true);
    expect(await page.locator('meta[name="apple-mobile-web-app-capable"]').getAttribute('content')).toBe('yes');
  });
});
