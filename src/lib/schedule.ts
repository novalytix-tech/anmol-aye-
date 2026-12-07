import { useEffect, useState } from 'react';
import { getLocations } from './api';
import type { BranchId } from '../data/clinicData';
import type { TFunction } from 'i18next';
import { useLang } from './i18n';
import type { ApiResult, LocationsData } from '../types';

/**
 * Opening days and hours per branch, from the booking backend's Settings tab (getLocations).
 * One request per page load, shared by every component. Until it answers (or if it fails) the
 * branch defaults below are shown, so text never jumps much.
 */
let request: Promise<ApiResult<LocationsData>> | null = null;
let cached: LocationsData | null = null;

/**
 * Shared by the booking form (useLocations) and every schedule display, so a page load makes one
 * getLocations call. A failed answer is not kept: the next caller (e.g. a remount) asks again.
 */
export const loadLocationsResult = () => {
  request ??= getLocations().then(res => {
    if (res.ok) cached = res;
    else request = null;
    return res;
  });
  return request;
};

export const loadLocations = () => loadLocationsResult().then(res => (res.ok ? res : null));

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

/** Translator: i18next's t() (the strings live in src/locales, section "schedule") */
type T = TFunction;

/**
 * Verified consultation schedules (confirmed by the clinic): Yashoda Nagar Saturday to Thursday 11 AM–2 PM,
 * closed Friday (open on Sunday);
 * Kidwai Nagar Mon–Fri 6 PM–8 PM, closed Saturday and Sunday. These closed days always apply; the backend's
 * Settings tab can close more days (e.g. a holiday weekday) but cannot reopen these.
 */
export const SCHEDULE_FALLBACK: Record<BranchId, { start: string; end: string; startLabel: string; endLabel: string; closed: string[] }> = {
  yashoda: { start: '11:00', end: '14:00', startLabel: '11:00 AM', endLabel: '2:00 PM', closed: ['Friday'] },
  kidwai: { start: '18:00', end: '20:00', startLabel: '6:00 PM', endLabel: '8:00 PM', closed: ['Saturday', 'Sunday'] },
};

/** A branch's weekly closed days: the verified ones above plus any extra the backend lists */
export function closedDaysFor(branchId: BranchId, data: LocationsData | null): string[] {
  const fromBackend = data?.locations.find(l => l.id === branchId)?.closedDays ?? [];
  const names = new Set([...SCHEDULE_FALLBACK[branchId].closed, ...fromBackend].map(d => d.trim().toLowerCase()));
  return WEEK.filter(d => names.has(d.toLowerCase()));
}

/**
 * Open days grouped into runs of consecutive days, wrapping round the week:
 * Friday closed -> [["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"]];
 * Saturday and Sunday closed -> [["Monday", ..., "Friday"]].
 */
export function openRuns(closedDays: string[]): string[][] {
  const closed = new Set(closedDays.map(d => d.trim().toLowerCase()));
  const open = WEEK.filter(d => !closed.has(d.toLowerCase()));
  const runs: string[][] = [];
  open.forEach(day => {
    const last = runs[runs.length - 1];
    if (last && WEEK.indexOf(last[last.length - 1]) === WEEK.indexOf(day) - 1) last.push(day);
    else runs.push([day]);
  });
  // A run ending on Sunday continues into one starting on Monday (e.g. Saturday to Thursday)
  if (runs.length > 1 && runs[0][0] === 'Monday' && runs[runs.length - 1].slice(-1)[0] === 'Sunday') {
    const tail = runs.pop()!;
    runs[0] = [...tail, ...runs[0]];
  }
  return runs;
}

/**
 * Groups the open days into runs, in the visitor's language:
 * ["Sunday"] closed -> short "Mon–Sat", long "Monday to Saturday", closedText "Sunday closed".
 */
export function describeDays(closedDays: string[], t: T) {
  const closed = new Set(closedDays.map(d => d.trim().toLowerCase()));
  const open = WEEK.filter(d => !closed.has(d.toLowerCase()));
  const closedList = WEEK.filter(d => closed.has(d.toLowerCase()));
  const short = (day: string) => t(`schedule.dayShort.${day}`);
  const long = (day: string) => t(`schedule.dayLong.${day}`);

  if (open.length === 7) return { short: t('schedule.everyDay'), long: t('schedule.everyDayLong'), closedText: '' };
  if (open.length === 0) return { short: t('schedule.status.closed'), long: t('schedule.closedForNow'), closedText: '' };

  const runs = openRuns(closedList);
  const fmt = (run: string[], longForm: boolean) => {
    const name = longForm ? long : short;
    if (run.length === 1) return name(run[0]);
    if (run.length === 2) return t(longForm ? 'schedule.andLong' : 'schedule.pair', { a: name(run[0]), b: name(run[1]) });
    return t(longForm ? 'schedule.rangeLong' : 'schedule.range', { from: name(run[0]), to: name(run[run.length - 1]) });
  };
  const longParts = runs.map(r => fmt(r, true));
  const joinedLong =
    longParts.length === 1
      ? longParts[0]
      : t('schedule.andLong', { a: longParts.slice(0, -1).join(', '), b: longParts[longParts.length - 1] });

  return {
    /** "Mon–Sat" */
    short: runs.map(r => fmt(r, false)).join(', '),
    /** "Monday to Saturday" */
    long: joinedLong,
    /** "Sunday closed" / "Sat & Sun closed" */
    closedText:
      closedList.length === 1
        ? t('schedule.closedOne', { day: long(closedList[0]) })
        : closedList.length === 2
        ? t('schedule.closedTwo', { a: short(closedList[0]), b: short(closedList[1]) })
        : t('schedule.closedMany', { days: closedList.map(short).join(', ') }),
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

export function scheduleFor(branchId: BranchId, data: LocationsData | null, t: T, now = new Date()): BranchSchedule {
  const fb = SCHEDULE_FALLBACK[branchId];
  const loc = data?.locations.find(l => l.id === branchId);
  const start = loc?.startTime || fb.start;
  const end = loc?.endTime || fb.end;
  const startLabel = loc?.startLabel || fb.startLabel;
  const endLabel = loc?.endLabel || fb.endLabel;
  const closed = closedDaysFor(branchId, data);
  const d = describeDays(closed, t);
  const hours = t('schedule.hours', { start: startLabel, end: endLabel });

  const isClosed = (day: string) => closed.some(c => c.trim().toLowerCase() === day.toLowerCase());
  const { day, minutes } = nowInIndia(now);
  const openToday = !isClosed(day);
  const open = openToday && minutes >= toMinutes(start) && minutes < toMinutes(end);

  let statusText: string;
  if (open) statusText = t('schedule.status.openUntil', { time: endLabel });
  else if (openToday && minutes < toMinutes(start)) statusText = t('schedule.status.opensToday', { time: startLabel });
  else {
    // Next open day after today
    const idx = WEEK.indexOf(day);
    let next = '';
    for (let i = 1; i <= 7 && !next; i++) {
      const candidate = WEEK[(idx + i) % 7];
      if (!isClosed(candidate)) next = i === 1 ? t('schedule.status.tomorrow') : t(`schedule.dayShort.${candidate}`);
    }
    statusText = next
      ? t(openToday ? 'schedule.status.closedNow' : 'schedule.status.closedTodayOpens', { when: next, time: startLabel })
      : t('schedule.status.closed');
  }

  return {
    days: d.short,
    daysLong: d.long,
    closedText: d.closedText,
    hours,
    summary: t('schedule.summary', { days: d.short, hours }),
    todayHours: openToday ? hours : null,
    open,
    statusText,
  };
}

/** Live schedule for a branch in the visitor's language; the open/closed status refreshes every minute. */
export function useBranchSchedule(branchId: BranchId) {
  const data = useLocationsData();
  const { t } = useLang();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(t);
  }, []);
  return scheduleFor(branchId, data, t, now);
}
