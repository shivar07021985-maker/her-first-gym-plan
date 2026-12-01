// Visual form cues drawn ON the rendered clip, timed to the movement.
//
// Coordinates are fractions of the video frame: x 0..1 from the left, y 0..1
// from the top. `t` is the window in seconds within the clip's loop during
// which the element is shown. Author these per exercise and view by looking at
// the clip frame by frame (ffmpeg fps=2 contact sheet).
//
// Element kinds:
//  callout  a short label with a leader line to a body part
//  ring     a highlight circle around a body part
//  line     an alignment guide (e.g. "back flat against the pad")
//  arrow    a movement direction
//  angle    a joint angle arc with a small label (e.g. "~90°")

export type Pt = [number, number];

export type Overlay =
  | { kind: 'callout'; text: string; anchor: Pt; label: Pt; t: [number, number]; tone?: Tone }
  | { kind: 'ring'; at: Pt; r: number; t: [number, number]; tone?: Tone }
  | { kind: 'line'; from: Pt; to: Pt; t: [number, number]; tone?: Tone; dashed?: boolean }
  | { kind: 'arrow'; from: Pt; to: Pt; t: [number, number]; tone?: Tone }
  | { kind: 'angle'; at: Pt; r: number; from: number; to: number; text?: string; t: [number, number]; tone?: Tone };

export type Tone = 'accent' | 'good' | 'warn';

export const annotations: Record<string, Partial<Record<'side' | 'front' | 'top', Overlay[]>>> = {
  legPress: {
    side: [
      // Rep 1 (0-5 s): set-up cues.
      { kind: 'ring', at: [0.29, 0.44], r: 0.07, t: [0, 2.3], tone: 'good' },
      { kind: 'callout', text: 'Feet flat, hip-width, middle of the platform', anchor: [0.29, 0.44], label: [0.3, 0.1], t: [0, 2.3], tone: 'good' },

      { kind: 'line', from: [0.6, 0.79], to: [0.85, 0.33], t: [2.3, 5], tone: 'good', dashed: true },
      { kind: 'ring', at: [0.7, 0.62], r: 0.06, t: [2.3, 5], tone: 'good' },
      { kind: 'callout', text: 'Lower back stays on the pad', anchor: [0.7, 0.62], label: [0.62, 0.1], t: [2.3, 5], tone: 'good' },

      // Rep 2 (5-10 s): the movement itself.
      { kind: 'arrow', from: [0.26, 0.35], to: [0.4, 0.44], t: [5, 6.8], tone: 'accent' },
      { kind: 'callout', text: 'Lower slowly to a comfortable depth', anchor: [0.36, 0.42], label: [0.36, 0.1], t: [5, 6.8], tone: 'accent' },
      { kind: 'angle', at: [0.47, 0.48], r: 0.09, from: 150, to: 240, text: 'about 90°', t: [6.8, 7.6], tone: 'accent' },

      { kind: 'arrow', from: [0.44, 0.46], to: [0.3, 0.37], t: [7.6, 9.4], tone: 'accent' },
      { kind: 'callout', text: 'Push through your whole foot', anchor: [0.3, 0.44], label: [0.34, 0.1], t: [7.6, 9.2], tone: 'accent' },
      { kind: 'ring', at: [0.52, 0.38], r: 0.06, t: [9.2, 10], tone: 'warn' },
      { kind: 'callout', text: 'Do not lock your knees at the top', anchor: [0.52, 0.38], label: [0.4, 0.1], t: [9.2, 10], tone: 'warn' },
    ],
  },
};
