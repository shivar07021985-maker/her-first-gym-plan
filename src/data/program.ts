// ALL workout content lives here. Edit exercises, sets, reps, rest times and
// phases in this file; the UI reads everything from it.
//
// Rules of thumb for editing:
//  - `reps` can be a number (12) or a range ([8, 10]).
//  - `holdSeconds` is per side when the exercise is `perSide`.
//  - `sets` on a prescription overrides the phase set rule (used for mobility).
//  - `restSeconds` is the rest after every set of that exercise.

import type { Exercise, Program } from '../lib/types';

export const INTENSITY_NOTE =
  'Choose a weight where you could do 3-4 more reps with perfect form.';

export const MOBILITY_NOTE = 'Gentle tension, never pain. Breathe slowly.';

export const PAIN_MESSAGE =
  'Sharp or joint pain means stop this exercise. Muscle burn is normal.';

export const exercises: Record<string, Exercise> = {
  // ---------------- Warm-up ----------------
  treadmill: {
    id: 'treadmill',
    name: 'Incline treadmill walk',
    kind: 'timed',
    usesWeight: false,
    equipment: 'Treadmill',
    cues: [
      'Set incline to 3-5 and a pace where you can still talk.',
      'Stand tall, look ahead, swing your arms.',
      'Hold the rails only if you need balance.',
    ],
    mistake: 'Leaning on the rails and hunching forward.',
    stopIf: 'Stop if you feel dizzy or short of breath beyond "a bit puffed".',
    setupHint: 'Press Start on the treadmill, then raise speed slowly. Press Stop before stepping off.',
    animation: 'treadmill',
  },

  // ---------------- Daily mobility ----------------
  catCow: {
    id: 'catCow',
    name: 'Cat-cow',
    kind: 'reps',
    usesWeight: false,
    equipment: 'Mat, on hands and knees',
    cues: [
      'Hands under shoulders, knees under hips.',
      'Breathe out: round your back up like a cat.',
      'Breathe in: let your belly drop and look up gently.',
    ],
    mistake: 'Rushing. Each rep should take a full slow breath.',
    stopIf: 'Stop if you feel sharp pain in your lower back or wrists.',
    animation: 'catCow',
  },
  childsPose: {
    id: 'childsPose',
    name: "Child's pose",
    kind: 'timed',
    usesWeight: false,
    equipment: 'Mat',
    cues: [
      'Kneel, sit your hips back toward your heels.',
      'Walk your hands forward and rest your forehead down.',
      'Breathe slowly into your lower back.',
    ],
    mistake: 'Holding your breath or shrugging your shoulders to your ears.',
    stopIf: 'Stop if your knees hurt. Put a cushion behind them if needed.',
    animation: 'childsPose',
  },
  openBook: {
    id: 'openBook',
    name: 'Open book',
    kind: 'reps',
    perSide: true,
    usesWeight: false,
    equipment: 'Mat, lying on your side',
    cues: [
      'Lie on your side, knees bent to 90, arms stacked in front.',
      'Lift the top arm and rotate it open like opening a book.',
      'Let your eyes follow your hand. Knees stay together.',
    ],
    mistake: 'Letting the top knee lift off the bottom one.',
    stopIf: 'Stop if you feel pinching in your shoulder or lower back.',
    animation: 'openBook',
  },
  hipFlexorStretch: {
    id: 'hipFlexorStretch',
    name: 'Half-kneeling hip flexor stretch',
    kind: 'timed',
    perSide: true,
    usesWeight: false,
    equipment: 'Mat, one knee down',
    cues: [
      'Kneel on one knee, the other foot flat in front.',
      'Tuck your tailbone under and squeeze the back glute.',
      'Shift forward a little until you feel a stretch at the front of the hip.',
    ],
    mistake: 'Arching the lower back instead of tucking the hips.',
    stopIf: 'Stop if you feel pain in the kneeling knee. Use a folded mat under it.',
    animation: 'hipFlexorStretch',
  },
  ninetyNinety: {
    id: 'ninetyNinety',
    name: '90/90 hip switches',
    kind: 'reps',
    perSide: true,
    usesWeight: false,
    equipment: 'Mat, sitting',
    cues: [
      'Sit with one shin in front, one shin to the side, both knees at 90.',
      'Keep your chest tall and hands behind you for support.',
      'Rotate both knees over to the other side, slow and controlled.',
    ],
    mistake: 'Collapsing the chest and rounding the back.',
    stopIf: 'Stop if a knee pinches. Make the movement smaller instead.',
    animation: 'ninetyNinety',
  },
  hamstringStretch: {
    id: 'hamstringStretch',
    name: 'Lying hamstring stretch',
    kind: 'timed',
    perSide: true,
    usesWeight: false,
    equipment: 'Mat, strap or towel',
    cues: [
      'Lie on your back, loop a towel around one foot.',
      'Raise that leg straight up, other leg flat on the floor.',
      'Pull gently until you feel the back of the thigh. Breathe.',
    ],
    mistake: 'Bending the knee a lot or lifting the other leg off the floor.',
    stopIf: 'Stop if you feel tingling or pain behind the knee.',
    animation: 'hamstringStretch',
  },
  ankleRocks: {
    id: 'ankleRocks',
    name: 'Ankle rocks',
    kind: 'reps',
    perSide: true,
    usesWeight: false,
    equipment: 'Facing a wall',
    cues: [
      'Stand one foot away from the wall, one foot forward.',
      'Keep the heel down and drive the knee toward the wall.',
      'Rock forward and back slowly. Heel never lifts.',
    ],
    mistake: 'Letting the heel lift or the knee collapse inward.',
    stopIf: 'Stop if you feel pinching at the front of the ankle.',
    animation: 'ankleRocks',
  },
  wallSlides: {
    id: 'wallSlides',
    name: 'Wall slides',
    kind: 'reps',
    usesWeight: false,
    equipment: 'Back against a wall',
    cues: [
      'Back, head and arms against the wall, elbows at 90.',
      'Slide your arms up slowly, keeping wrists and elbows on the wall.',
      'Slide back down and squeeze shoulder blades together.',
    ],
    mistake: 'Arching your lower back to force the arms up.',
    stopIf: 'Stop if your shoulder pinches. Go only as high as feels comfortable.',
    animation: 'wallSlides',
  },
  deepSquatHold: {
    id: 'deepSquatHold',
    name: 'Supported deep squat',
    kind: 'timed',
    usesWeight: false,
    equipment: 'Holding a pole or rack',
    cues: [
      'Hold the pole, feet a bit wider than hips, toes slightly out.',
      'Sit all the way down, using the pole for balance.',
      'Keep heels down and gently push knees out with elbows.',
    ],
    mistake: 'Heels lifting off the floor. Hold the pole more to keep them down.',
    stopIf: 'Stop if your knees hurt. Do not go as deep next time.',
    animation: 'deepSquatHold',
  },

  // ---------------- Workout A ----------------
  legPress: {
    id: 'legPress',
    name: 'Leg press',
    kind: 'reps',
    usesWeight: true,
    equipment: 'Machine',
    cues: [
      'Feet flat, hip-width, in the middle of the platform.',
      'Lower slowly to a comfortable depth. Lower back stays on the pad.',
      'Push through your whole foot. Do not lock your knees at the top.',
    ],
    mistake: 'Going so deep that your lower back lifts off the seat.',
    stopIf: 'Stop if you feel knee pain or your back lifts off the pad.',
    setupHint: 'Ask staff to set the seat so your knees are about 90 degrees at the start.',
    intensityNote: true,
    animation: 'legPress',
  },
  latPulldown: {
    id: 'latPulldown',
    name: 'Lat pulldown',
    kind: 'reps',
    usesWeight: true,
    equipment: 'Cable machine',
    cues: [
      'Thighs under the pad, grip a bit wider than shoulders.',
      'Pull the bar to your upper chest, elbows down and back.',
      'Let it rise slowly with a full stretch at the top.',
    ],
    mistake: 'Leaning far back and using momentum.',
    stopIf: 'Stop if you feel shoulder pinching at the top.',
    setupHint: 'Set the thigh pad so it holds you down firmly.',
    intensityNote: true,
    animation: 'latPulldown',
  },
  legCurl: {
    id: 'legCurl',
    name: 'Seated leg curl',
    kind: 'reps',
    usesWeight: true,
    equipment: 'Machine',
    cues: [
      'Back against the pad, knees lined up with the machine pivot.',
      'Curl your heels down and back slowly.',
      'Return slowly. Do not let the weight stack slam.',
    ],
    mistake: 'Lifting your hips off the seat to curl more weight.',
    stopIf: 'Stop if you feel sharp pain behind the knee.',
    setupHint: 'Ask staff to set the pad above your ankles and the seat so the knee lines up with the pivot.',
    intensityNote: true,
    animation: 'legCurl',
  },
  chestPress: {
    id: 'chestPress',
    name: 'Chest press machine',
    kind: 'reps',
    usesWeight: true,
    equipment: 'Machine',
    cues: [
      'Handles at mid-chest height, feet flat.',
      'Push forward smoothly, elbows slightly below shoulders.',
      'Return slowly until you feel a light stretch in the chest.',
    ],
    mistake: 'Shrugging shoulders up toward your ears.',
    stopIf: 'Stop if you feel shoulder pain in the stretched position.',
    setupHint: 'Set the seat so the handles line up with the middle of your chest.',
    intensityNote: true,
    animation: 'chestPress',
  },
  gluteBridge: {
    id: 'gluteBridge',
    name: 'Glute bridge',
    kind: 'reps',
    usesWeight: false,
    equipment: 'Mat, floor',
    cues: [
      'Lie on your back, knees bent, feet flat near your bottom.',
      'Push through your heels and squeeze your glutes to lift your hips.',
      'Pause at the top, then lower slowly.',
    ],
    mistake: 'Arching the lower back instead of squeezing the glutes.',
    stopIf: 'Stop if you feel lower back pain. Lift less high.',
    animation: 'gluteBridge',
  },
  deadBug: {
    id: 'deadBug',
    name: 'Dead bug',
    kind: 'reps',
    perSide: true,
    usesWeight: false,
    equipment: 'Mat, floor',
    cues: [
      'On your back, arms up, knees over hips, lower back pressed down.',
      'Slowly lower the opposite arm and leg toward the floor.',
      'Breathe out as you lower. Return and switch.',
    ],
    mistake: 'Letting the lower back arch off the floor.',
    stopIf: 'Stop if your lower back lifts or hurts. Lower less far.',
    animation: 'deadBug',
  },

  // ---------------- Workout B ----------------
  boxSquat: {
    id: 'boxSquat',
    name: 'Box squat to bench',
    kind: 'reps',
    usesWeight: false,
    equipment: 'Bodyweight, bench behind you',
    cues: [
      'Stand in front of the bench, feet shoulder-width, toes slightly out.',
      'Push your hips back and sit down slowly, chest up.',
      'Touch the bench lightly, then stand up by pushing the floor away.',
    ],
    mistake: 'Dropping onto the bench instead of controlling the descent.',
    stopIf: 'Stop if your knees hurt. Use a higher bench or box.',
    animation: 'boxSquat',
  },
  cableRow: {
    id: 'cableRow',
    name: 'Seated cable row',
    kind: 'reps',
    usesWeight: true,
    equipment: 'Cable machine, low row',
    cues: [
      'Sit tall, knees slightly bent, chest up.',
      'Pull the handle to your belly button, elbows close to your sides.',
      'Squeeze your shoulder blades, then return slowly.',
    ],
    mistake: 'Rounding your back and rocking back and forth.',
    stopIf: 'Stop if you feel lower back pain.',
    setupHint: 'Use the V-shaped or neutral handle if available.',
    intensityNote: true,
    animation: 'cableRow',
  },
  hipAbductor: {
    id: 'hipAbductor',
    name: 'Hip abductor',
    kind: 'reps',
    usesWeight: true,
    equipment: 'Machine',
    cues: [
      'Sit tall with your back against the pad.',
      'Push your knees apart slowly against the pads.',
      'Pause at the widest point, then return slowly.',
    ],
    mistake: 'Letting the pads snap back quickly.',
    stopIf: 'Stop if you feel sharp pain at the outside of the hip.',
    setupHint: 'Ask staff to show how to set the starting width.',
    intensityNote: true,
    animation: 'hipAbductor',
  },
  shoulderPress: {
    id: 'shoulderPress',
    name: 'Shoulder press machine',
    kind: 'reps',
    usesWeight: true,
    equipment: 'Machine, keep it light',
    cues: [
      'Handles at about ear height, back against the pad.',
      'Press up smoothly without locking your elbows hard.',
      'Lower slowly to ear height.',
    ],
    mistake: 'Arching your back to push the weight up.',
    stopIf: 'Stop if your shoulder or neck pinches.',
    setupHint: 'Set the seat so the handles start around ear height.',
    intensityNote: true,
    animation: 'shoulderPress',
  },
  inclinePushup: {
    id: 'inclinePushup',
    name: 'Incline push-up',
    kind: 'reps',
    usesWeight: false,
    equipment: 'Smith bar at chest height',
    cues: [
      'Hands on the bar slightly wider than shoulders, body in a straight line.',
      'Lower your chest to the bar slowly, elbows about 45 degrees out.',
      'Push back up. Squeeze your glutes to keep a straight line.',
    ],
    mistake: 'Hips sagging or sticking up.',
    stopIf: 'Stop if your wrists or shoulders hurt. Raise the bar higher.',
    setupHint: 'Make sure the Smith bar is locked in place before leaning on it.',
    animation: 'inclinePushup',
  },
  birdDog: {
    id: 'birdDog',
    name: 'Bird dog',
    kind: 'reps',
    perSide: true,
    usesWeight: false,
    equipment: 'Mat, on hands and knees',
    cues: [
      'Hands under shoulders, knees under hips, back flat.',
      'Reach one arm forward and the opposite leg back, slowly.',
      'Hold for a breath, then return without wobbling.',
    ],
    mistake: 'Lifting the leg so high that the back arches.',
    stopIf: 'Stop if your lower back hurts. Reach only the leg, or only the arm.',
    animation: 'birdDog',
  },

  // ---------------- Hip hinge practice ----------------
  hipHinge: {
    id: 'hipHinge',
    name: 'Hip hinge practice',
    kind: 'reps',
    usesWeight: false,
    equipment: 'Broomstick or dowel',
    cues: [
      'Stick along your back touching head, upper back and tailbone.',
      'Push your hips back, soft knees, chest stays up.',
      'Keep all three contact points, then squeeze glutes to stand.',
    ],
    mistake: 'Bending the knees a lot and squatting instead of hinging.',
    stopIf: 'Stop if your lower back hurts. Go less far down.',
    animation: 'hipHinge',
  },
};

export const program: Program = {
  name: 'Her First Gym Plan',
  treadmill: { exerciseId: 'treadmill', seconds: 5 * 60 },
  mobility: {
    id: 'mobility',
    name: 'Daily mobility routine',
    note: MOBILITY_NOTE,
    items: [
      { exerciseId: 'catCow', reps: 10, sets: 1, restSeconds: 0 },
      { exerciseId: 'childsPose', holdSeconds: 40, sets: 1, restSeconds: 0 },
      { exerciseId: 'openBook', reps: 8, sets: 1, restSeconds: 0 },
      { exerciseId: 'hipFlexorStretch', holdSeconds: 30, sets: 1, restSeconds: 0 },
      { exerciseId: 'ninetyNinety', reps: 8, sets: 1, restSeconds: 0 },
      { exerciseId: 'hamstringStretch', holdSeconds: 30, sets: 1, restSeconds: 0 },
      { exerciseId: 'ankleRocks', reps: 10, sets: 1, restSeconds: 0 },
      { exerciseId: 'wallSlides', reps: 10, sets: 1, restSeconds: 0 },
      { exerciseId: 'deepSquatHold', holdSeconds: 20, sets: 3, restSeconds: 20 },
    ],
  },
  hinge: { exerciseId: 'hipHinge', reps: 10, sets: 1, restSeconds: 0 },
  phases: [
    {
      id: 'phase1',
      name: 'Phase 1: Foundations',
      weeks: [1, 4],
      gymDaysPerWeek: 3,
      setRules: [
        { weeks: [1, 2], sets: 2 },
        { weeks: [3, 4], sets: 3 },
      ],
      workouts: [
        {
          id: 'A',
          name: 'Workout A',
          items: [
            { exerciseId: 'legPress', reps: 12, restSeconds: 90 },
            { exerciseId: 'latPulldown', reps: 12, restSeconds: 90 },
            { exerciseId: 'legCurl', reps: 12, restSeconds: 75 },
            { exerciseId: 'chestPress', reps: 12, restSeconds: 75 },
            { exerciseId: 'gluteBridge', reps: 12, restSeconds: 60 },
            { exerciseId: 'deadBug', reps: 6, restSeconds: 45 },
          ],
        },
        {
          id: 'B',
          name: 'Workout B',
          items: [
            { exerciseId: 'boxSquat', reps: 10, restSeconds: 90 },
            { exerciseId: 'cableRow', reps: 12, restSeconds: 90 },
            { exerciseId: 'hipAbductor', reps: 15, restSeconds: 60 },
            { exerciseId: 'shoulderPress', reps: 12, restSeconds: 75 },
            { exerciseId: 'inclinePushup', reps: [8, 10], restSeconds: 75 },
            { exerciseId: 'birdDog', reps: 6, restSeconds: 45 },
          ],
        },
      ],
    },
    {
      id: 'phase2',
      name: 'Phase 2: Building strength',
      weeks: [5, 8],
      locked: true,
      lockNote: 'Unlocks after week 4.',
      gymDaysPerWeek: 3,
      setRules: [{ weeks: [5, 8], sets: 3 }],
      workouts: [],
      plannedExercises: [
        'Goblet squat',
        'Dumbbell Romanian deadlift',
        'Hip thrust',
        'Inverted row',
        "Farmer's walk",
      ],
    },
    {
      id: 'phase3',
      name: 'Phase 3: Power',
      weeks: [9, Infinity],
      locked: true,
      lockNote: 'Unlocks after phase 2.',
      gymDaysPerWeek: 3,
      setRules: [{ weeks: [9, Infinity], sets: 3 }],
      workouts: [],
      plannedExercises: ['Kettlebell swing'],
    },
  ],
  weeklyTargets: { gym: 3, mobility: 7 },
};

export function getExercise(id: string): Exercise {
  const ex = exercises[id];
  if (!ex) throw new Error(`Unknown exercise: ${id}`);
  return ex;
}

/** Exercises in the order they appear in the program (for the library). */
export function libraryOrder(): Exercise[] {
  const ids: string[] = [];
  const push = (id: string) => {
    if (!ids.includes(id)) ids.push(id);
  };
  push(program.treadmill.exerciseId);
  program.mobility.items.forEach((i) => push(i.exerciseId));
  program.phases.forEach((p) =>
    p.workouts.forEach((w) => w.items.forEach((i) => push(i.exerciseId))),
  );
  push(program.hinge.exerciseId);
  return ids.map(getExercise);
}
