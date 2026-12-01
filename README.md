# Her First Gym Plan

A guided workout web app (PWA) for one beginner: three gym sessions a week
(Workout A / B alternating) plus a daily 15 minute mobility routine. Every
session is one full-screen step at a time with timers, voice cues, form
animations and a log, so she can finish a session alone with no trainer.

It is a static site with no backend. All data stays on the phone.

## Install on iPhone

1. Open the app's URL in **Safari** (not Chrome; only Safari can install web apps on iOS).
2. Tap the **Share** button (the square with an arrow).
3. Scroll down and tap **Add to Home Screen**, then **Add**.
4. Open it from the Home Screen once while online. After that it works offline, in the gym too.

First launch shows a three-screen intro. Then set the **start date** and **gym days** in Settings
(defaults: today, Monday/Wednesday/Friday) and tap **Add reminders to Calendar** to get
repeating reminders in the Calendar app.

## How a session works

1. Home shows today's task: `Gym: Workout A/B` on a gym day, otherwise `Mobility only`.
2. Tap **Start**. A gym session is: 5 min incline treadmill walk → mobility routine →
   workout (2 sets per exercise in weeks 1-2, 3 sets in weeks 3-4) → hip hinge practice → summary.
3. Each exercise screen shows the animation, three cues, one mistake to avoid, a "Stop if…"
   line, her saved machine setup, the weight she used last time and the target reps.
4. **Set done** starts the rest timer. Timers are timestamp based, so they stay correct if
   the phone locks. Beeps at 3-2-1 and at the end, voice cues if enabled.
5. **Skip** skips the exercise, **This hurts** logs it and skips it with a safety note.
6. After the last step: time taken, sets, weights, a 1-5 effort rating and a note.
7. If the app is closed mid-session, Home offers **Resume**.

## Editing the program

All workout content is in **one file**: [`src/data/program.ts`](src/data/program.ts).

- `exercises`: name, kind (`reps` or `timed`), `perSide`, cues, mistake, `stopIf`, setup hint.
- `program.mobility.items`: the daily routine (reps, hold seconds, sets, rest).
- `program.phases[].workouts`: Workout A and B with reps and rest per exercise.
- `program.phases[].setRules`: sets per week range (`weeks: [1, 2], sets: 2`).
- Phase 2 and 3 are `locked: true` with a `lockNote` and `plannedExercises`; fill in their
  `workouts` to unlock them (they unlock automatically by week number).

Form animations live in [`src/data/animations.ts`](src/data/animations.ts): one entry per
exercise with keyframes of joint angles (degrees from straight down), props and a cycle
length. The renderer is in `src/animation/engine.ts`. Rendered 3D clips (optional) are
listed in the generated `src/data/media.ts`; when a clip exists it replaces the SVG figure.

After editing, run `npm test` (unit tests check week/phase maths, A/B alternation,
set counts, rest timer maths, the progression hint and .ics generation).

## Development

```powershell
npm install
npm run dev          # http://localhost:5173/her-first-gym-plan/
npm test             # Vitest unit tests
npm run test:e2e     # Playwright, iPhone 13 profile on WebKit (needs: npx playwright install webkit)
npm run build        # production build in dist/
```

The end-to-end suite completes a full Workout A by taps only, fast-forwards the clock to
check timers survive backgrounding, reloads mid-session to check resume, and reloads with
the network off to check the service worker.

## Deploying updates

The site is deployed to GitHub Pages by the workflow in `.github/workflows/deploy.yml`.
Push to `main` and it builds and publishes automatically. The app updates itself on the
phone the next time it is opened online (the service worker fetches the new version).

To deploy elsewhere (Netlify, Vercel, any static host) build with the base path of the
host, for example `VITE_BASE=/ npm run build`, and publish the `dist/` folder over HTTPS.

## 3D form clips (optional)

`blender/gym_render.py` builds a grey mannequin with red working-muscle regions, poses it
from the same keyframe data as the SVG figures, and renders looping clips headless:

```bash
npx tsx tools/export-animations.ts > blender/animations.json
blender -b --python blender/gym_render.py -- --data blender/animations.json --out out --engine EEVEE --views side,front,top
bash blender/encode.sh out public/media      # MP4 + poster per exercise and view
node tools/build-media-manifest.mjs          # regenerates src/data/media.ts
```

## Known iOS limitations

- **No push notifications** without a server. Reminders are added as Calendar events instead.
- **Sound stops in the background.** iOS pauses JavaScript when the screen is locked, so beeps and
  voice cues only play while the app is on screen. Timers still show the right time when you come back.
- **Screen Wake Lock** needs iOS 16.4 or later. On older versions set Auto-Lock to Never during sessions.
- **No vibration.** The Vibration API does not work in iOS Safari.
- **Storage is per app icon.** Data saved in the Home Screen app is separate from Safari. Use
  Settings → Export data for a backup; if the app is unused for a long time iOS may clear its storage.
- **Voices** depend on the installed iOS voices; the first cue may be delayed a moment.
- **.ics download** opens in Safari's download list; tap it, then "Add all" to put the events in Calendar.

## Safety

Friendly plan for a complete beginner. No medical claims. Check with a doctor before starting if you
have any medical conditions. Sharp or joint pain means stop; muscle burn is normal.
