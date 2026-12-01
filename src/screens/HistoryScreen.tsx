import { useState } from 'react';
import { getExercise } from '../data/program';
import { sameLocalDay, startOfDay, toLocalISODate } from '../lib/schedule';
import { formatDuration } from '../lib/timer';
import type { CompletedSession } from '../lib/types';
import { useAppData } from '../state/store';

const DOW = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export default function HistoryScreen() {
  const data = useAppData();
  const today = new Date();
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState<string>(toLocalISODate(today));

  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7; // Monday first
  const cells: (Date | null)[] = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];

  const sessionsOn = (d: Date) => data.sessions.filter((s) => sameLocalDay(s.finishedAt, d.getTime()));
  const selectedSessions = data.sessions
    .filter((s) => toLocalISODate(startOfDay(s.finishedAt)) === selected)
    .sort((a, b) => b.finishedAt - a.finishedAt);

  const total = data.sessions.length;
  const gymTotal = data.sessions.filter((s) => s.type === 'gym').length;

  return (
    <div className="screen fade-in">
      <h1>History</h1>
      <div className="stats">
        <div className="stat">
          <div className="v">{total}</div>
          <div className="l">sessions</div>
        </div>
        <div className="stat">
          <div className="v">{gymTotal}</div>
          <div className="l">gym</div>
        </div>
        <div className="stat">
          <div className="v">{total - gymTotal}</div>
          <div className="l">mobility only</div>
        </div>
      </div>
      <div className="card">
        <div className="row">
          <button className="btn icon" aria-label="Previous month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>
            ‹
          </button>
          <h3 className="grow center">{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h3>
          <button className="btn icon" aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
            ›
          </button>
        </div>
        <div className="cal">
          {DOW.map((d) => (
            <div className="dow" key={d}>
              {d}
            </div>
          ))}
          {cells.map((d, i) =>
            d ? (
              <button
                key={i}
                className={`day${sameLocalDay(d.getTime(), today.getTime()) ? ' today' : ''}`}
                onClick={() => setSelected(toLocalISODate(d))}
                aria-label={d.toDateString()}
                style={toLocalISODate(d) === selected ? { background: 'var(--accent-soft)' } : undefined}
              >
                {d.getDate()}
                <span className="dots">
                  {sessionsOn(d).map((s) => (
                    <span key={s.id} className={`dot${s.type === 'gym' ? ' gym' : ''}`} />
                  ))}
                </span>
              </button>
            ) : (
              <div key={i} className="day empty" />
            ),
          )}
        </div>
        <p className="small muted">
          <span className="dot gym" style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 4, background: 'var(--accent)' }} /> gym ·{' '}
          <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 4, background: 'var(--good)' }} /> mobility
        </p>
      </div>

      {selectedSessions.length === 0 ? (
        <p className="muted center">Nothing logged on {new Date(selected + 'T12:00').toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}.</p>
      ) : (
        selectedSessions.map((s) => <SessionCard key={s.id} s={s} />)
      )}
    </div>
  );
}

function SessionCard({ s }: { s: CompletedSession }) {
  const done = s.log.filter((l) => l.status === 'done');
  const byExercise = new Map<string, typeof done>();
  done.forEach((l) => byExercise.set(l.exerciseId, [...(byExercise.get(l.exerciseId) ?? []), l]));
  return (
    <div className="card" data-testid="history-session">
      <div className="row">
        <h3 className="grow">{s.type === 'gym' ? `Gym: Workout ${s.workoutId}` : 'Mobility'}</h3>
        <span className="muted small">{new Date(s.finishedAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
      <p className="small muted">
        Week {s.week} · {formatDuration(s.durationSec)} · {done.length} sets
        {s.rating ? ` · effort ${s.rating}/5` : ''}
      </p>
      {s.note && <p className="small">“{s.note}”</p>}
      {s.hurts.length > 0 && <p className="small" style={{ color: 'var(--danger)' }}>Hurt: {s.hurts.map((id) => getExercise(id).name).join(', ')}</p>}
      <div className="small">
        {[...byExercise.entries()]
          .filter(([, sets]) => sets.some((l) => l.weight !== undefined || l.reps !== undefined))
          .map(([id, sets]) => (
            <div className="row" key={id} style={{ justifyContent: 'space-between' }}>
              <span>{getExercise(id).name}</span>
              <span className="muted">
                {sets[0].weight !== undefined ? `${sets[0].weight} kg · ` : ''}
                {sets.map((l) => l.reps ?? '').filter((r) => r !== '').join('/')} reps
              </span>
            </div>
          ))}
      </div>
    </div>
  );
}
