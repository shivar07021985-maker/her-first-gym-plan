import { formatClock } from '../lib/timer';

interface Props {
  remainingSeconds: number;
  progress: number; // 0..1 elapsed
  label?: string;
  good?: boolean;
}

const R = 90;
const C = 2 * Math.PI * R;

export default function CountdownRing({ remainingSeconds, progress, label, good }: Props) {
  const offset = C * Math.min(1, Math.max(0, progress));
  return (
    <div className="ring-wrap">
      <div className="ring" role="timer" aria-live="off" aria-label={`${remainingSeconds} seconds left`}>
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <circle className="track" cx="100" cy="100" r={R} />
          <circle
            className={`bar${good ? ' good' : ''}`}
            cx="100"
            cy="100"
            r={R}
            strokeDasharray={C}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="time">
          <span data-testid="countdown">{formatClock(remainingSeconds)}</span>
          {label && <small>{label}</small>}
        </div>
      </div>
    </div>
  );
}
