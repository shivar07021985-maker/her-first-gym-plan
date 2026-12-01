import { useEffect, useRef, useState } from 'react';
import CountdownRing from '../components/CountdownRing';
import FormAnimation from '../components/FormAnimation';
import Stepper from '../components/Stepper';
import { INTENSITY_NOTE, MOBILITY_NOTE, PAIN_MESSAGE, getExercise } from '../data/program';
import { countdownBeep, finishBeep, speak } from '../lib/audio';
import { readyToProgress, targetRepCount } from '../lib/progression';
import {
  activeSeconds,
  completeSet,
  currentStep,
  endEarly,
  extendRest,
  finalize,
  holdFinished,
  nextStepPreview,
  pauseSession,
  restFinished,
  resumeSession,
  sessionProgress,
  skipExercise,
  startHold,
  switchFinished,
} from '../lib/sessionEngine';
import { formatClock, formatDuration, isFinished, progress as timerProgress, remainingSeconds } from '../lib/timer';
import type { ActiveSession, Step } from '../lib/types';
import { releaseWakeLock } from '../lib/wakeLock';
import { navigate, updateData, useAppData, useNow } from '../state/store';

type Act = (fn: (s: ActiveSession) => ActiveSession) => void;

function describeTarget(step: Step): string {
  if (step.kind === 'timed') {
    const secs = step.holdSeconds ?? 0;
    const t = secs >= 60 ? `${Math.round(secs / 60)} min` : `${secs} s`;
    return step.perSideHold ? `Hold ${t} each side` : step.exerciseId === 'treadmill' ? `${t} walk` : `Hold ${t}`;
  }
  const r = step.targetReps;
  const text = Array.isArray(r) ? `${r[0]}-${r[1]}` : `${r ?? ''}`;
  return `${text} reps`;
}

export default function SessionScreen() {
  const data = useAppData();
  const session = data.active;
  const timerRunning = !!session?.timer && session.pausedAt === undefined;
  const now = useNow(250, timerRunning);
  const handledRef = useRef<string>('');
  const beepRef = useRef<string>('');
  const spokenRef = useRef<string>('');
  const [showPause, setShowPause] = useState(false);
  const [showHurt, setShowHurt] = useState(false);

  const act: Act = (fn) => updateData((d) => (d.active ? { ...d, active: fn(d.active) } : d));

  // Auto-advance when a timer reaches zero.
  useEffect(() => {
    if (!session?.timer || session.pausedAt !== undefined) return;
    if (!isFinished(session.timer, now)) return;
    const key = `${session.mode}-${session.timer.endsAt}-${session.stepIndex}-${session.holdStage}`;
    if (handledRef.current === key) return;
    handledRef.current = key;
    if (session.mode === 'hold') {
      finishBeep();
      act((s) => holdFinished(s, now));
    } else if (session.mode === 'switch') {
      finishBeep();
      act((s) => switchFinished(s, now));
    } else if (session.mode === 'rest') {
      finishBeep();
      act((s) => restFinished(s));
    }
  }, [now, session]);

  // 3-2-1 beeps.
  useEffect(() => {
    if (!session?.timer || session.pausedAt !== undefined) return;
    const secs = remainingSeconds(session.timer, now);
    if (secs >= 1 && secs <= 3) {
      const key = `${session.timer.endsAt}-${secs}`;
      if (beepRef.current !== key) {
        beepRef.current = key;
        countdownBeep();
      }
    }
  }, [now, session]);

  // Voice cues when the screen changes.
  useEffect(() => {
    if (!session) return;
    const step = currentStep(session);
    const key = `${session.stepIndex}-${session.mode}-${session.holdStage}`;
    if (spokenRef.current === key) return;
    spokenRef.current = key;
    if (session.mode === 'summary') {
      speak('Session complete. Well done.');
      return;
    }
    if (!step) return;
    const ex = getExercise(step.exerciseId);
    if (session.mode === 'exercise') {
      const parts = [ex.name];
      if (step.totalSets > 1) parts.push(`Set ${step.setIndex} of ${step.totalSets}.`);
      if (step.side) parts.push(step.side === 'left' ? 'Left side.' : 'Right side.');
      parts.push(describeTarget(step) + '.');
      if (step.totalSets > 1 && step.setIndex === step.totalSets && (!step.side || step.side === 'left')) parts.push('Last set.');
      speak(parts.join(' '));
    } else if (session.mode === 'hold') {
      speak(session.holdStage === 2 ? `Right side. Hold ${step.holdSeconds} seconds.` : `Hold ${step.holdSeconds} seconds.`);
    } else if (session.mode === 'switch') {
      speak('Switch sides.');
    } else if (session.mode === 'rest') {
      speak(`Rest ${step.restSeconds} seconds.`);
    }
  }, [session]);

  if (!session) {
    return (
      <div className="screen full center">
        <p className="muted">No session in progress.</p>
        <button className="btn primary" onClick={() => navigate('/')}>
          Go home
        </button>
      </div>
    );
  }

  const step = currentStep(session);
  const pct = Math.round(sessionProgress(session) * 100);

  const finish = (rating?: number, note?: string) => {
    const done = finalize(session, { rating, note });
    updateData((d) => ({ ...d, active: undefined, sessions: [...d.sessions, done] }));
    void releaseWakeLock();
    navigate('/history');
  };

  return (
    <div className="player fade-in" data-testid="player" data-mode={session.mode}>
      {session.mode !== 'summary' && (
        <div className="player-top">
          <div className="progress" aria-label={`Session ${pct}% complete`}>
            <div style={{ width: `${pct}%` }} />
          </div>
          <span className="small muted" style={{ minWidth: 48, textAlign: 'right' }}>
            {Math.min(session.stepIndex + 1, session.steps.length)}/{session.steps.length}
          </span>
          <button
            className="btn icon"
            aria-label="Pause"
            onClick={() => {
              act((s) => pauseSession(s));
              setShowPause(true);
            }}
          >
            ❚❚
          </button>
        </div>
      )}

      {session.mode === 'exercise' && step && (
        <ExerciseView
          key={step.id}
          step={step}
          session={session}
          act={act}
          onHurt={() => setShowHurt(true)}
        />
      )}
      {session.mode === 'hold' && step && session.timer && (
        <HoldView step={step} session={session} now={now} act={act} />
      )}
      {session.mode === 'switch' && step && session.timer && (
        <div className="stack center fade-in" data-testid="switch-view">
          <span className="block-label">{step.blockTitle}</span>
          <h1>Switch sides</h1>
          <p className="muted">Right side is next.</p>
          <CountdownRing
            remainingSeconds={remainingSeconds(session.timer, now)}
            progress={timerProgress(session.timer, now)}
            label="get ready"
          />
          <button className="btn primary big block" onClick={() => act((s) => switchFinished(s))}>
            Start right side now
          </button>
        </div>
      )}
      {session.mode === 'rest' && step && session.timer && (
        <RestView session={session} now={now} act={act} />
      )}
      {session.mode === 'summary' && <SummaryView session={session} onFinish={finish} />}

      {showPause && (
        <div className="overlay" role="dialog" aria-label="Paused">
          <div className="sheet">
            <h2>Paused</h2>
            <p className="muted">Take your time. The timers wait for you.</p>
            <button
              className="btn primary big block"
              onClick={() => {
                act((s) => resumeSession(s));
                setShowPause(false);
              }}
            >
              Resume
            </button>
            <button
              className="btn danger block"
              onClick={() => {
                act((s) => endEarly(s));
                setShowPause(false);
              }}
            >
              End session early
            </button>
          </div>
        </div>
      )}
      {showHurt && (
        <div className="overlay" role="dialog" aria-label="This hurts">
          <div className="sheet">
            <h2>Listen to your body</h2>
            <p style={{ fontSize: '1.15rem' }}>{PAIN_MESSAGE}</p>
            <p className="muted">We will skip this exercise today and note it in your history.</p>
            <button
              className="btn primary big block"
              onClick={() => {
                act((s) => skipExercise(s, 'hurt'));
                setShowHurt(false);
              }}
            >
              OK, move on
            </button>
            <button className="btn block" onClick={() => setShowHurt(false)}>
              Go back
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------

function ExerciseView({
  step,
  session,
  act,
  onHurt,
}: {
  step: Step;
  session: ActiveSession;
  act: Act;
  onHurt: () => void;
}) {
  const data = useAppData();
  const ex = getExercise(step.exerciseId);
  const target = targetRepCount(step.targetReps);
  const [reps, setReps] = useState<number>(target ?? 0);
  const [weight, setWeight] = useState<number>(data.lastWeights[ex.id] ?? 0);
  const [notes, setNotes] = useState<string>(data.equipmentNotes[ex.id] ?? '');
  const progressHint = ex.usesWeight && readyToProgress(ex.id, data.sessions);
  const isLastSet = step.totalSets > 1 && step.setIndex === step.totalSets;

  const saveNotes = () => {
    updateData((d) => ({ ...d, equipmentNotes: { ...d.equipmentNotes, [ex.id]: notes.trim() } }));
  };

  const done = () => {
    if (ex.usesWeight) updateData((d) => ({ ...d, lastWeights: { ...d.lastWeights, [ex.id]: weight } }));
    act((s) => completeSet(s, { reps: ex.kind === 'reps' ? reps : undefined, weight: ex.usesWeight ? weight : undefined }));
  };

  return (
    <div className="stack fade-in" data-testid="exercise-view">
      <div>
        <span className="block-label">{step.blockTitle}</span>
        <h1 data-testid="exercise-name">{ex.name}</h1>
        <p className="muted small">{ex.equipment}</p>
      </div>
      <div className="row wrap">
        {step.totalSets > 1 && (
          <span className="set-line" data-testid="set-line">
            Set {step.setIndex} of {step.totalSets}
          </span>
        )}
        <span className="target" data-testid="target">
          {describeTarget(step)}
        </span>
        {step.side && <span className="side-badge">{step.side === 'left' ? 'Left side' : 'Right side'}</span>}
        {isLastSet && (!step.side || step.side === 'left') && <span className="side-badge">Last set</span>}
      </div>

      <FormAnimation animationId={ex.animation} />

      {step.block === 'mobility' && <div className="note good">{MOBILITY_NOTE}</div>}
      {progressHint && <div className="note good">Ready to go up one weight step next time.</div>}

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
      {ex.setupHint && session.type === 'gym' && <p className="muted small">{ex.setupHint}</p>}

      {(ex.usesWeight || step.block === 'warmup') && (
        <div className="field">
          <label htmlFor={`notes-${ex.id}`}>My machine setup (saved for next time)</label>
          <input
            id={`notes-${ex.id}`}
            type="text"
            placeholder="e.g. Seat 4, pad 2"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={saveNotes}
            data-testid="setup-notes"
          />
        </div>
      )}

      {ex.kind === 'reps' && (
        <div className="row">
          {ex.usesWeight && (
            <div className="grow">
              <Stepper label="Weight" value={weight} onChange={setWeight} step={2.5} max={500} unit="kg" testId="weight" />
            </div>
          )}
          <div className="grow">
            <Stepper label="Reps done" value={reps} onChange={setReps} max={100} testId="reps" />
          </div>
        </div>
      )}

      {ex.kind === 'reps' ? (
        <button className="btn good big block" onClick={done} data-testid="set-done">
          Set done ✓
        </button>
      ) : (
        <button className="btn primary big block" onClick={() => act((s) => startHold(s))} data-testid="start-hold">
          {step.exerciseId === 'treadmill' ? 'Start walk' : 'Start hold'}
        </button>
      )}
      <div className="actions">
        <button className="btn" onClick={() => act((s) => skipExercise(s, 'skipped'))} data-testid="skip">
          Skip
        </button>
        <button className="btn danger" onClick={onHurt} data-testid="hurts">
          This hurts
        </button>
      </div>
    </div>
  );
}

function HoldView({ step, session, now, act }: { step: Step; session: ActiveSession; now: number; act: Act }) {
  const ex = getExercise(step.exerciseId);
  const timer = session.timer!;
  const secs = remainingSeconds(timer, now);
  return (
    <div className="stack center fade-in" data-testid="hold-view">
      <span className="block-label">{step.blockTitle}</span>
      <h1>{ex.name}</h1>
      {step.perSideHold && (
        <div>
          <span className="side-badge">{session.holdStage === 1 ? 'Left side' : 'Right side'}</span>
        </div>
      )}
      <CountdownRing remainingSeconds={secs} progress={timerProgress(timer, now)} label={step.exerciseId === 'treadmill' ? 'keep walking' : 'hold'} />
      <div className="cues" style={{ textAlign: 'left' }}>
        {ex.cues.map((c, i) => (
          <div className="cue" key={i}>
            <span className="n">{i + 1}</span>
            <span>{c}</span>
          </div>
        ))}
      </div>
      <button className="btn block" onClick={() => act((s) => holdFinished(s))} data-testid="hold-done">
        {step.perSideHold && session.holdStage === 1 ? 'Switch sides now' : 'Done early'}
      </button>
    </div>
  );
}

function RestView({ session, now, act }: { session: ActiveSession; now: number; act: Act }) {
  const timer = session.timer!;
  const next = nextStepPreview(session);
  const nextEx = next ? getExercise(next.exerciseId) : undefined;
  return (
    <div className="stack center fade-in" data-testid="rest-view">
      <h1>Rest</h1>
      <CountdownRing remainingSeconds={remainingSeconds(timer, now)} progress={timerProgress(timer, now)} label="breathe" good />
      <div className="actions">
        <button className="btn" onClick={() => act((s) => extendRest(s, 15))} data-testid="rest-extend">
          +15 s
        </button>
        <button className="btn primary" onClick={() => act((s) => restFinished(s))} data-testid="rest-skip">
          Skip rest
        </button>
      </div>
      {next && nextEx && (
        <div className="card soft" style={{ textAlign: 'left' }}>
          <span className="block-label">Next up</span>
          <div className="row">
            <div className="grow">
              <h3>{nextEx.name}</h3>
              <p className="muted small">
                {next.totalSets > 1 ? `Set ${next.setIndex} of ${next.totalSets} · ` : ''}
                {describeTarget(next)}
                {next.side ? ` · ${next.side === 'left' ? 'Left' : 'Right'} side` : ''}
              </p>
            </div>
            <div style={{ width: 96 }}>
              <FormAnimation animationId={nextEx.animation} compact />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryView({ session, onFinish }: { session: ActiveSession; onFinish: (rating?: number, note?: string) => void }) {
  const [rating, setRating] = useState<number | undefined>();
  const [note, setNote] = useState('');
  const seconds = activeSeconds(session);
  const doneSets = session.log.filter((l) => l.status === 'done');
  const totalSets = session.steps.length;
  const weights = new Map<string, number>();
  doneSets.forEach((l) => {
    if (l.weight !== undefined) weights.set(l.exerciseId, Math.max(weights.get(l.exerciseId) ?? 0, l.weight));
  });
  return (
    <div className="stack fade-in" data-testid="summary-view">
      <div className="hero">
        <h1>Session complete 🎉</h1>
        <p>You did it on your own. That is the hard part.</p>
      </div>
      <div className="stats">
        <div className="stat">
          <div className="v" data-testid="summary-time">{formatClock(seconds)}</div>
          <div className="l">time ({formatDuration(seconds)})</div>
        </div>
        <div className="stat">
          <div className="v" data-testid="summary-sets">
            {doneSets.length}/{totalSets}
          </div>
          <div className="l">sets done</div>
        </div>
        <div className="stat">
          <div className="v">{weights.size}</div>
          <div className="l">weights used</div>
        </div>
      </div>
      {weights.size > 0 && (
        <div className="card">
          <h3>Weights used</h3>
          {[...weights.entries()].map(([id, w]) => (
            <div className="row" key={id}>
              <span className="grow">{getExercise(id).name}</span>
              <strong>{w} kg</strong>
            </div>
          ))}
        </div>
      )}
      {session.hurts.length > 0 && (
        <div className="card warn">
          <h3>Marked as painful</h3>
          <p className="small">{session.hurts.map((id) => getExercise(id).name).join(', ')}. If it keeps hurting, ask a professional.</p>
        </div>
      )}
      <div className="card">
        <h3>How hard was it?</h3>
        <p className="muted small">1 = easy, 5 = very hard</p>
        <div className="rating" role="radiogroup" aria-label="How hard was it">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} role="radio" aria-checked={rating === n} className={rating === n ? 'on' : ''} onClick={() => setRating(n)} data-testid={`rating-${n}`}>
              {n}
            </button>
          ))}
        </div>
        <div className="field">
          <label htmlFor="session-note">Note (optional)</label>
          <textarea id="session-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="How did it feel?" />
        </div>
      </div>
      <button className="btn primary big block" onClick={() => onFinish(rating, note)} data-testid="finish">
        Save and finish
      </button>
    </div>
  );
}
