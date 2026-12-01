// Exports the keyframe data in src/data/animations.ts to JSON for the Blender
// render pipeline in blender/gym_render.py.
// Run: npx tsx tools/export-animations.ts > blender/animations.json
import { animations } from '../src/data/animations';
import { exercises } from '../src/data/program';
import { LIMB, STANDING } from '../src/animation/engine';

const musclesByExercise: Record<string, string[]> = {
  treadmill: ['thigh', 'shin'],
  catCow: ['torsoLower', 'torsoUpper'],
  childsPose: ['torsoLower'],
  openBook: ['torsoUpper'],
  hipFlexorStretch: ['thigh'],
  ninetyNinety: ['glutes'],
  hamstringStretch: ['thigh'],
  ankleRocks: ['shin'],
  wallSlides: ['shoulder', 'torsoUpper'],
  deepSquatHold: ['thigh', 'glutes'],
  legPress: ['thigh', 'glutes'],
  latPulldown: ['torsoUpper', 'upperArm'],
  legCurl: ['thigh'],
  chestPress: ['torsoUpper', 'upperArm'],
  gluteBridge: ['glutes', 'thigh'],
  deadBug: ['torsoLower'],
  boxSquat: ['thigh', 'glutes'],
  cableRow: ['torsoUpper', 'upperArm'],
  hipAbductor: ['glutes'],
  shoulderPress: ['shoulder', 'upperArm'],
  inclinePushup: ['torsoUpper', 'upperArm'],
  birdDog: ['torsoLower', 'glutes'],
  hipHinge: ['glutes', 'thigh'],
};

const out = {
  limb: LIMB,
  standing: STANDING,
  exercises: Object.values(exercises).map((ex) => ({
    id: ex.id,
    name: ex.name,
    animation: ex.animation,
    muscles: musclesByExercise[ex.id] ?? [],
    views: animations[ex.animation]?.views ?? {},
  })),
};

process.stdout.write(JSON.stringify(out, null, 1));
