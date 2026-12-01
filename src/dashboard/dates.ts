/** Date helpers for the dashboard. The clinic runs on India time whatever the device's zone is. */

const TZ = 'Asia/Kolkata';
/** Reception can book and reschedule up to this many days ahead (matches the backend). */
export const MAX_DAYS_AHEAD = 30;

const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const hm = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const clock = new Intl.DateTimeFormat('en-IN', { timeZone: TZ, hour: 'numeric', minute: '2-digit', second: '2-digit' });

/** Today in India as "yyyy-MM-dd" */
export const istToday = () => ymd.format(new Date());

/** Current minute of day (0..1439) in India time */
export const istNowMinutes = () => {
  const [h, m] = hm.format(new Date()).split(':').map(Number);
  return (h === 24 ? 0 : h) * 60 + m;
};

/** Parse "HH:mm" into minutes since midnight (NaN if invalid) */
export const toMinutes = (hhmm: string) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
};

/** True when a slot on `date` has reached or passed its end time (start + slotMinutes) in India time */
export const isSlotEnded = (slotTime: string, slotMinutes: number, date: string, today: string, nowMin: number) => {
  if (date !== today || !(slotMinutes > 0)) return false;
  const start = toMinutes(slotTime);
  return !Number.isNaN(start) && start + slotMinutes <= nowMin;
};

/** "yyyy-MM-dd" plus n days */
export const addDays = (date: string, n: number) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** "3:42:10 pm" for the "last updated" stamp */
export const clockTime = (d: Date) => clock.format(d);

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const dayFmt = new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' });

/** Weekday of a "yyyy-MM-dd" calendar date, 0 = Sunday */
export const weekdayOf = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();
export const weekdayName = (date: string) => WEEKDAYS[weekdayOf(date)];

/** ["Sunday"] (from getLocations) -> [0] */
export const closedWeekdays = (names?: string[]) =>
  (names ?? []).map(n => WEEKDAYS.findIndex(w => w.toLowerCase() === n.trim().toLowerCase())).filter(i => i >= 0);

export const isClosedDate = (date: string, closed: number[]) => closed.includes(weekdayOf(date));

/** The date itself, or the next day the branch is open (within two weeks) */
export const nextOpenDate = (date: string, closed: number[]) => {
  for (let i = 0; i < 14; i++) {
    const d = addDays(date, i);
    if (!isClosedDate(d, closed)) return d;
  }
  return date;
};

/** The booking window: the next `daysAhead` open days starting today (same rule as the backend) */
export const openWindow = (today: string, closed: number[], daysAhead: number) => {
  const out: string[] = [];
  for (let i = 0; out.length < daysAhead && i < 60; i++) {
    const d = addDays(today, i);
    if (!isClosedDate(d, closed)) out.push(d);
  }
  return out;
};

/** "Mon, 7 Dec" for date pickers */
export const dayLabel = (date: string) => dayFmt.format(new Date(`${date}T00:00:00Z`));
