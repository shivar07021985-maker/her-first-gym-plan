// Form animations: one looping stick-figure animation per exercise.
//
// Every pose is a set of joint angles in degrees measured from "straight
// down": 0 = down, 90 = right (the way the figure faces), 180 = up, -90 = left.
// Keyframes list the time (seconds) inside the cycle and only the angles that
// change from `base`. Tempo is about 2 s down / 1-2 s up as the plan asks.
//
// Joint names for props: hip, spine, shoulder, head, kneeN, ankleN, toeN,
// kneeF, ankleF, toeF, elbowN, handN, elbowF, handF ("N" = near side).

import type { AnimationDef, Pose, PropShape, ViewDef } from '../animation/engine';
import { STANDING } from '../animation/engine';

const FLOOR_Y = 170;
const floor = (y = FLOOR_Y): PropShape => ({ type: 'line', x1: 20, y1: y, x2: 220, y2: y, width: 3 });
const mat = (y = 160): PropShape => ({ type: 'rect', x: 30, y, w: 180, h: 8, rx: 4, fill: true });

function view(def: Omit<ViewDef, 'base'> & { base?: Partial<Pose> }): ViewDef {
  return { ...def, base: { ...STANDING, ...(def.base ?? {}) } };
}

/** Lying on the back, head to the left. */
const SUPINE: Partial<Pose> = {
  hipX: 125,
  hipY: 152,
  torso: -90,
  head: -90,
  thighN: 90,
  shinN: 90,
  footN: 180,
  thighF: 90,
  shinF: 90,
  footF: 180,
  armN: 80,
  foreN: 80,
  armF: 80,
  foreF: 80,
};

/** Hands and knees, facing right. */
const ALL_FOURS: Partial<Pose> = {
  hipX: 108,
  hipY: 128,
  torso: 113,
  head: 100,
  thighN: 0,
  shinN: -90,
  footN: -90,
  thighF: 0,
  shinF: -90,
  footF: -90,
  armN: 0,
  foreN: 0,
  armF: 0,
  foreF: 0,
};

/** Sitting upright on a machine seat, facing right. */
const SEATED: Partial<Pose> = {
  hipX: 105,
  hipY: 112,
  torso: 180,
  head: 180,
  thighN: 90,
  shinN: 0,
  footN: 90,
  thighF: 90,
  shinF: 0,
  footF: 90,
  armN: 10,
  foreN: 60,
  armF: 10,
  foreF: 60,
};

/** Front view, standing or seated, both sides visible. */
const FRONT_STAND: Partial<Pose> = {
  hipX: 120,
  hipY: 105,
  thighN: 10,
  shinN: 0,
  footN: 0,
  thighF: -10,
  shinF: 0,
  footF: 0,
  armN: 15,
  foreN: 15,
  armF: -15,
  foreF: -15,
};

export const animations: Record<string, AnimationDef> = {
  treadmill: {
    name: 'Incline treadmill walk',
    views: {
      side: view({
        cycle: 1.3,
        base: { hipX: 118, hipY: 104, torso: 176, head: 178 },
        props: [
          { type: 'line', x1: 30, y1: 176, x2: 215, y2: 160, width: 6 },
          { type: 'rect', x: 24, y: 176, w: 196, h: 10, rx: 4, fill: true },
          { type: 'line', x1: 206, y1: 160, x2: 206, y2: 70, width: 4 },
          { type: 'line', x1: 206, y1: 70, x2: 180, y2: 80, width: 4 },
          { type: 'rect', x: 196, y: 56, w: 24, h: 14, rx: 3 },
        ],
        keyframes: [
          { t: 0, pose: { thighN: 28, shinN: 5, footN: 95, thighF: -22, shinF: -35, footF: 65, armN: -25, foreN: 10, armF: 28, foreF: 60 } },
          { t: 0.65, pose: { thighN: -22, shinN: -35, footN: 65, thighF: 28, shinF: 5, footF: 95, armN: 28, foreN: 60, armF: -25, foreF: 10 } },
        ],
      }),
    },
  },

  catCow: {
    name: 'Cat-cow',
    views: {
      side: view({
        cycle: 6,
        base: { ...ALL_FOURS },
        props: [mat(158)],
        keyframes: [
          { t: 0, pose: { torso: 113, spine: 0, head: 100 }, label: 'neutral' },
          { t: 2, pose: { torso: 128, spine: -28, head: 60, hipY: 130 }, label: 'cat: round up, breathe out' },
          { t: 3, pose: { torso: 128, spine: -28, head: 60, hipY: 130 }, label: 'cat: round up, breathe out' },
          { t: 5, pose: { torso: 100, spine: 26, head: 150, hipY: 126 }, label: 'cow: belly down, look up' },
          { t: 6, pose: { torso: 100, spine: 26, head: 150, hipY: 126 }, label: 'cow: belly down, look up' },
        ],
      }),
    },
  },

  childsPose: {
    name: "Child's pose",
    views: {
      side: view({
        cycle: 5,
        base: {
          hipX: 96,
          hipY: 108,
          torso: 58,
          spine: 20,
          head: 80,
          thighN: 36,
          shinN: -82,
          footN: -90,
          thighF: 44,
          shinF: -84,
          footF: -90,
          armN: 82,
          foreN: 90,
          armF: 82,
          foreF: 90,
        },
        props: [mat(148)],
        keyframes: [
          { t: 0, pose: { torso: 66, hipX: 96 }, label: 'sit hips back, breathe slowly' },
          { t: 2.5, pose: { torso: 69, hipX: 94 }, label: 'sit hips back, breathe slowly' },
        ],
      }),
    },
  },

  openBook: {
    name: 'Open book',
    views: {
      top: view({
        cycle: 6,
        caption: 'top view, lying on your side',
        noFade: true,
        farInFront: false,
        base: {
          hipX: 100,
          hipY: 100,
          torso: 90,
          head: 90,
          thighN: -75,
          shinN: 10,
          footN: 60,
          thighF: -80,
          shinF: 8,
          footF: 60,
          armF: 10,
          foreF: 10,
        },
        props: [{ type: 'rect', x: 20, y: 60, w: 200, h: 80, rx: 8, fill: true }],
        keyframes: [
          { t: 0, pose: { armN: 10, foreN: 10 }, label: 'arms stacked in front' },
          { t: 2.5, pose: { armN: 175, foreN: 175 }, label: 'open like a book, eyes follow hand' },
          { t: 3.5, pose: { armN: 175, foreN: 175 }, label: 'open like a book, eyes follow hand' },
          { t: 6, pose: { armN: 10, foreN: 10 }, label: 'back to start, knees together' },
        ],
      }),
    },
  },

  hipFlexorStretch: {
    name: 'Half-kneeling hip flexor stretch',
    views: {
      side: view({
        cycle: 5,
        base: {
          hipX: 112,
          hipY: 128,
          torso: 180,
          head: 180,
          thighN: 88,
          shinN: 2,
          footN: 90,
          thighF: -4,
          shinF: -90,
          footF: -90,
          armN: 20,
          foreN: 30,
          armF: -10,
          foreF: 10,
        },
        props: [mat(158)],
        keyframes: [
          { t: 0, pose: { hipX: 112, thighN: 88, shinN: 2, thighF: -4, torso: 180 }, label: 'back knee down' },
          { t: 2.5, pose: { hipX: 122, thighN: 76, shinN: 16, thighF: 14, torso: 178 }, label: 'tuck tailbone, shift forward' },
          { t: 3.5, pose: { hipX: 122, thighN: 76, shinN: 16, thighF: 14, torso: 178 }, label: 'tuck tailbone, shift forward' },
        ],
      }),
    },
  },

  ninetyNinety: {
    name: '90/90 hip switches',
    views: {
      top: view({
        cycle: 6,
        caption: 'top view, sitting',
        noFade: true,
        base: {
          hipX: 120,
          hipY: 112,
          torso: 180,
          head: 180,
          armN: -150,
          foreN: -150,
          armF: 150,
          foreF: 150,
          footN: 0,
          footF: 0,
        },
        props: [{ type: 'rect', x: 20, y: 30, w: 200, h: 150, rx: 8, fill: true }],
        keyframes: [
          { t: 0, pose: { thighN: 0, shinN: 90, footN: 90, thighF: 90, shinF: 180, footF: 180 }, label: 'both knees at 90°' },
          { t: 1, pose: { thighN: 0, shinN: 90, footN: 90, thighF: 90, shinF: 180, footF: 180 }, label: 'both knees at 90°' },
          { t: 3.5, pose: { thighN: -90, shinN: 0, footN: 0, thighF: 0, shinF: 90, footF: 90 }, label: 'rotate knees to the other side' },
          { t: 4.5, pose: { thighN: -90, shinN: 0, footN: 0, thighF: 0, shinF: 90, footF: 90 }, label: 'rotate knees to the other side' },
        ],
      }),
    },
  },

  hamstringStretch: {
    name: 'Lying hamstring stretch',
    views: {
      side: view({
        cycle: 5,
        base: { ...SUPINE, hipX: 118, hipY: 150, armN: 140, foreN: 150, armF: 140, foreF: 150 },
        props: [
          floor(160),
          { type: 'line', x1: 0, y1: 0, x2: 0, y2: 0, from: 'handN', to: 'ankleN', width: 2 },
        ],
        keyframes: [
          { t: 0, pose: { thighN: 140, shinN: 150, footN: -100, armN: 125, foreN: 135 }, label: 'towel around the foot' },
          { t: 2.5, pose: { thighN: 168, shinN: 176, footN: -100, armN: 140, foreN: 160 }, label: 'pull gently, breathe' },
          { t: 3.5, pose: { thighN: 168, shinN: 176, footN: -100, armN: 140, foreN: 160 }, label: 'pull gently, breathe' },
        ],
      }),
    },
  },

  ankleRocks: {
    name: 'Ankle rocks',
    views: {
      side: view({
        cycle: 4,
        base: { hipX: 112, hipY: 108, torso: 178, head: 180, armN: 72, foreN: 95, armF: 72, foreF: 95 },
        props: [floor(), { type: 'line', x1: 182, y1: 30, x2: 182, y2: 170, width: 6 }],
        keyframes: [
          { t: 0, pose: { hipX: 112, hipY: 108, thighN: 22, shinN: 0, footN: 90, thighF: -12, shinF: 0, footF: 90 }, label: 'heel stays down' },
          { t: 2, pose: { hipX: 124, hipY: 112, thighN: 38, shinN: 24, footN: 90, thighF: -26, shinF: -6, footF: 82 }, label: 'knee toward the wall' },
          { t: 2.6, pose: { hipX: 124, hipY: 112, thighN: 38, shinN: 24, footN: 90, thighF: -26, shinF: -6, footF: 82 }, label: 'knee toward the wall' },
        ],
      }),
    },
  },

  wallSlides: {
    name: 'Wall slides',
    views: {
      front: view({
        cycle: 5,
        caption: 'front view, back against the wall',
        noFade: true,
        base: { ...FRONT_STAND },
        props: [{ type: 'rect', x: 50, y: 20, w: 140, h: 150, rx: 4 }, floor()],
        keyframes: [
          { t: 0, pose: { armN: 95, foreN: 178, armF: -95, foreF: -178 }, label: 'elbows at 90, wrists on the wall' },
          { t: 2, pose: { armN: 145, foreN: 170, armF: -145, foreF: -170 }, label: 'slide up slowly' },
          { t: 2.8, pose: { armN: 145, foreN: 170, armF: -145, foreF: -170 }, label: 'slide up slowly' },
          { t: 4.6, pose: { armN: 95, foreN: 178, armF: -95, foreF: -178 }, label: 'slide down, squeeze shoulder blades' },
        ],
      }),
    },
  },

  deepSquatHold: {
    name: 'Supported deep squat',
    views: {
      side: view({
        cycle: 7,
        base: { head: 180 },
        props: [floor(), { type: 'line', x1: 166, y1: 40, x2: 166, y2: 170, width: 5 }],
        keyframes: [
          { t: 0, pose: { hipX: 118, hipY: 108, torso: 180, thighN: 0, shinN: 0, footN: 90, thighF: 0, shinF: 0, footF: 90, armN: 72, foreN: 100, armF: 72, foreF: 100 }, label: 'hold the pole' },
          { t: 2.2, pose: { hipX: 104, hipY: 146, torso: 162, thighN: 100, shinN: 14, footN: 90, thighF: 100, shinF: 14, footF: 90, armN: 82, foreN: 95, armF: 82, foreF: 95 }, label: 'sit all the way down, heels flat' },
          { t: 5, pose: { hipX: 104, hipY: 146, torso: 162, thighN: 100, shinN: 14, footN: 90, thighF: 100, shinF: 14, footF: 90, armN: 82, foreN: 95, armF: 82, foreF: 95 }, label: 'sit all the way down, heels flat' },
          { t: 6.5, pose: { hipX: 118, hipY: 108, torso: 180, thighN: 0, shinN: 0, footN: 90, thighF: 0, shinF: 0, footF: 90, armN: 72, foreN: 100, armF: 72, foreF: 100 }, label: 'stand up' },
        ],
      }),
    },
  },

  legPress: {
    name: 'Leg press',
    views: {
      side: view({
        cycle: 4,
        base: { hipX: 96, hipY: 124, torso: 225, head: 225, armN: 55, foreN: -30, armF: 55, foreF: -30, footN: 210, footF: 210 },
        props: [
          { type: 'line', x1: 100, y1: 140, x2: 54, y2: 94, width: 10 },
          { type: 'line', x1: 84, y1: 142, x2: 118, y2: 142, width: 10 },
          { type: 'rect', x: 40, y: 150, w: 160, h: 12, rx: 3, fill: true },
          { type: 'line', x1: -12, y1: -21, x2: 10, y2: 17, from: 'ankleN', to: 'ankleN', width: 7 },
        ],
        keyframes: [
          { t: 0, pose: { thighN: 120, shinN: 120, thighF: 120, shinF: 120 }, label: 'knees soft at the top' },
          { t: 2, pose: { thighN: 162, shinN: 78, thighF: 162, shinF: 78 }, label: 'lower slowly, back stays on the pad' },
          { t: 2.4, pose: { thighN: 162, shinN: 78, thighF: 162, shinF: 78 }, label: 'lower slowly, back stays on the pad' },
          { t: 3.8, pose: { thighN: 120, shinN: 120, thighF: 120, shinF: 120 }, label: 'push through the whole foot' },
        ],
      }),
    },
  },

  latPulldown: {
    name: 'Lat pulldown',
    views: {
      front: view({
        cycle: 4,
        caption: 'front view',
        noFade: true,
        base: { ...FRONT_STAND, hipY: 118, thighN: 22, thighF: -22, shinN: 0, shinF: 0 },
        props: [
          { type: 'rect', x: 92, y: 8, w: 56, h: 10, rx: 3, fill: true },
          { type: 'line', x1: 120, y1: 18, x2: 120, y2: 34, width: 3 },
          { type: 'rect', x: 86, y: 128, w: 68, h: 10, rx: 4, fill: true },
          { type: 'line', x1: -6, y1: 0, x2: 6, y2: 0, from: 'handN', to: 'handF', width: 6 },
        ],
        keyframes: [
          { t: 0, pose: { armN: 150, foreN: 165, armF: -150, foreF: -165 }, label: 'full stretch at the top' },
          { t: 1.5, pose: { armN: 35, foreN: 195, armF: -35, foreF: -195 }, label: 'pull to the upper chest, elbows down' },
          { t: 2, pose: { armN: 35, foreN: 195, armF: -35, foreF: -195 }, label: 'pull to the upper chest, elbows down' },
          { t: 4, pose: { armN: 150, foreN: 165, armF: -150, foreF: -165 }, label: 'let it rise slowly' },
        ],
      }),
    },
  },

  legCurl: {
    name: 'Seated leg curl',
    views: {
      side: view({
        cycle: 4.5,
        base: { ...SEATED, hipX: 100, hipY: 110, armN: 30, foreN: 30, armF: 30, foreF: 30 },
        props: [
          { type: 'line', x1: 94, y1: 112, x2: 94, y2: 62, width: 10 },
          { type: 'rect', x: 86, y: 114, w: 60, h: 10, rx: 4, fill: true },
          { type: 'rect', x: 100, y: 124, w: 10, h: 46, rx: 3, fill: true },
          { type: 'circle', cx: 0, cy: 0, r: 6, follow: 'ankleN', dx: 0, dy: -4 },
        ],
        keyframes: [
          { t: 0, pose: { shinN: 88, footN: 178, shinF: 88, footF: 178 }, label: 'legs out, back on the pad' },
          { t: 1.5, pose: { shinN: 8, footN: 98, shinF: 8, footF: 98 }, label: 'curl heels down and back' },
          { t: 2.2, pose: { shinN: 8, footN: 98, shinF: 8, footF: 98 }, label: 'curl heels down and back' },
          { t: 4.2, pose: { shinN: 88, footN: 178, shinF: 88, footF: 178 }, label: 'return slowly' },
        ],
      }),
    },
  },

  chestPress: {
    name: 'Chest press machine',
    views: {
      side: view({
        cycle: 4,
        base: { ...SEATED, hipX: 100, hipY: 118, thighN: 80, shinN: 0, thighF: 80, shinF: 0 },
        props: [
          { type: 'line', x1: 94, y1: 120, x2: 94, y2: 66, width: 10 },
          { type: 'rect', x: 86, y: 122, w: 46, h: 10, rx: 4, fill: true },
          floor(),
          { type: 'circle', cx: 0, cy: 0, r: 5, follow: 'handN' },
        ],
        keyframes: [
          { t: 0, pose: { armN: -55, foreN: 92, armF: -55, foreF: 92 }, label: 'handles at mid-chest' },
          { t: 1.5, pose: { armN: 88, foreN: 92, armF: 88, foreF: 92 }, label: 'push forward smoothly' },
          { t: 2, pose: { armN: 88, foreN: 92, armF: 88, foreF: 92 }, label: 'push forward smoothly' },
          { t: 4, pose: { armN: -55, foreN: 92, armF: -55, foreF: 92 }, label: 'return slowly, light stretch' },
        ],
      }),
    },
  },

  gluteBridge: {
    name: 'Glute bridge',
    views: {
      side: view({
        cycle: 4,
        base: { ...SUPINE, hipX: 120, hipY: 154, armN: 85, foreN: 85, armF: 85, foreF: 85 },
        props: [floor(162)],
        keyframes: [
          { t: 0, pose: { hipX: 120, hipY: 154, torso: -90, head: -90, thighN: 150, shinN: 26, footN: 118, thighF: 150, shinF: 26, footF: 118 }, label: 'feet flat near your bottom' },
          { t: 1.5, pose: { hipX: 115, hipY: 132, torso: -60, head: -75, thighN: 102, shinN: 8, footN: 98, thighF: 102, shinF: 8, footF: 98 }, label: 'squeeze glutes, lift hips' },
          { t: 2.2, pose: { hipX: 115, hipY: 132, torso: -60, head: -75, thighN: 102, shinN: 8, footN: 98, thighF: 102, shinF: 8, footF: 98 }, label: 'squeeze glutes, lift hips' },
          { t: 4, pose: { hipX: 120, hipY: 154, torso: -90, head: -90, thighN: 150, shinN: 26, footN: 118, thighF: 150, shinF: 26, footF: 118 }, label: 'lower slowly' },
        ],
      }),
    },
  },

  deadBug: {
    name: 'Dead bug',
    views: {
      side: view({
        cycle: 5,
        base: { ...SUPINE, hipX: 126, hipY: 150, thighF: 180, shinF: 90, footF: 180, armN: 180, foreN: 180, footN: 180 },
        props: [floor(160)],
        keyframes: [
          { t: 0, pose: { thighN: 180, shinN: 90, armF: 180, foreF: 180 }, label: 'knees over hips, arms up' },
          { t: 2, pose: { thighN: 128, shinN: 112, armF: 255, foreF: 258 }, label: 'lower opposite arm and leg, breathe out' },
          { t: 2.8, pose: { thighN: 128, shinN: 112, armF: 255, foreF: 258 }, label: 'lower opposite arm and leg, breathe out' },
          { t: 4.6, pose: { thighN: 180, shinN: 90, armF: 180, foreF: 180 }, label: 'back to start, lower back stays down' },
        ],
      }),
    },
  },

  boxSquat: {
    name: 'Box squat to bench',
    views: {
      side: view({
        cycle: 4.5,
        base: { head: 180, armN: 95, foreN: 95, armF: 95, foreF: 95 },
        props: [floor(), { type: 'rect', x: 44, y: 142, w: 56, h: 28, rx: 3 }],
        keyframes: [
          { t: 0, pose: { hipX: 125, hipY: 110, torso: 180, thighN: 0, shinN: 0, thighF: 0, shinF: 0, armN: 20, foreN: 30, armF: 20, foreF: 30 }, label: 'stand in front of the bench' },
          { t: 2, pose: { hipX: 98, hipY: 140, torso: 152, thighN: 92, shinN: 2, thighF: 92, shinF: 2, armN: 110, foreN: 120, armF: 110, foreF: 120 }, label: 'hips back, sit down slowly' },
          { t: 2.6, pose: { hipX: 98, hipY: 140, torso: 152, thighN: 92, shinN: 2, thighF: 92, shinF: 2, armN: 110, foreN: 120, armF: 110, foreF: 120 }, label: 'touch lightly, do not plop' },
          { t: 4.2, pose: { hipX: 125, hipY: 110, torso: 180, thighN: 0, shinN: 0, thighF: 0, shinF: 0, armN: 20, foreN: 30, armF: 20, foreF: 30 }, label: 'push the floor away to stand' },
        ],
      }),
    },
  },

  cableRow: {
    name: 'Seated cable row',
    views: {
      side: view({
        cycle: 4,
        base: { ...SEATED, hipX: 92, hipY: 128, thighN: 82, shinN: 62, footN: 150, thighF: 82, shinF: 62, footF: 150 },
        props: [
          { type: 'rect', x: 70, y: 130, w: 44, h: 10, rx: 4, fill: true },
          { type: 'line', x1: 160, y1: 118, x2: 168, y2: 160, width: 8 },
          { type: 'line', x1: 196, y1: 40, x2: 196, y2: 170, width: 6 },
          floor(),
          { type: 'line', x1: 0, y1: 0, x2: -4, y2: 0, from: 'handN', width: 2 },
          { type: 'line', x1: 4, y1: 0, x2: 196, y2: 96, from: 'handN', width: 2 },
          { type: 'circle', cx: 0, cy: 0, r: 5, follow: 'handN' },
        ],
        keyframes: [
          { t: 0, pose: { armN: 92, foreN: 92, armF: 92, foreF: 92, torso: 176 }, label: 'arms long, chest up' },
          { t: 1.5, pose: { armN: -28, foreN: 82, armF: -28, foreF: 82, torso: 182 }, label: 'pull to the belly button, elbows in' },
          { t: 2.1, pose: { armN: -28, foreN: 82, armF: -28, foreF: 82, torso: 182 }, label: 'squeeze shoulder blades' },
          { t: 4, pose: { armN: 92, foreN: 92, armF: 92, foreF: 92, torso: 176 }, label: 'return slowly' },
        ],
      }),
    },
  },

  hipAbductor: {
    name: 'Hip abductor',
    views: {
      front: view({
        cycle: 4,
        caption: 'front view, seated',
        noFade: true,
        base: { ...FRONT_STAND, hipY: 112, armN: 40, foreN: 20, armF: -40, foreF: -20 },
        props: [
          { type: 'rect', x: 88, y: 118, w: 64, h: 10, rx: 4, fill: true },
          { type: 'rect', x: -5, y: -10, w: 10, h: 22, rx: 3, fill: true, follow: 'kneeN', dx: 8, dy: 0 },
          { type: 'rect', x: -5, y: -10, w: 10, h: 22, rx: 3, fill: true, follow: 'kneeF', dx: -8, dy: 0 },
        ],
        keyframes: [
          { t: 0, pose: { thighN: 12, shinN: 4, thighF: -12, shinF: -4 }, label: 'sit tall, back on the pad' },
          { t: 1.5, pose: { thighN: 42, shinN: 38, thighF: -42, shinF: -38 }, label: 'push knees apart slowly' },
          { t: 2.2, pose: { thighN: 42, shinN: 38, thighF: -42, shinF: -38 }, label: 'pause at the widest point' },
          { t: 4, pose: { thighN: 12, shinN: 4, thighF: -12, shinF: -4 }, label: 'return slowly' },
        ],
      }),
    },
  },

  shoulderPress: {
    name: 'Shoulder press machine',
    views: {
      front: view({
        cycle: 4,
        caption: 'front view, seated',
        noFade: true,
        base: { ...FRONT_STAND, hipY: 118, thighN: 22, thighF: -22 },
        props: [
          { type: 'rect', x: 86, y: 124, w: 68, h: 10, rx: 4, fill: true },
          { type: 'circle', cx: 0, cy: 0, r: 5, follow: 'handN' },
          { type: 'circle', cx: 0, cy: 0, r: 5, follow: 'handF' },
        ],
        keyframes: [
          { t: 0, pose: { armN: 100, foreN: 180, armF: -100, foreF: -180 }, label: 'handles at ear height' },
          { t: 1.5, pose: { armN: 160, foreN: 172, armF: -160, foreF: -172 }, label: 'press up smoothly' },
          { t: 2, pose: { armN: 160, foreN: 172, armF: -160, foreF: -172 }, label: 'press up smoothly' },
          { t: 4, pose: { armN: 100, foreN: 180, armF: -100, foreF: -180 }, label: 'lower slowly to ear height' },
        ],
      }),
    },
  },

  inclinePushup: {
    name: 'Incline push-up',
    views: {
      side: view({
        cycle: 4,
        base: { hipX: 128, hipY: 118, footN: 90, footF: 90 },
        props: [
          floor(),
          { type: 'line', x1: 186, y1: 170, x2: 186, y2: 40, width: 5 },
          { type: 'line', x1: 170, y1: 110, x2: 202, y2: 110, width: 8 },
          { type: 'circle', cx: 186, cy: 110, r: 6 },
        ],
        keyframes: [
          { t: 0, pose: { hipX: 128, hipY: 118, thighN: -30, shinN: -30, thighF: -30, shinF: -30, torso: 150, head: 150, armN: 60, foreN: 60, armF: 60, foreF: 60 }, label: 'body in a straight line' },
          { t: 2, pose: { hipX: 136, hipY: 122, thighN: -37, shinN: -37, thighF: -37, shinF: -37, torso: 143, head: 143, armN: -30, foreN: 100, armF: -30, foreF: 100 }, label: 'lower chest to the bar slowly' },
          { t: 2.4, pose: { hipX: 136, hipY: 122, thighN: -37, shinN: -37, thighF: -37, shinF: -37, torso: 143, head: 143, armN: -30, foreN: 100, armF: -30, foreF: 100 }, label: 'lower chest to the bar slowly' },
          { t: 3.8, pose: { hipX: 128, hipY: 118, thighN: -30, shinN: -30, thighF: -30, shinF: -30, torso: 150, head: 150, armN: 60, foreN: 60, armF: 60, foreF: 60 }, label: 'push back up, squeeze glutes' },
        ],
      }),
    },
  },

  birdDog: {
    name: 'Bird dog',
    views: {
      side: view({
        cycle: 5,
        base: { ...ALL_FOURS },
        props: [mat(158)],
        keyframes: [
          { t: 0, pose: { armN: 0, foreN: 0, thighF: 0, shinF: -90 }, label: 'back flat, eyes down' },
          { t: 2, pose: { armN: 108, foreN: 105, thighF: -92, shinF: -92 }, label: 'opposite arm and leg out, hold a breath' },
          { t: 3, pose: { armN: 108, foreN: 105, thighF: -92, shinF: -92 }, label: 'opposite arm and leg out, hold a breath' },
          { t: 4.6, pose: { armN: 0, foreN: 0, thighF: 0, shinF: -90 }, label: 'return without wobbling' },
        ],
      }),
    },
  },

  hipHinge: {
    name: 'Hip hinge practice',
    views: {
      side: view({
        cycle: 5,
        base: { head: 180, armN: 160, foreN: -150, armF: -40, foreF: -150 },
        props: [floor(), { type: 'stick', from: 'hip', to: 'head', offset: 7, extend: 14, width: 4 }],
        keyframes: [
          { t: 0, pose: { hipX: 120, hipY: 108, torso: 180, head: 180, thighN: 0, shinN: 0, thighF: 0, shinF: 0, armN: 160, foreN: -150, armF: -40, foreF: -150 }, label: 'stick touches head, upper back, tailbone' },
          { t: 2, pose: { hipX: 108, hipY: 112, torso: 122, head: 122, thighN: 16, shinN: -6, thighF: 16, shinF: -6, armN: 100, foreN: -150, armF: -70, foreF: -150 }, label: 'push hips back, soft knees' },
          { t: 2.6, pose: { hipX: 108, hipY: 112, torso: 122, head: 122, thighN: 16, shinN: -6, thighF: 16, shinF: -6, armN: 100, foreN: -150, armF: -70, foreF: -150 }, label: 'all three points still touching' },
          { t: 4.4, pose: { hipX: 120, hipY: 108, torso: 180, head: 180, thighN: 0, shinN: 0, thighF: 0, shinF: 0, armN: 160, foreN: -150, armF: -40, foreF: -150 }, label: 'squeeze glutes to stand' },
        ],
      }),
    },
  },
};
