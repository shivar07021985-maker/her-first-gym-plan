// Numbered form markers drawn over a rendered clip. Each marker matches one of
// the three cues listed under the animation (1, 2, 3), so she can see WHERE on
// the body each cue applies. Positions are fractions of the video frame
// (0..1 from the left, 0..1 from the top). Author them per exercise and view.

export interface Marker {
  cue: 1 | 2 | 3;
  x: number;
  y: number;
}

export const annotations: Record<string, Partial<Record<'side' | 'front' | 'top', Marker[]>>> = {
  legPress: {
    side: [
      { cue: 1, x: 0.29, y: 0.44 }, // feet flat on the platform
      { cue: 2, x: 0.7, y: 0.62 }, // lower back on the pad
      { cue: 3, x: 0.52, y: 0.4 }, // knees: push, do not lock
    ],
  },
};
