import { useEffect, useState } from 'react';
import { getLocations } from './api';
import { BRANCHES, type BranchId } from '../data/clinicData';
import type { LocationsData } from '../types';

/**
 * Opening days and hours per branch, from the booking backend's Settings tab (getLocations).
 * One request per page load, shared by every component. Until it answers (or if it fails) the
 * branch defaults below are shown, so text never jumps much.
 */
let request: Promise<LocationsData | null> | null = null;
let cached: LocationsData | null = null;

export const loadLocations = () => {
  request ??= getLocations().then(res => {
    if (!res.ok) {
      request = null; // let a later mount try again
      return null;
    }
    cached = res;
    return res;
  });
  return request;
};

/** Booking rules and locations (null until loaded or when the backend is unreachable). */
export function useLocationsData() {
  const [data, setData] = useState<LocationsData | null>(cached);
  useEffect(() => {
    let alive = true;
    loadLocations().then(d => alive && d && setData(d));
    return () => {
      alive = false;
    };
  }, []);
  return data;
}

const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const short = (day: string) => day.slice(0, 3);

/** Defaults matching the Settings tab created by setup() */
const FALLBACK: Record<BranchId, { start: string; end: string; startLabel: string; endLabel: string; closed: string[] }> = {
  yashoda: { start: '11:00', end: '14:00', startLabel: '11:00 AM', endLabel: '2:00 PM', closed: ['Sunday'] },
  kidwai: { start: '18:00', end: '20:00', startLabel: '6:00 PM', endLabel: '8:00 PM', closed: ['Sunday'] },
};

/** Groups the open days into runs: ["Monday".."Friday"] -> "Mon–Fri" / "Monday to Friday" */
export function describeDays(closedDays: string[]) {
  const closed = new Set(closedDays.map(d => d.trim().toLowerCase()));
  const open = WEEK.filter(d => !closed.has(d.toLowerCase()));
  const closedList = WEEK.filter(d => closed.has(d.toLowerCase()));

  if (open.length === 7) return { short: 'Every day', long: 'every day', closedText: '' };
  if (open.length === 0) return { short: 'Closed', long: 'closed for now', closedText: '' };

  const runs: string[][] = [];
  open.forEach(day => {
    const last = runs[runs.length - 1];
    if (last && WEEK.indexOf(last[last.length - 1]) === WEEK.indexOf(day) - 1) last.push(day);
    else runs.push([day]);
  });
  const fmt = (run: string[], longForm: boolean) => {
    const name = longForm ? (d: string) => d : short;
    if (run.length === 1) return name(run[0]);
    if (run.length === 2) return `${name(run[0])}${longForm ? ' and ' : ', '}${name(run[1])}`;
    return `${name(run[0])}${longForm ? ' to ' : '–'}${name(run[run.length - 1])}`;
  };
  const joinLong = (parts: string[]) =>
    parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;

  return {
    /** "Mon–Sat" */
    short: runs.map(r => fmt(r, false)).join(', '),
    /** "Monday to Saturday" */
    long: joinLong(runs.map(r => fmt(r, true))),
    /** "Sunday closed" / "Sat & Sun closed" */
    closedText:
      closedList.length === 1
        ? `${closedList[0]} closed`
        : closedList.length === 2
        ? `${short(closedList[0])} & ${short(closedList[1])} closed`
        : `Closed ${closedList.map(short).join(', ')}`,
  };
}

const IST_PARTS = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata',
  weekday: 'long',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** Day name and minutes since midnight in India */
const nowInIndia = (now: Date) => {
  const parts = Object.fromEntries(IST_PARTS.formatToParts(now).map(p => [p.type, p.value]));
  return { day: parts.weekday as string, minutes: Number(parts.hour) * 60 + Number(parts.minute) };
};

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
};

export interface BranchSchedule {
  /** "Mon–Sat" / "Every day" */
  days: string;
  /** "Monday to Saturday" / "every day" */
  daysLong: string;
  /** "Sunday closed" ('' when open every day) */
  closedText: string;
  /** "11:00 AM – 2:00 PM" */
  hours: string;
  /** "Mon–Sat · 11:00 AM – 2:00 PM" */
  summary: string;
  /** Today's hours in India, or null when closed today */
  todayHours: string | null;
  open: boolean;
  /** "Open now · until 2:00 PM" / "Opens at 11:00 AM" / "Closed today · opens Mon 11:00 AM" */
  statusText: string;
}

export function scheduleFor(branchId: BranchId, data: LocationsData | null, now = new Date()): BranchSchedule {
  const fb = FALLBACK[branchId];
  const loc = data?.locations.find(l => l.id === branchId);
  const start = loc?.startTime || fb.start;
  const end = loc?.endTime || fb.end;
  const startLabel = loc?.startLabel || fb.startLabel;
  const endLabel = loc?.endLabel || fb.endLabel;
  const closed = loc?.closedDays ?? fb.closed;
  const d = describeDays(closed);
  const hours = loc ? `${startLabel} – ${endLabel}` : BRANCHES[branchId].hours;

  const isClosed = (day: string) => closed.some(c => c.trim().toLowerCase() === day.toLowerCase());
  const { day, minutes } = nowInIndia(now);
  const openToday = !isClosed(day);
  const open = openToday && minutes >= toMinutes(start) && minutes < toMinutes(end);

  let statusText: string;
  if (open) statusText = `Open now · until ${endLabel}`;
  else if (openToday && minutes < toMinutes(start)) statusText = `Opens today at ${startLabel}`;
  else {
    // Next open day after today
    const idx = WEEK.indexOf(day);
    let next = '';
    for (let i = 1; i <= 7 && !next; i++) {
      const candidate = WEEK[(idx + i) % 7];
      if (!isClosed(candidate)) next = i === 1 ? 'tomorrow' : short(candidate);
    }
    statusText = next ? `${openToday ? 'Closed now' : 'Closed today'} · opens ${next} at ${startLabel}` : 'Closed';
  }

  return {
    days: d.short,
    daysLong: d.long,
    closedText: d.closedText,
    hours,
    summary: `${d.short} · ${hours}`,
    todayHours: openToday ? hours : null,
    open,
    statusText,
  };
}

/** Live schedule for a branch; the open/closed status refreshes every minute. */
export function useBranchSchedule(branchId: BranchId) {
  const data = useLocationsData();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(t);
  }, []);
  return scheduleFor(branchId, data, now);
}
