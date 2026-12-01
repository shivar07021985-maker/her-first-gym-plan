import { useEffect, useMemo, useRef, useState } from 'react';
import { animations } from '../data/animations';
import { annotations } from '../data/annotations';
import { media, type MediaView } from '../data/media';
import { renderFrame } from '../animation/engine';
import type { RenderedFrame } from '../animation/engine';
import FigureSvg from './FigureSvg';

interface Props {
  animationId: string;
  /** Hide the controls, e.g. for a list thumbnail. */
  compact?: boolean;
  /** Animate at all (thumbnails can show a still). */
  animate?: boolean;
  /** Which exercise this is for (defaults to the animation id). Used to pick rendered clips. */
  exerciseId?: string;
}

type Speed = 'normal' | 'slow' | 'paused';

const BASE = import.meta.env.BASE_URL;

/**
 * Shows the rendered 3D clip for an exercise when one exists (public/media),
 * otherwise the data-driven SVG stick figure. Tap cycles normal / slow /
 * paused; side/front buttons switch the view where more than one exists.
 */
export default function FormAnimation({ animationId, compact, animate = true, exerciseId }: Props) {
  const id = exerciseId ?? animationId;
  const clips = media[id];
  if (clips && Object.keys(clips).length > 0) {
    return <VideoAnimation clips={clips} markers={annotations[id]} compact={compact} animate={animate} />;
  }
  return <SvgAnimation animationId={animationId} compact={compact} animate={animate} />;
}

function VideoAnimation({
  clips,
  markers,
  compact,
  animate,
}: {
  clips: NonNullable<(typeof media)[string]>;
  markers?: (typeof annotations)[string];
  compact?: boolean;
  animate: boolean;
}) {
  const views = (['side', 'front', 'top'] as MediaView[]).filter((v) => clips[v]);
  const [view, setView] = useState<MediaView>(views[0]);
  const [speed, setSpeed] = useState<Speed>('normal');
  const ref = useRef<HTMLVideoElement>(null);
  const clip = clips[view] ?? clips[views[0]]!;

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.playbackRate = speed === 'slow' ? 0.4 : 1;
    if (speed === 'paused' || !animate) v.pause();
    else void v.play().catch(() => undefined);
  }, [speed, animate, view]);

  const cycleSpeed = () => setSpeed((s) => (s === 'normal' ? 'slow' : s === 'slow' ? 'paused' : 'normal'));

  // Thumbnails: a still poster is far cheaper than many autoplaying videos on a phone.
  if (compact && clip.poster) {
    return (
      <div className="anim-box">
        <img className="anim-video" src={BASE + clip.poster} alt="" loading="lazy" />
      </div>
    );
  }

  return (
    <div className="anim-box">
      <video
        key={clip.mp4}
        ref={ref}
        className="anim-video"
        src={BASE + clip.mp4}
        poster={clip.poster ? BASE + clip.poster : undefined}
        muted
        loop
        playsInline
        autoPlay={animate}
        preload={compact ? 'metadata' : 'auto'}
        aria-label="Exercise demonstration"
        onClick={compact ? undefined : cycleSpeed}
      />
      {!compact && markers?.[view] && (
        <div className="anim-markers" aria-hidden="true">
          {markers[view]!.map((m) => (
            <span key={m.cue} className="anim-marker" style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%` }}>
              {m.cue}
            </span>
          ))}
        </div>
      )}
      {!compact && (
        <div className="anim-controls">
          <button type="button" onClick={cycleSpeed} aria-label="Animation speed">
            {speed === 'normal' ? '▶ 1×' : speed === 'slow' ? '▶ slow' : '❚❚'}
          </button>
          {views.length > 1 &&
            views.map((v) => (
              <button key={v} type="button" className={v === view ? 'active' : ''} onClick={() => setView(v)}>
                {v}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}

function SvgAnimation({ animationId, compact, animate }: { animationId: string; compact?: boolean; animate: boolean }) {
  const def = animations[animationId];
  const views = def ? Object.keys(def.views) : [];
  const [view, setView] = useState(views[0] ?? 'side');
  const [speed, setSpeed] = useState<Speed>('normal');
  const [frame, setFrame] = useState<RenderedFrame | null>(null);
  const tRef = useRef(0);

  const viewDef = useMemo(() => (def ? def.views[view] ?? def.views[views[0]] : undefined), [def, view, views]);

  useEffect(() => {
    if (!viewDef) return;
    let raf = 0;
    let last = performance.now();
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const muscles = def?.muscles ?? [];
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const factor = speed === 'paused' || !animate || reduce ? 0 : speed === 'slow' ? 0.4 : 1;
      tRef.current = (tRef.current + dt * factor) % viewDef.cycle;
      setFrame(renderFrame(viewDef, tRef.current, muscles));
      if (animate && !reduce && speed !== 'paused') raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [viewDef, speed, animate, def]);

  if (!def || !viewDef) {
    return (
      <div className="anim-box" style={{ padding: 24 }}>
        <p className="muted center">No animation yet.</p>
      </div>
    );
  }

  const cycleSpeed = () => setSpeed((s) => (s === 'normal' ? 'slow' : s === 'slow' ? 'paused' : 'normal'));

  return (
    <div className="anim-box">
      <svg viewBox="0 0 240 200" role="img" aria-label={`${def.name} form animation`} onClick={compact ? undefined : cycleSpeed}>
        {frame && <FigureSvg frame={frame} showLabel={!compact} />}
      </svg>
      {!compact && (
        <div className="anim-controls">
          <button type="button" onClick={cycleSpeed} aria-label="Animation speed">
            {speed === 'normal' ? '▶ 1×' : speed === 'slow' ? '▶ slow' : '❚❚'}
          </button>
          {views.length > 1 &&
            views.map((v) => (
              <button key={v} type="button" className={v === view ? 'active' : ''} onClick={() => setView(v)}>
                {v}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
