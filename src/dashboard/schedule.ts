import type { AdminBooking, BlockedEntry, BookingFullStatus, BookingListData, LocationSummary } from '../types';
import { isSlotEnded, toMinutes } from './dates';

/** Statuses that hold a slot's single seat (same rule as the backend) */
export const OCCUPYING: BookingFullStatus[] = ['Confirmed', 'Arrived', 'Completed', 'NoShow'];

export interface SlotRow {
  time: string;
  label: string;
  /** True only for today's slots whose end time has passed */
  ended: boolean;
  /** Not on the clinic's current slot grid: only bookings made before SlotMinutes changed (e.g. 11:15 at 10 min) */
  offGrid: boolean;
  /** Slot or whole-day block covering this slot */
  block: BlockedEntry | null;
  occupants: AdminBooking[];
  waitlist: AdminBooking[];
  cancelled: AdminBooking[];
}

export interface BranchSchedule {
  summary: LocationSummary;
  dayBlock: BlockedEntry | null;
  rows: SlotRow[];
}

export interface BuildScheduleOptions {
  today?: string;
  nowMin?: number;
  slotMinutesByLoc?: Record<string, number>;
}

/**
 * Slot length in minutes: the day's summary (same response, so always current), then getLocations, then the
 * gap between the first two slots. 0 when unknown: then only the backend's `ended` flags are used.
 */
function inferSlotMinutes(summary: LocationSummary, explicit?: number): number {
  if (summary.slotMinutes && summary.slotMinutes > 0) return summary.slotMinutes;
  if (explicit && explicit > 0) return explicit;
  const list = summary.slots ?? [];
  if (list.length >= 2) {
    const diff = toMinutes(list[1].time) - toMinutes(list[0].time);
    if (diff > 0) return diff;
  }
  return 0;
}

/** One schedule per branch in the list: every slot of the day in time order with its bookings. */
export function buildSchedule(data: BookingListData, opts?: BuildScheduleOptions): BranchSchedule[] {
  return data.summary.map(summary => {
    const id = summary.locationId;
    const bookings = data.bookings.filter(b => b.locationId === id);
    const blocks = data.blocked.filter(b => b.locationId === id);
    const dayBlock = blocks.find(b => b.wholeDay) ?? null;

    // Slots come from the backend; older deployments without `slots` still show booked times.
    const slots = new Map<string, { label: string; ended: boolean }>();
    (summary.slots ?? []).forEach(s => slots.set(s.time, { label: s.label, ended: !!s.ended }));
    bookings.forEach(b => slots.has(b.slotTime) || slots.set(b.slotTime, { label: b.slotLabel, ended: false }));
    blocks.forEach(b => b.slotTime && !slots.has(b.slotTime) && slots.set(b.slotTime, { label: b.slotTime, ended: false }));

    const slotMinutes = inferSlotMinutes(summary, opts?.slotMinutesByLoc?.[id]);
    const grid = new Set((summary.slots ?? []).map(s => s.time));

    const rows = [...slots.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([time, meta]) => {
        const here = bookings.filter(b => b.slotTime === time);
        const clientEnded =
          opts?.today !== undefined && opts?.nowMin !== undefined
            ? isSlotEnded(time, slotMinutes, data.date, opts.today, opts.nowMin)
            : false;
        return {
          time,
          label: meta.label,
          ended: meta.ended || clientEnded,
          offGrid: grid.size > 0 && !grid.has(time),
          block: dayBlock ?? blocks.find(b => b.slotTime === time) ?? null,
          occupants: here.filter(b => OCCUPYING.includes(b.status)),
          waitlist: here.filter(b => b.status === 'Waitlisted').sort((a, b) => (a.waitlistPos ?? 99) - (b.waitlistPos ?? 99)),
          cancelled: here.filter(b => b.status === 'Cancelled'),
        };
      });
    return { summary, dayBlock, rows };
  });
}

/** Status filter values. "active" (default) hides cancelled bookings; "all" shows everything. */
export type StatusFilter = 'active' | 'all' | BookingFullStatus;

export interface Filters {
  status: StatusFilter;
  query: string;
}

export const isFiltering = (f: Filters) => f.status !== 'active' || f.query.trim() !== '';

export function matchesFilters(b: AdminBooking, f: Filters) {
  const statusOk = f.status === 'active' ? b.status !== 'Cancelled' : f.status === 'all' ? true : b.status === f.status;
  if (!statusOk) return false;
  const q = f.query.trim().toLowerCase();
  if (!q) return true;
  const digits = q.replace(/\D/g, '');
  return (
    b.name.toLowerCase().includes(q) ||
    b.bookingId.toLowerCase().includes(q) ||
    (digits.length >= 3 && b.phone.includes(digits))
  );
}
