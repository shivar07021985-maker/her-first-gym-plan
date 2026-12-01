/**
 * Builds an iCalendar file with recurring reminders. Real web push needs a
 * server, so instead she adds these events to the iPhone Calendar app.
 */

const DAY_CODES = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

export interface IcsOptions {
  /** 0 = Sunday ... 6 = Saturday */
  gymDays: number[];
  /** "HH:MM" local time */
  gymTime: string;
  mobilityTime: string;
  /** First date the events apply from, yyyy-mm-dd */
  startDate: string;
  /** Length of each event in minutes */
  gymMinutes?: number;
  mobilityMinutes?: number;
  /** Injected for deterministic tests. */
  now?: Date;
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function localStamp(date: string, time: string): string {
  const [h, m] = time.split(':').map(Number);
  return `${date.replace(/-/g, '')}T${pad(h)}${pad(m)}00`;
}

function utcStamp(d: Date): string {
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T` +
    `${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
  );
}

function escapeText(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

/** Fold lines longer than 75 octets as the RFC requires. */
function fold(line: string): string {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 73) {
    out.push(rest.slice(0, 73));
    rest = ' ' + rest.slice(73);
  }
  out.push(rest);
  return out.join('\r\n');
}

function event(opts: {
  uid: string;
  summary: string;
  description: string;
  start: string;
  minutes: number;
  rrule: string;
  stamp: string;
}): string[] {
  return [
    'BEGIN:VEVENT',
    `UID:${opts.uid}`,
    `DTSTAMP:${opts.stamp}`,
    `DTSTART:${opts.start}`,
    `DURATION:PT${opts.minutes}M`,
    `RRULE:${opts.rrule}`,
    `SUMMARY:${escapeText(opts.summary)}`,
    `DESCRIPTION:${escapeText(opts.description)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(opts.summary)}`,
    'TRIGGER:-PT0M',
    'END:VALARM',
    'END:VEVENT',
  ];
}

export function buildICS(opts: IcsOptions): string {
  const now = opts.now ?? new Date();
  const stamp = utcStamp(now);
  const days = [...opts.gymDays].sort().map((d) => DAY_CODES[d]).filter(Boolean);
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Her First Gym Plan//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Her First Gym Plan',
  ];
  if (days.length > 0) {
    lines.push(
      ...event({
        uid: `gym-${opts.startDate}@her-first-gym-plan`,
        summary: 'Gym session',
        description: 'Open Her First Gym Plan and tap Start. About 50 minutes.',
        start: localStamp(opts.startDate, opts.gymTime),
        minutes: opts.gymMinutes ?? 60,
        rrule: `FREQ=WEEKLY;BYDAY=${days.join(',')}`,
        stamp,
      }),
    );
  }
  lines.push(
    ...event({
      uid: `mobility-${opts.startDate}@her-first-gym-plan`,
      summary: 'Daily mobility (15 min)',
      description: 'Open Her First Gym Plan and do the mobility routine.',
      start: localStamp(opts.startDate, opts.mobilityTime),
      minutes: opts.mobilityMinutes ?? 20,
      rrule: 'FREQ=DAILY',
      stamp,
    }),
  );
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}

export function downloadICS(content: string, filename = 'her-first-gym-plan.ics') {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
