import type { AvailabilityDay, AvailabilitySlot } from '../types';

/** How a slot can be picked: a normal booking, joining its waitlist, or not at all. */
export type SlotMode = 'book' | 'waitlist' | null;

export const slotMode = (slot: AvailabilitySlot): SlotMode => {
  if (slot.status === 'available') return 'book';
  if (slot.status === 'full' && slot.waitlistOpen) return 'waitlist';
  return null;
};

/** Screen-reader reason for a slot that cannot be picked. */
export const unavailableReason = (slot: AvailabilitySlot): string => {
  switch (slot.status) {
    case 'past':
      return 'online booking for this time has closed';
    case 'blocked':
      return 'the clinic is not taking appointments at this time';
    case 'full':
      return 'fully booked and the waitlist is full';
    default:
      return 'not available';
  }
};

/** Short visible tag under the time for slots that cannot be picked. */
export const unavailableTag = (slot: AvailabilitySlot): string =>
  slot.status === 'past' ? 'Closed' : slot.status === 'blocked' ? 'Unavailable' : 'Full';

export const bookableCount = (day: AvailabilityDay) => day.slots.filter(s => slotMode(s) !== null).length;

/** First day with anything bookable, else the first day. */
export const firstBookableDay = (days: AvailabilityDay[]) => days.find(d => bookableCount(d) > 0) ?? days[0];
