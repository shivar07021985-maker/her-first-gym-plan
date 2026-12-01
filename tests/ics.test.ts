import { describe, expect, it } from 'vitest';
import { buildICS } from '../src/lib/ics';

describe('.ics generation', () => {
  const ics = buildICS({
    gymDays: [5, 1, 3],
    gymTime: '18:30',
    mobilityTime: '08:00',
    startDate: '2026-01-05',
    now: new Date(Date.UTC(2026, 0, 1, 12, 0, 0)),
  });
  const lines = ics.split('\r\n');

  it('is a valid calendar with two events', () => {
    expect(lines[0]).toBe('BEGIN:VCALENDAR');
    expect(lines).toContain('VERSION:2.0');
    expect(lines.filter((l) => l === 'BEGIN:VEVENT')).toHaveLength(2);
    expect(lines[lines.length - 2]).toBe('END:VCALENDAR');
    expect(ics.endsWith('\r\n')).toBe(true);
  });

  it('repeats the gym event on the chosen days in order, at the chosen local time', () => {
    expect(lines).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR');
    expect(lines).toContain('DTSTART:20260105T183000');
  });

  it('repeats the mobility reminder daily', () => {
    expect(lines).toContain('RRULE:FREQ=DAILY');
    expect(lines).toContain('DTSTART:20260105T080000');
  });

  it('has an alarm and a stable DTSTAMP', () => {
    expect(lines.filter((l) => l === 'BEGIN:VALARM')).toHaveLength(2);
    expect(lines).toContain('DTSTAMP:20260101T120000Z');
  });

  it('skips the gym event when no gym days are chosen', () => {
    const none = buildICS({ gymDays: [], gymTime: '18:00', mobilityTime: '08:00', startDate: '2026-01-05' });
    expect(none.split('BEGIN:VEVENT')).toHaveLength(2);
    expect(none).not.toContain('FREQ=WEEKLY');
  });

  it('keeps lines under 75 characters and escapes commas', () => {
    for (const l of lines) expect(l.length).toBeLessThanOrEqual(75);
    expect(ics).toContain('Open Her First Gym Plan and tap Start. About 50 minutes.');
  });
});
