import { useState } from 'react';
import { updateData } from '../state/store';

const PAGES = [
  {
    emoji: '🧭',
    title: 'The app guides every step',
    body: [
      'Each session is one screen at a time: it tells you what to do, how to do it, and how long to rest.',
      'Tap "Set done" after each set. The rest timer starts by itself and beeps when it is time.',
      'On your first visit, ask a staff member to show you how to set the seat on each machine. That is what they are there for.',
    ],
  },
  {
    emoji: '🎯',
    title: 'Pick weights that leave 3-4 reps in reserve',
    body: [
      'When you finish a set, you should feel like you could have done 3-4 more good reps.',
      'If you could have done 10 more, go up a step next time. If you could not finish, go down a step.',
      'The app tells you when you have earned a heavier weight.',
    ],
  },
  {
    emoji: '💚',
    title: 'Effort is fine, pain is not',
    body: [
      'Muscle burn, warmth and feeling puffed are normal and safe.',
      'Sharp pain, joint pain or pins and needles mean stop that exercise. Tap "This hurts" and the app moves on.',
      'Check with a doctor before starting if you have any medical conditions.',
    ],
  },
];

export default function OnboardingScreen() {
  const [page, setPage] = useState(0);
  const p = PAGES[page];
  const last = page === PAGES.length - 1;
  return (
    <div className="onboard fade-in" key={page} data-testid="onboarding">
      <div className="emoji" aria-hidden="true">
        {p.emoji}
      </div>
      <h1 className="center">{p.title}</h1>
      <div className="stack">
        {p.body.map((b, i) => (
          <p key={i} style={{ fontSize: '1.1rem' }}>
            {b}
          </p>
        ))}
      </div>
      <div className="dots-nav" aria-hidden="true">
        {PAGES.map((_, i) => (
          <span key={i} className={i === page ? 'on' : ''} />
        ))}
      </div>
      <button
        className="btn primary big block"
        data-testid="onboarding-next"
        onClick={() => {
          if (last) updateData((d) => ({ ...d, settings: { ...d.settings, onboarded: true } }));
          else setPage(page + 1);
        }}
      >
        {last ? "Let's go" : 'Next'}
      </button>
      {!last && (
        <button className="btn ghost block" onClick={() => updateData((d) => ({ ...d, settings: { ...d.settings, onboarded: true } }))}>
          Skip
        </button>
      )}
    </div>
  );
}
