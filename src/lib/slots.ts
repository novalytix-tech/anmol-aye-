import type { TFunction } from 'i18next';
import type { AvailabilityDay, AvailabilitySlot } from '../types';

/** How a slot can be picked: a normal booking, joining its waitlist, or not at all. */
export type SlotMode = 'book' | 'waitlist' | null;

export const slotMode = (slot: AvailabilitySlot): SlotMode => {
  if (slot.status === 'available') return 'book';
  if (slot.status === 'full' && slot.waitlistOpen) return 'waitlist';
  return null;
};

/** Screen-reader label for a slot that cannot be picked, e.g. "11:15 AM, fully booked and the waitlist is full". */
export const unavailableLabel = (slot: AvailabilitySlot, t: TFunction): string => {
  const time = slot.label;
  switch (slot.status) {
    case 'past':
      return t('booking.slots.aria.past', { time });
    case 'blocked':
      return t('booking.slots.aria.blocked', { time });
    case 'full':
      return t('booking.slots.aria.full', { time });
    default:
      return t('booking.slots.aria.unavailable', { time });
  }
};

/** Short visible tag under the time for slots that cannot be picked. */
export const unavailableTag = (slot: AvailabilitySlot, t: TFunction): string =>
  slot.status === 'past'
    ? t('booking.slots.tag.past')
    : slot.status === 'blocked'
    ? t('booking.slots.tag.blocked')
    : t('booking.slots.tag.full');

export const bookableCount = (day: AvailabilityDay) => day.slots.filter(s => slotMode(s) !== null).length;

/** First day with anything bookable, else the first day. */
export const firstBookableDay = (days: AvailabilityDay[]) => days.find(d => bookableCount(d) > 0) ?? days[0];
