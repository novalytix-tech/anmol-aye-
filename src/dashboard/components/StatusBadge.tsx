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

const TONE: Record<BookingFullStatus, string> = {
  Confirmed: 'bg-teal-subtle text-teal-dark border-teal/30',
  Waitlisted: 'bg-amber-50 text-amber-800 border-amber-300',
  Cancelled: 'bg-steel-subtle text-steel border-steel-border line-through',
  Arrived: 'bg-violet-50 text-violet-800 border-violet-200',
  Completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  NoShow: 'bg-red-50 text-red-700 border-red-200',
};

export const StatusBadge: React.FC<{ status: BookingFullStatus; waitlistPos?: number | null }> = ({ status, waitlistPos }) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[11px] font-semibold whitespace-nowrap ${TONE[status]}`}>
    {STATUS_LABEL[status]}
    {status === 'Waitlisted' && waitlistPos ? ` #${waitlistPos}` : ''}
  </span>
);

/** Reception must not charge these patients: website booking made during an offer (e.g. FREE_CHECKUP_DEC). */
export const offerLabel = (tag?: string | null) => (!tag ? '' : tag.startsWith('FREE_CHECKUP') ? 'Free check-up' : tag);

export const OfferBadge: React.FC<{ offer?: string | null }> = ({ offer }) =>
  offer ? (
    <span
      title="Website booking during the offer: do not charge for the check-up"
      className="inline-flex items-center px-2 py-0.5 rounded-full border border-emerald-300 bg-emerald-100 text-emerald-800 text-[11px] font-semibold whitespace-nowrap"
    >
      {offerLabel(offer)}
    </span>
  ) : null;
