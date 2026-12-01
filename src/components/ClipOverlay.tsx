import { useEffect, useState, type RefObject } from 'react';
import type { Overlay, Tone } from '../data/annotations';

/**
 * Draws timed form cues on top of a playing clip. Reads the video's current
 * time every animation frame, so the cues follow pause and slow motion.
 */
export default function ClipOverlay({
  videoRef,
  overlays,
  w,
  h,
}: {
  videoRef: RefObject<HTMLVideoElement | null>;
  overlays: Overlay[];
  w: number;
  h: number;
}) {
  const [time, setTime] = useState(0);

  useEffect(() => {
    let raf = 0;
    let last = -1;
    const tick = () => {
      const v = videoRef.current;
      if (v) {
        const t = Math.round(v.currentTime * 10) / 10;
        if (t !== last) {
          last = t;
          setTime(t);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [videoRef]);

  const W = 1000;
  const H = Math.round((1000 * h) / w);
  const X = (f: number) => f * W;
  const Y = (f: number) => f * H;
  const R = (f: number) => f * W;

  const visible = (o: Overlay) => time >= o.t[0] && time < o.t[1];

  return (
    <div className="clip-overlay" aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          {(['accent', 'good', 'warn'] as Tone[]).map((tone) => (
            <marker key={tone} id={`arrowhead-${tone}`} markerWidth="34" markerHeight="34" refX="26" refY="17" orient="auto" markerUnits="userSpaceOnUse">
              <path d="M0,2 L32,17 L0,32 z" fill={`var(--ov-${tone})`} />
            </marker>
          ))}
        </defs>
        {overlays.map((o, i) => {
          const on = visible(o);
          const tone = o.tone ?? 'accent';
          const cls = `ov ${on ? 'on' : ''}`;
          const stroke = `var(--ov-${tone})`;
          if (o.kind === 'caption') return null;
          if (o.kind === 'ring') {
            return <circle key={i} className={cls} cx={X(o.at[0])} cy={Y(o.at[1])} r={R(o.r)} fill="none" stroke={stroke} strokeWidth={9} />;
          }
          if (o.kind === 'line') {
            return (
              <line key={i} className={cls} x1={X(o.from[0])} y1={Y(o.from[1])} x2={X(o.to[0])} y2={Y(o.to[1])} stroke={stroke} strokeWidth={8} strokeLinecap="round" strokeDasharray={o.dashed ? '18 14' : undefined} />
            );
          }
          if (o.kind === 'arrow') {
            return (
              <line
                key={i}
                className={cls}
                x1={X(o.from[0])}
                y1={Y(o.from[1])}
                x2={X(o.to[0])}
                y2={Y(o.to[1])}
                stroke={stroke}
                strokeWidth={10}
                strokeLinecap="round"
                markerEnd={`url(#arrowhead-${tone})`}
              />
            );
          }
          if (o.kind === 'angle') {
            const a0 = (o.from * Math.PI) / 180;
            const a1 = (o.to * Math.PI) / 180;
            const cx = X(o.at[0]);
            const cy = Y(o.at[1]);
            const r = R(o.r);
            const p0 = [cx + Math.cos(a0) * r, cy + Math.sin(a0) * r];
            const p1 = [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r];
            const large = Math.abs(o.to - o.from) > 180 ? 1 : 0;
            const mid = ((o.from + o.to) / 2) * (Math.PI / 180);
            return (
              <g key={i} className={cls}>
                <path d={`M${p0[0]},${p0[1]} A${r},${r} 0 ${large} 1 ${p1[0]},${p1[1]}`} fill="none" stroke={stroke} strokeWidth={8} strokeLinecap="round" />
                {o.text && (
                  <text x={cx + Math.cos(mid) * (r + 40)} y={cy + Math.sin(mid) * (r + 40)} textAnchor="middle" dominantBaseline="middle" fontSize="34" fontWeight="800" fill={stroke} stroke="#fff" strokeWidth={6} paintOrder="stroke">
                    {o.text}
                  </text>
                )}
              </g>
            );
          }
          // callout: leader line in SVG, label as HTML below
          return (
            <g key={i} className={cls}>
              <line x1={X(o.label[0])} y1={Y(o.label[1])} x2={X(o.anchor[0])} y2={Y(o.anchor[1])} stroke={stroke} strokeWidth={6} strokeLinecap="round" />
              <circle cx={X(o.anchor[0])} cy={Y(o.anchor[1])} r={12} fill={stroke} stroke="#fff" strokeWidth={4} />
            </g>
          );
        })}
      </svg>
      {overlays.map((o, i) =>
        o.kind === 'caption' ? (
          <div key={i} className={`ov-caption tone-${o.tone ?? 'accent'} ${visible(o) ? 'on' : ''}`}>
            {o.text}
          </div>
        ) : o.kind === 'callout' ? (
          <div
            key={i}
            className={`ov-label tone-${o.tone ?? 'accent'} ${visible(o) ? 'on' : ''}`}
            style={{ left: `${o.label[0] * 100}%`, top: `${o.label[1] * 100}%` }}
          >
            {o.text}
          </div>
        ) : null,
      )}
    </div>
  );
}
