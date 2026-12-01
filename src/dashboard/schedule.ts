import type { AdminBooking, BlockedEntry, BookingFullStatus, BookingListData, LocationSummary } from '../types';

/** Statuses that hold a slot's single seat (same rule as the backend) */
export const OCCUPYING: BookingFullStatus[] = ['Confirmed', 'Arrived', 'Completed', 'NoShow'];

export interface SlotRow {
  time: string;
  label: string;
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

/** One schedule per branch in the list: every slot of the day in time order with its bookings. */
export function buildSchedule(data: BookingListData): BranchSchedule[] {
  return data.summary.map(summary => {
    const id = summary.locationId;
    const bookings = data.bookings.filter(b => b.locationId === id);
    const blocks = data.blocked.filter(b => b.locationId === id);
    const dayBlock = blocks.find(b => b.wholeDay) ?? null;

    // Slots come from the backend; older deployments without `slots` still show booked times.
    const slots = new Map<string, string>();
    (summary.slots ?? []).forEach(s => slots.set(s.time, s.label));
    bookings.forEach(b => slots.has(b.slotTime) || slots.set(b.slotTime, b.slotLabel));
    blocks.forEach(b => b.slotTime && !slots.has(b.slotTime) && slots.set(b.slotTime, b.slotTime));

    const rows = [...slots.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([time, label]) => {
        const here = bookings.filter(b => b.slotTime === time);
        return {
          time,
          label,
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
