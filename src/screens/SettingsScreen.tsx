import { useRef, useState } from 'react';
import { buildICS, downloadICS } from '../lib/ics';
import { defaultData, exportJSON, importJSON } from '../lib/storage';
import type { Settings } from '../lib/types';
import { wakeLockSupported } from '../lib/wakeLock';
import { replaceData, updateData, useAppData } from '../state/store';

const DAYS = [
  { n: 1, l: 'Mon' },
  { n: 2, l: 'Tue' },
  { n: 3, l: 'Wed' },
  { n: 4, l: 'Thu' },
  { n: 5, l: 'Fri' },
  { n: 6, l: 'Sat' },
  { n: 0, l: 'Sun' },
];

export default function SettingsScreen() {
  const data = useAppData();
  const s = data.settings;
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);

  const set = (patch: Partial<Settings>) => updateData((d) => ({ ...d, settings: { ...d.settings, ...patch } }));

  const toggleDay = (n: number) => {
    const days = s.gymDays.includes(n) ? s.gymDays.filter((d) => d !== n) : [...s.gymDays, n];
    set({ gymDays: days.sort() });
  };

  const exportData = () => {
    const blob = new Blob([exportJSON(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `her-first-gym-plan-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  const importFile = async (file: File) => {
    try {
      const text = await file.text();
      const next = importJSON(text);
      if (window.confirm(`Replace everything on this phone with the backup (${next.sessions.length} sessions)?`)) {
        replaceData(next);
        setMessage('Backup restored.');
      }
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Could not read that file.');
    }
  };

  const addReminders = () => {
    const ics = buildICS({
      gymDays: s.gymDays,
      gymTime: s.gymReminderTime,
      mobilityTime: s.mobilityReminderTime,
      startDate: s.startDate,
    });
    downloadICS(ics);
    setMessage('Open the downloaded file and tap "Add all" to put the reminders in your Calendar.');
  };

  return (
    <div className="screen fade-in">
      <h1>Settings</h1>

      <div className="card">
        <h3>Your plan</h3>
        <div className="field">
          <label htmlFor="startDate">Start date (week 1 begins here)</label>
          <input id="startDate" type="date" value={s.startDate} onChange={(e) => e.target.value && set({ startDate: e.target.value })} data-testid="start-date" />
        </div>
        <div className="field">
          <span className="label">Gym days</span>
          <div className="chips" role="group" aria-label="Gym days">
            {DAYS.map((d) => (
              <button key={d.n} className={`chip${s.gymDays.includes(d.n) ? ' on' : ''}`} aria-pressed={s.gymDays.includes(d.n)} onClick={() => toggleDay(d.n)}>
                {d.l}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Reminders</h3>
        <p className="small muted">Notifications need a server, so instead add repeating events to your Calendar app.</p>
        <div className="row">
          <div className="field grow">
            <label htmlFor="gymTime">Gym time</label>
            <input id="gymTime" type="time" value={s.gymReminderTime} onChange={(e) => set({ gymReminderTime: e.target.value })} />
          </div>
          <div className="field grow">
            <label htmlFor="mobTime">Daily mobility</label>
            <input id="mobTime" type="time" value={s.mobilityReminderTime} onChange={(e) => set({ mobilityReminderTime: e.target.value })} />
          </div>
        </div>
        <button className="btn primary block" onClick={addReminders} data-testid="add-reminders">
          Add reminders to Calendar
        </button>
      </div>

      <div className="card">
        <h3>Sound and screen</h3>
        <Toggle label="Beeps" on={s.sound} onChange={(v) => set({ sound: v })} />
        <Toggle label="Voice cues" on={s.voice} onChange={(v) => set({ voice: v })} />
        <div className="setting">
          <span>Appearance</span>
          <div className="chips">
            {(['system', 'light', 'dark'] as const).map((t) => (
              <button key={t} className={`chip${s.theme === t ? ' on' : ''}`} onClick={() => set({ theme: t })} aria-pressed={s.theme === t}>
                {t === 'system' ? 'Auto' : t === 'light' ? 'Light' : 'Dark'}
              </button>
            ))}
          </div>
        </div>
        <p className="small muted">
          {wakeLockSupported() ? 'The screen stays awake during a session.' : 'This browser cannot keep the screen awake; set Auto-Lock to Never during sessions (Settings → Display & Brightness).'}
        </p>
      </div>

      <div className="card">
        <h3>Backup</h3>
        <p className="small muted">Everything is stored on this phone only. Export now and then so your history is safe.</p>
        <div className="actions">
          <button className="btn" onClick={exportData} data-testid="export">
            Export data
          </button>
          <button className="btn" onClick={() => fileRef.current?.click()} data-testid="import">
            Import data
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          style={{ display: 'none' }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void importFile(f);
            e.target.value = '';
          }}
        />
        <button
          className="btn danger block"
          onClick={() => {
            if (window.confirm('Delete all history and settings on this phone? This cannot be undone.')) {
              replaceData({ ...defaultData(), settings: { ...defaultData().settings, onboarded: true } });
              setMessage('Everything was reset.');
            }
          }}
        >
          Reset everything
        </button>
      </div>

      <div className="card soft">
        <h3>About</h3>
        <p className="small">Her First Gym Plan. A simple plan for a first-time gym goer: three gym sessions a week plus daily mobility. Friendly, step by step, no jargon.</p>
        <p className="small">
          <strong>Check with a doctor before starting if you have any medical conditions.</strong>
        </p>
        <p className="small muted">Progress comes from showing up, not from perfect sessions. Muscle burn is normal, sharp pain is not.</p>
        <button className="btn ghost" onClick={() => set({ onboarded: false })}>
          Show the intro again
        </button>
      </div>

      {message && (
        <div className="note good" role="status">
          {message}
        </div>
      )}
    </div>
  );
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="setting">
      <span>{label}</span>
      <button className={`toggle${on ? ' on' : ''}`} role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} />
    </div>
  );
}
