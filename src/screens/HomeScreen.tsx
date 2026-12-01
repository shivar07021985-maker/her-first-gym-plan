import { getExercise, program } from '../data/program';
import { unlockAudio } from '../lib/audio';
import { dayStreak, phaseForWeek, sessionsThisWeek, setsForWeek, todayTask, weekNumber } from '../lib/schedule';
import { estimateMinutes, newSession } from '../lib/sessionBuilder';
import { currentStep } from '../lib/sessionEngine';
import type { SessionType } from '../lib/types';
import { requestWakeLock } from '../lib/wakeLock';
import { navigate, updateData, useAppData } from '../state/store';

export default function HomeScreen() {
  const data = useAppData();
  const today = new Date();
  const week = weekNumber(data.settings.startDate, today);
  const phase = phaseForWeek(program, week);
  const task = todayTask(program, data.settings, data.sessions, today);
  const weekStats = sessionsThisWeek(data.sessions, today);
  const streak = dayStreak(data.sessions, today);
  const sets = setsForWeek(phase, week);
  const active = data.active;

  const start = (type: SessionType, workoutId?: string) => {
    void unlockAudio();
    void requestWakeLock();
    updateData((d) => ({ ...d, active: newSession(program, type, week, workoutId) }));
    navigate('/session');
  };

  const resume = () => {
    void unlockAudio();
    void requestWakeLock();
    navigate('/session');
  };

  const gymMinutes = estimateMinutes(newSession(program, 'gym', week, task.workoutId).steps);
  const mobilityMinutes = estimateMinutes(newSession(program, 'mobility', week, undefined).steps);

  return (
    <div className="screen fade-in">
      <div>
        <p className="muted small">
          Week {week} · {phase.name}
        </p>
        <h1>Hi! Here is today.</h1>
      </div>

      {active && (
        <div className="card warn" data-testid="resume-card">
          <h3>Session in progress</h3>
          <p className="small">
            {active.type === 'gym' ? `Gym: Workout ${active.workoutId}` : 'Mobility'} ·{' '}
            {currentStep(active) ? `at ${getExercise(currentStep(active)!.exerciseId).name}` : 'at the summary'}
          </p>
          <div className="actions">
            <button className="btn primary" onClick={resume} data-testid="resume">
              Resume
            </button>
            <button
              className="btn"
              onClick={() => {
                if (window.confirm('Discard the unfinished session?')) updateData((d) => ({ ...d, active: undefined }));
              }}
            >
              Discard
            </button>
          </div>
        </div>
      )}

      <div className="hero">
        <span style={{ opacity: 0.85, fontWeight: 600 }}>Today</span>
        <h2 style={{ fontSize: '1.7rem' }} data-testid="today-title">
          {task.gymDoneToday && task.mobilityDoneToday ? 'All done for today 🎉' : task.title}
        </h2>
        {task.type === 'gym' ? (
          <p style={{ opacity: 0.9 }}>
            Treadmill → mobility → {task.workoutName} ({sets} sets each) → hinge practice. About {gymMinutes} min.
          </p>
        ) : (
          <p style={{ opacity: 0.9 }}>
            {task.isGymDay && task.gymDoneToday ? 'Gym done. ' : ''}
            The 15 minute mobility routine. About {mobilityMinutes} min.
          </p>
        )}
        {!active && !(task.gymDoneToday && task.mobilityDoneToday) && (
          <button className="btn primary big block" onClick={() => start(task.type, task.workoutId)} data-testid="start">
            Start
          </button>
        )}
        {!active && task.type === 'mobility' && !task.gymDoneToday && task.workoutId && (
          <button className="btn ghost block" style={{ color: '#fff' }} onClick={() => start('gym', task.workoutId)} data-testid="start-gym-anyway">
            Do a gym session instead ({task.workoutName})
          </button>
        )}
        {!active && task.type === 'gym' && (
          <button className="btn ghost block" style={{ color: '#fff' }} onClick={() => start('mobility')} data-testid="start-mobility-only">
            Mobility only today
          </button>
        )}
      </div>

      <div className="stats">
        <div className="stat">
          <div className="v" data-testid="stat-gym">
            {weekStats.gym}/{program.weeklyTargets.gym}
          </div>
          <div className="l">gym this week</div>
        </div>
        <div className="stat">
          <div className="v">
            {weekStats.mobility}/{program.weeklyTargets.mobility}
          </div>
          <div className="l">mobility days</div>
        </div>
        <div className="stat">
          <div className="v">{streak}</div>
          <div className="l">day streak</div>
        </div>
      </div>

      <div className="card soft">
        <h3>{phase.name}</h3>
        <p className="small muted">
          Weeks {phase.weeks[0]}-{phase.weeks[1] === Infinity ? '…' : phase.weeks[1]}: {sets} sets per exercise this week. Next phase unlocks automatically.
        </p>
      </div>
    </div>
  );
}
