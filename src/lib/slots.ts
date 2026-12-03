import type { AvailabilityDay, AvailabilitySlot } from '../types';

/** How a slot can be picked: a normal booking, joining its waitlist, or not at all. */
export type SlotMode = 'book' | 'waitlist' | null;

export const slotMode = (slot: AvailabilitySlot): SlotMode => {
  if (slot.status === 'available') return 'book';
  if (slot.status === 'full' && slot.waitlistOpen) return 'waitlist';
  return null;
};

export const bookableCount = (day: AvailabilityDay) => day.slots.filter(s => slotMode(s) !== null).length;

/** First day with anything bookable, else the first day. */
export const firstBookableDay = (days: AvailabilityDay[]) => days.find(d => bookableCount(d) > 0) ?? days[0];
