import React from 'react';
import { Phone } from 'lucide-react';
import type { AdminBooking } from '../../types';
import { BookingActions, ReasonText, SOURCE_LABEL } from './BookingActions';
import { OfferBadge, StatusBadge } from './StatusBadge';

interface BookingCardProps {
  booking: AdminBooking;
  slotFree?: boolean;
}

/** One booking as a card, used under 1024px instead of the table. */
export const BookingCard: React.FC<BookingCardProps> = ({ booking: b, slotFree = false }) => {
  const waitlisted = b.status === 'Waitlisted';
  return (
    <div
      className={`p-3 rounded-lg border ${
        waitlisted ? 'ml-3 border-yellow-dark/50 bg-yellow-bg border-l-4 border-l-yellow-dark' : 'border-line bg-white'
      } ${b.status === 'Cancelled' ? 'opacity-60' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-semibold text-ink text-sm">
            {b.name}
            {b.age !== null && <span className="font-normal text-muted"> · {b.age}y</span>}
          </div>
          <div className="text-xs text-muted mt-0.5">
            <span className="font-mono text-body select-all">{b.bookingId}</span> · {SOURCE_LABEL[b.source] ?? b.source}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <StatusBadge status={b.status} waitlistPos={b.waitlistPos} />
          <OfferBadge offer={b.offer} />
        </div>
      </div>
      <a href={`tel:+91${b.phone}`} className="mt-1.5 inline-flex items-center gap-1 text-sm text-ink">
        <Phone className="w-3.5 h-3.5 text-blue" aria-hidden="true" />
        {b.phone}
      </a>
      {b.reason && (
        <p className="mt-1 text-xs text-body">
          <ReasonText text={b.reason} limit={90} />
        </p>
      )}
      {b.notes && (
        <p className="mt-1 text-xs text-body italic">
          Note: <ReasonText text={b.notes} limit={60} />
        </p>
      )}
      <div className="mt-2">
        <BookingActions booking={b} slotFree={slotFree} />
      </div>
    </div>
  );
};
