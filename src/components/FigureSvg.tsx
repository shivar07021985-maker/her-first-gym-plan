import type { BodyPart, RenderedFrame, Segment } from '../animation/engine';

/**
 * Draws one rendered frame as a shaded mannequin: thick rounded limbs with a
 * dark edge and a light highlight so they read as volumes, joints smoothed
 * with circles, and the working muscles tinted red.
 */

const WIDTH: Record<BodyPart, number> = {
  torsoLower: 22,
  torsoUpper: 20,
  thigh: 16,
  shin: 12,
  upperArm: 11,
  forearm: 9,
  glutes: 0,
  shoulder: 0,
};

function isMuscle(part: BodyPart, muscles: BodyPart[]) {
  return muscles.includes(part);
}

function Limb({ s, muscles, far }: { s: Segment; muscles: BodyPart[]; far?: boolean }) {
  const w = WIDTH[s.part] * (far ? 0.85 : 1);
  const hot = isMuscle(s.part, muscles);
  const base = hot ? 'var(--muscle)' : far ? 'var(--figure-far)' : 'var(--figure)';
  const light = hot ? 'var(--muscle-light)' : far ? 'var(--figure-far)' : 'var(--figure-light)';
  const dx = -1.2;
  const dy = -1.6;
  return (
    <g>
      <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke="var(--figure-edge)" strokeWidth={w + 2.5} strokeLinecap="round" opacity={far ? 0.6 : 1} />
      <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={base} strokeWidth={w} strokeLinecap="round" />
      {!far && (
        <line
          x1={s.x1 + dx}
          y1={s.y1 + dy}
          x2={s.x2 + dx}
          y2={s.y2 + dy}
          stroke={light}
          strokeWidth={Math.max(2, w * 0.35)}
          strokeLinecap="round"
          opacity={0.55}
        />
      )}
    </g>
  );
}

export default function FigureSvg({ frame, showLabel = true }: { frame: RenderedFrame; showLabel?: boolean }) {
  const j = frame.joints;
  const muscles = frame.muscles;
  const nearSegs = frame.segments.filter((s) => !s.far);
  const farSegs = frame.segments.filter((s) => s.far);
  // Hair bun: sits opposite to the facing direction, toward the back of the head.
  const a = ((frame.head.angle - 60) * Math.PI) / 180;
  const bun = { x: frame.head.x + Math.sin(a) * frame.head.r * 0.95, y: frame.head.y + Math.cos(a) * frame.head.r * 0.95 };
  const glutesHot = isMuscle('glutes', muscles);
  const shoulderHot = isMuscle('shoulder', muscles);

  return (
    <>
      {frame.props.map((p, i) => {
        if (p.type === 'line')
          return <line key={i} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} stroke="var(--prop)" strokeWidth={p.width ?? 4} strokeLinecap="round" />;
        if (p.type === 'rect')
          return (
            <rect
              key={i}
              x={p.x}
              y={p.y}
              width={p.w}
              height={p.h}
              rx={p.rx ?? 3}
              fill={p.fill ? 'var(--prop)' : 'none'}
              stroke="var(--prop)"
              strokeWidth={3}
              opacity={p.fill ? 0.35 : 1}
            />
          );
        if (p.type === 'circle') return <circle key={i} cx={p.cx} cy={p.cy} r={p.r} fill="none" stroke="var(--prop)" strokeWidth={3} />;
        if (p.type === 'path') return <path key={i} d={p.d} fill="none" stroke="var(--prop)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />;
        return null;
      })}

      {farSegs.map((s, i) => (
        <Limb key={`f${i}`} s={s} muscles={muscles} far />
      ))}

      {nearSegs.map((s, i) => (
        <Limb key={`n${i}`} s={s} muscles={muscles} />
      ))}

      {/* Hip / glutes */}
      <circle cx={j.hip[0]} cy={j.hip[1]} r={13} fill="var(--figure-edge)" />
      <circle cx={j.hip[0]} cy={j.hip[1]} r={11.5} fill={glutesHot ? 'var(--muscle)' : 'var(--figure)'} />
      <circle cx={j.hip[0] - 2} cy={j.hip[1] - 2.5} r={5} fill={glutesHot ? 'var(--muscle-light)' : 'var(--figure-light)'} opacity={0.5} />

      {/* Shoulder */}
      <circle cx={j.shoulder[0]} cy={j.shoulder[1]} r={11} fill="var(--figure-edge)" />
      <circle cx={j.shoulder[0]} cy={j.shoulder[1]} r={9.5} fill={shoulderHot ? 'var(--muscle)' : 'var(--figure)'} />
      <circle cx={j.shoulder[0] - 2} cy={j.shoulder[1] - 2.5} r={4} fill={shoulderHot ? 'var(--muscle-light)' : 'var(--figure-light)'} opacity={0.5} />

      {/* Knees and elbows smooth the joints */}
      {(['kneeN', 'elbowN'] as const).map((k) => (
        <circle key={k} cx={j[k][0]} cy={j[k][1]} r={k === 'kneeN' ? 6.5 : 4.5} fill={isMuscle(k === 'kneeN' ? 'thigh' : 'upperArm', muscles) ? 'var(--muscle)' : 'var(--figure)'} />
      ))}

      {/* Head with a hair bun */}
      <circle cx={bun.x} cy={bun.y} r={frame.head.r * 0.5} fill="var(--figure-edge)" />
      <circle cx={frame.head.x} cy={frame.head.y} r={frame.head.r + 1.2} fill="var(--figure-edge)" />
      <circle cx={frame.head.x} cy={frame.head.y} r={frame.head.r} fill="var(--figure)" />
      <circle cx={frame.head.x - 2.5} cy={frame.head.y - 3} r={frame.head.r * 0.45} fill="var(--figure-light)" opacity={0.5} />

      {showLabel && frame.label && (
        <text x="120" y="193" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--muted)">
          {frame.label}
        </text>
      )}
    </>
  );
}
