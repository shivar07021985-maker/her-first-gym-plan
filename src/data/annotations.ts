// Quiet form cues for rendered clips: one short caption at a time, shown at the
// bottom of the video during the phase of the movement it applies to. Nothing
// is drawn over the body, so the clip itself stays clean.
//
// `t` is the window in seconds within the clip's loop. Richer elements
// (rings, lines, arrows, angle arcs) are still supported by ClipOverlay for
// exercises that need them, but captions are the default.

export type Pt = [number, number];
export type Tone = 'accent' | 'good' | 'warn';

export type Overlay =
  | { kind: 'caption'; text: string; t: [number, number]; tone?: Tone }
  | { kind: 'callout'; text: string; anchor: Pt; label: Pt; t: [number, number]; tone?: Tone }
  | { kind: 'ring'; at: Pt; r: number; t: [number, number]; tone?: Tone }
  | { kind: 'line'; from: Pt; to: Pt; t: [number, number]; tone?: Tone; dashed?: boolean }
  | { kind: 'arrow'; from: Pt; to: Pt; t: [number, number]; tone?: Tone }
  | { kind: 'angle'; at: Pt; r: number; from: number; to: number; text?: string; t: [number, number]; tone?: Tone };

export const annotations: Record<string, Partial<Record<'side' | 'front' | 'top', Overlay[]>>> = {
  legPress: {
    side: [
      // Rep 1: set-up. Rep 2: the movement. (10 s loop, two reps.)
      { kind: 'caption', text: 'Feet flat, hip-width, middle of the platform', t: [0, 2.5], tone: 'good' },
      { kind: 'caption', text: 'Lower back stays on the pad', t: [2.5, 5], tone: 'good' },
      { kind: 'caption', text: 'Lower slowly, knees to about 90°', t: [5, 7.5], tone: 'accent' },
      { kind: 'caption', text: 'Push through the whole foot, don’t lock the knees', t: [7.5, 10], tone: 'accent' },
    ],
  },
};
