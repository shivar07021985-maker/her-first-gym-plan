// Developer contact sheet: every animation's keyframes as still frames.
// Reachable at #/sheet. Not linked from the UI.
import { renderFrame } from '../animation/engine';
import FigureSvg from '../components/FigureSvg';
import { animations } from '../data/animations';

export default function SheetScreen({ only }: { only?: string }) {
  const ids = only ? only.split(',') : undefined;
  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
      {Object.entries(animations)
        .filter(([id]) => !ids || ids.includes(id))
        .map(([id, def]) =>
        Object.entries(def.views).map(([vname, v]) => (
          <div key={`${id}-${vname}`}>
            <strong>
              {id} · {vname}
            </strong>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {v.keyframes.map((k) => (
                <svg key={k.t} viewBox="0 0 240 200" width="200" height="167" style={{ background: 'var(--surface)', borderRadius: 8 }}>
                  <FigureSvg frame={renderFrame(v, k.t + 0.0001)} />
                </svg>
              ))}
            </div>
          </div>
        )),
      )}
    </div>
  );
}
