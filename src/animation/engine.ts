/**
 * Data-driven stick figure renderer.
 *
 * A pose is a set of joint angles in degrees. Every segment angle is measured
 * from "straight down": 0 points down, 90 points right (the direction the
 * figure faces in side view), 180 points up, -90 points left.
 *
 * Joint chain: hip -> torso -> neck/head and shoulders -> arms.
 *              hip -> thighs -> shins -> feet.
 */

export interface Pose {
  /** Hip position in the 240x200 viewBox. */
  hipX: number;
  hipY: number;
  torso: number;
  head: number;
  thighN: number; // near leg
  shinN: number;
  footN: number;
  thighF: number; // far leg
  shinF: number;
  footF: number;
  armN: number; // near upper arm
  foreN: number;
  armF: number; // far upper arm
  foreF: number;
  /** Bend of the upper half of the torso relative to the lower half (rounding). */
  spine?: number;
  /** Optional scale (1 = default limb lengths). */
  scale?: number;
}

export type PropShape =
  | {
      type: 'line';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      width?: number;
      /** When set, (x1,y1) is an offset from this joint. */
      from?: JointName;
      /** When set, (x2,y2) is an offset from this joint. */
      to?: JointName;
    }
  | { type: 'rect'; x: number; y: number; w: number; h: number; rx?: number; fill?: boolean; follow?: JointName; dx?: number; dy?: number }
  | { type: 'circle'; cx: number; cy: number; r: number; follow?: JointName; dx?: number; dy?: number }
  | { type: 'path'; d: string }
  /** A straight bar held against two joints, shifted sideways by `offset` and extended past both ends. */
  | { type: 'stick'; from: JointName; to: JointName; offset: number; extend: number; width?: number };

export type JointName =
  | 'hip'
  | 'spine'
  | 'shoulder'
  | 'head'
  | 'kneeN'
  | 'ankleN'
  | 'toeN'
  | 'kneeF'
  | 'ankleF'
  | 'toeF'
  | 'elbowN'
  | 'handN'
  | 'elbowF'
  | 'handF';

export interface Keyframe {
  /** Time in seconds within the cycle. */
  t: number;
  pose: Partial<Pose>;
  label?: string;
}

export interface ViewDef {
  /** Cycle length in seconds. */
  cycle: number;
  base: Pose;
  keyframes: Keyframe[];
  props?: PropShape[];
  /** Draw the far limbs in front (e.g. front view where both are visible). */
  farInFront?: boolean;
  /** Draw far limbs with the same colour (front/top views). */
  noFade?: boolean;
  /** Small caption, e.g. "top view". */
  caption?: string;
}

export interface AnimationDef {
  name: string;
  views: Record<string, ViewDef>;
  /** Working muscles, tinted red on the figure. */
  muscles?: BodyPart[];
  /**
   * Optional licensed media (GIF/MP4 placed in public/media/) shown instead of
   * the drawn figure. Leave unset to use the built-in animation.
   */
  media?: string;
}

export const LIMB = {
  torso: 40,
  neck: 7,
  headR: 9,
  thigh: 30,
  shin: 30,
  foot: 11,
  upperArm: 24,
  forearm: 22,
};

export const STANDING: Pose = {
  hipX: 120,
  hipY: 108,
  torso: 180,
  head: 180,
  thighN: 0,
  shinN: 0,
  footN: 90,
  thighF: 0,
  shinF: 0,
  footF: 90,
  armN: 0,
  foreN: 0,
  armF: 0,
  foreF: 0,
};

function rad(deg: number) {
  return (deg * Math.PI) / 180;
}

function end(x: number, y: number, angle: number, len: number): [number, number] {
  return [x + Math.sin(rad(angle)) * len, y + Math.cos(rad(angle)) * len];
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/** Linear interpolation of angles. Keyframes are authored so no wrap is needed. */
export function poseAt(view: ViewDef, t: number): { pose: Pose; label?: string } {
  const frames = [...view.keyframes].sort((a, b) => a.t - b.t);
  if (frames.length === 0) return { pose: view.base };
  const full: { t: number; pose: Pose; label?: string }[] = frames.map((f) => ({
    t: f.t,
    pose: { ...view.base, ...f.pose },
    label: f.label,
  }));
  // Wrap around to the first frame at the end of the cycle.
  if (full[full.length - 1].t < view.cycle) {
    full.push({ t: view.cycle, pose: full[0].pose, label: full[0].label });
  }
  const time = ((t % view.cycle) + view.cycle) % view.cycle;
  let a = full[0];
  let b = full[full.length - 1];
  for (let i = 0; i < full.length - 1; i += 1) {
    if (time >= full[i].t && time <= full[i + 1].t) {
      a = full[i];
      b = full[i + 1];
      break;
    }
  }
  const span = b.t - a.t;
  const k = span <= 0 ? 0 : easeInOut((time - a.t) / span);
  const pose = {} as Pose;
  for (const key of Object.keys(a.pose) as (keyof Pose)[]) {
    const av = a.pose[key] ?? 0;
    const bv = b.pose[key] ?? av;
    (pose as unknown as Record<string, number>)[key] = av + (bv - av) * k;
  }
  return { pose, label: a.label };
}

/** Body parts that can be highlighted as "working muscles". */
export type BodyPart =
  | 'torsoLower'
  | 'torsoUpper'
  | 'thigh'
  | 'shin'
  | 'upperArm'
  | 'forearm'
  | 'glutes'
  | 'shoulder';

export interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  far?: boolean;
  part: BodyPart;
}

export interface RenderedFrame {
  segments: Segment[];
  head: { x: number; y: number; r: number; /** direction the top of the head points, degrees */ angle: number };
  joints: Record<JointName, [number, number]>;
  props: PropShape[];
  label?: string;
  muscles: BodyPart[];
}

export function computeJoints(p: Pose): Record<JointName, [number, number]> {
  const s = p.scale ?? 1;
  const hip: [number, number] = [p.hipX, p.hipY];
  const spine = end(hip[0], hip[1], p.torso, (LIMB.torso / 2) * s);
  const shoulder = end(spine[0], spine[1], p.torso + (p.spine ?? 0), (LIMB.torso / 2) * s);
  const neckEnd = end(shoulder[0], shoulder[1], p.head, (LIMB.neck + LIMB.headR) * s);
  const kneeN = end(hip[0], hip[1], p.thighN, LIMB.thigh * s);
  const ankleN = end(kneeN[0], kneeN[1], p.shinN, LIMB.shin * s);
  const toeN = end(ankleN[0], ankleN[1], p.footN, LIMB.foot * s);
  const kneeF = end(hip[0], hip[1], p.thighF, LIMB.thigh * s);
  const ankleF = end(kneeF[0], kneeF[1], p.shinF, LIMB.shin * s);
  const toeF = end(ankleF[0], ankleF[1], p.footF, LIMB.foot * s);
  const elbowN = end(shoulder[0], shoulder[1], p.armN, LIMB.upperArm * s);
  const handN = end(elbowN[0], elbowN[1], p.foreN, LIMB.forearm * s);
  const elbowF = end(shoulder[0], shoulder[1], p.armF, LIMB.upperArm * s);
  const handF = end(elbowF[0], elbowF[1], p.foreF, LIMB.forearm * s);
  return { hip, spine, shoulder, head: neckEnd, kneeN, ankleN, toeN, kneeF, ankleF, toeF, elbowN, handN, elbowF, handF };
}

export function renderFrame(view: ViewDef, t: number, muscles: BodyPart[] = []): RenderedFrame {
  const { pose, label } = poseAt(view, t);
  const j = computeJoints(pose);
  const seg = (a: [number, number], b: [number, number], part: BodyPart, far?: boolean): Segment => ({
    x1: a[0],
    y1: a[1],
    x2: b[0],
    y2: b[1],
    far,
    part,
  });
  const farFlag = view.noFade ? false : true;
  const far: Segment[] = [
    seg(j.hip, j.kneeF, 'thigh', farFlag),
    seg(j.kneeF, j.ankleF, 'shin', farFlag),
    seg(j.ankleF, j.toeF, 'shin', farFlag),
    seg(j.shoulder, j.elbowF, 'upperArm', farFlag),
    seg(j.elbowF, j.handF, 'forearm', farFlag),
  ];
  const near: Segment[] = [
    seg(j.hip, j.spine, 'torsoLower'),
    seg(j.spine, j.shoulder, 'torsoUpper'),
    seg(j.hip, j.kneeN, 'thigh'),
    seg(j.kneeN, j.ankleN, 'shin'),
    seg(j.ankleN, j.toeN, 'shin'),
    seg(j.shoulder, j.elbowN, 'upperArm'),
    seg(j.elbowN, j.handN, 'forearm'),
  ];
  const segments = view.farInFront ? [...near, ...far] : [...far, ...near];
  const props = (view.props ?? []).map((p): PropShape => {
    if (p.type === 'stick') {
      const a = j[p.from];
      const b = j[p.to];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const nx = -uy * p.offset;
      const ny = ux * p.offset;
      return {
        type: 'line',
        x1: a[0] + nx - ux * p.extend,
        y1: a[1] + ny - uy * p.extend,
        x2: b[0] + nx + ux * p.extend,
        y2: b[1] + ny + uy * p.extend,
        width: p.width ?? 4,
      };
    }
    if (p.type === 'line') {
      const a = p.from ? j[p.from] : [0, 0];
      const b = p.to ? j[p.to] : [0, 0];
      return { ...p, x1: p.x1 + a[0], y1: p.y1 + a[1], x2: p.x2 + b[0], y2: p.y2 + b[1] };
    }
    if (p.type !== 'path' && p.follow) {
      const [fx, fy] = j[p.follow];
      const dx = (p.dx ?? 0) + fx;
      const dy = (p.dy ?? 0) + fy;
      if (p.type === 'rect') return { ...p, x: p.x + dx, y: p.y + dy };
      return { ...p, cx: p.cx + dx, cy: p.cy + dy };
    }
    return p;
  });
  return {
    segments,
    head: { x: j.head[0], y: j.head[1], r: LIMB.headR * (pose.scale ?? 1), angle: pose.head },
    joints: j,
    props,
    label: label ?? view.caption,
    muscles,
  };
}
