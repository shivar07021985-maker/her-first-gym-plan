import FormAnimation from '../components/FormAnimation';
import { INTENSITY_NOTE, getExercise, libraryOrder, program } from '../data/program';
import { readyToProgress, weightHistory } from '../lib/progression';
import { navigate, useAppData } from '../state/store';

export default function LibraryScreen({ exerciseId }: { exerciseId?: string }) {
  if (exerciseId) return <ExerciseDetail id={exerciseId} />;
  const list = libraryOrder();
  const locked = program.phases.filter((p) => p.locked);
  return (
    <div className="screen fade-in">
      <h1>Exercises</h1>
      <p className="muted">Tap one to see the movement, the cues and your history.</p>
      <div className="list">
        {list.map((ex) => (
          <button key={ex.id} className="list-item" onClick={() => navigate(`/library/${ex.id}`)} data-testid={`lib-${ex.id}`}>
            <div className="thumb">
              <FormAnimation animationId={ex.animation} compact />
            </div>
            <div className="grow">
              <strong>{ex.name}</strong>
              <div className="muted small">{ex.equipment}</div>
            </div>
            <span className="chev">›</span>
          </button>
        ))}
      </div>
      {locked.map((p) => (
        <div className="card soft" key={p.id}>
          <h3>🔒 {p.name}</h3>
          <p className="small muted">{p.lockNote}</p>
          <p className="small">{p.plannedExercises?.join(' · ')}</p>
        </div>
      ))}
    </div>
  );
}

function ExerciseDetail({ id }: { id: string }) {
  const data = useAppData();
  const ex = getExercise(id);
  const history = weightHistory(id, data.sessions);
  const notes = data.equipmentNotes[id];
  const ready = ex.usesWeight && readyToProgress(id, data.sessions);
  const timesDone = data.sessions.filter((s) => s.log.some((l) => l.exerciseId === id && l.status === 'done')).length;
  return (
    <div className="screen fade-in">
      <button className="btn ghost" style={{ alignSelf: 'flex-start', paddingLeft: 0 }} onClick={() => navigate('/library')}>
        ‹ All exercises
      </button>
      <div>
        <h1>{ex.name}</h1>
        <p className="muted small">{ex.equipment}</p>
      </div>
      <FormAnimation animationId={ex.animation} />
      {ready && <div className="note good">Ready to go up one weight step next time.</div>}
      <div className="card">
        <h3>How to do it</h3>
        <div className="cues">
          {ex.cues.map((c, i) => (
            <div className="cue" key={i}>
              <span className="n">{i + 1}</span>
              <span>{c}</span>
            </div>
          ))}
        </div>
        <div className="note warn">
          <strong>Avoid:</strong> {ex.mistake}
        </div>
        <div className="note">
          <strong>Stop if…</strong> {ex.stopIf.replace(/^Stop if\s*/i, '')}
        </div>
        {ex.intensityNote && <div className="note">{INTENSITY_NOTE}</div>}
        {ex.setupHint && <p className="muted small">{ex.setupHint}</p>}
      </div>
      <div className="card">
        <h3>Your history</h3>
        <p className="small muted">Done in {timesDone} session{timesDone === 1 ? '' : 's'}.</p>
        {notes && (
          <p className="small">
            <strong>My setup:</strong> {notes}
          </p>
        )}
        {ex.usesWeight && history.length > 0 ? <WeightChart points={history} /> : ex.usesWeight ? <p className="small muted">No weights logged yet.</p> : null}
      </div>
    </div>
  );
}

function WeightChart({ points }: { points: { at: number; weight: number }[] }) {
  const w = 300;
  const h = 120;
  const pad = 28;
  const ws = points.map((p) => p.weight);
  const min = Math.min(...ws);
  const max = Math.max(...ws);
  const span = max - min || 1;
  const x = (i: number) => (points.length === 1 ? w / 2 : pad + (i * (w - pad * 2)) / (points.length - 1));
  const y = (v: number) => h - pad + ((v - min) / span) * -(h - pad * 2);
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.weight).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" role="img" aria-label="Weight over time" data-testid="weight-chart">
      <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="var(--line)" strokeWidth="2" />
      <path d={path} fill="none" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(p.weight)} r="6" fill="var(--accent)" />
          <text x={x(i)} y={y(p.weight) - 12} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text)">
            {p.weight}
          </text>
        </g>
      ))}
      <text x={pad} y={h - 6} fontSize="11" fill="var(--muted)">
        {new Date(points[0].at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
      </text>
      <text x={w - pad} y={h - 6} fontSize="11" fill="var(--muted)" textAnchor="end">
        {new Date(points[points.length - 1].at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
      </text>
    </svg>
  );
}
