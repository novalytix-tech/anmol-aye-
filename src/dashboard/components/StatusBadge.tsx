import React from 'react';
import type { BookingFullStatus } from '../../types';

export const STATUS_LABEL: Record<BookingFullStatus, string> = {
  Confirmed: 'Confirmed',
  Waitlisted: 'Waitlisted',
  Cancelled: 'Cancelled',
  Arrived: 'Arrived',
  Completed: 'Completed',
  NoShow: 'No-show',
};

/** Status colours: blue, navy, yellow and grey only (red is kept for errors and Cancel buttons) */
const TONE: Record<BookingFullStatus, string> = {
  Confirmed: 'bg-blue-soft text-blue border-blue/30',
  Waitlisted: 'bg-yellow-bg text-navy border-yellow-dark border-dashed',
  Cancelled: 'bg-slate-100 text-slate-600 border-slate-300 line-through',
  Arrived: 'bg-yellow text-navy border-yellow-dark',
  Completed: 'bg-navy text-white border-navy',
  NoShow: 'bg-white text-slate-700 border-slate-400 border-dashed',
};

export const StatusBadge: React.FC<{ status: BookingFullStatus; waitlistPos?: number | null }> = ({ status, waitlistPos }) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[11px] font-semibold whitespace-nowrap ${TONE[status]}`}>
    {STATUS_LABEL[status]}
    {status === 'Waitlisted' && waitlistPos ? ` #${waitlistPos}` : ''}
  </span>
);

/** Reception must not charge these patients: website booking made during an offer (e.g. FREE_CHECKUP_DEC). */
export const offerLabel = (tag?: string | null) => (!tag ? '' : tag.startsWith('FREE_CHECKUP') ? 'Free check-up' : tag);

/** A booking time from before the slot length changed (e.g. 11:15 after a switch to 10 minutes). It can be moved as usual. */
export const OldTimeBadge: React.FC = () => (
  <span
    title="Booked before the slot length changed. This time is no longer offered; use Move to put it on a current slot if needed."
    className="inline-flex items-center px-1.5 py-px rounded-full border border-line bg-page text-muted text-[10px] font-semibold uppercase tracking-wide whitespace-nowrap"
  >
    Old time
  </span>
);

export const OfferBadge: React.FC<{ offer?: string | null }> = ({ offer }) =>
  offer ? (
    <span
      title="Website booking during the offer: do not charge for the check-up"
      className="inline-flex items-center px-2 py-0.5 rounded-full border border-yellow-dark bg-yellow text-navy text-[11px] font-semibold whitespace-nowrap"
    >
      {offerLabel(offer)}
    </span>
  ) : null;
