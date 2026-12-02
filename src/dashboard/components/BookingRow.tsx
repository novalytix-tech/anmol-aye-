import React from 'react';
import type { AdminBooking } from '../../types';
import { BookingActions, ReasonText, SOURCE_LABEL } from './BookingActions';
import { OfferBadge, StatusBadge } from './StatusBadge';

interface BookingRowProps {
  booking: AdminBooking;
  /** Slot label, shown on the first row of a slot */
  timeLabel?: string;
  /** True when the slot is free (used for waitlisted "Confirm" action) */
  slotFree?: boolean;
}

/** One booking as a desktop table row (1024px+). Waitlist entries are indented under their slot. */
export const BookingRow: React.FC<BookingRowProps> = ({ booking: b, timeLabel, slotFree = false }) => {
  const waitlisted = b.status === 'Waitlisted';
  const faded = b.status === 'Cancelled';
  return (
    <tr className={`align-top ${faded ? 'opacity-60' : ''} ${waitlisted ? 'bg-amber-50/40' : ''}`}>
      <td className="py-2.5 pl-3 pr-2 whitespace-nowrap text-sm">
        {timeLabel && <span className="font-semibold text-navy">{timeLabel}</span>}
        {waitlisted && (
          <span className={`block text-xs text-amber-800 ${timeLabel ? 'mt-0.5' : 'pl-3'}`} aria-label={`Waitlist position ${b.waitlistPos}`}>
            ↳ Waitlist #{b.waitlistPos}
          </span>
        )}
      </td>
      <td className={`py-2.5 px-2 text-sm min-w-0 break-words ${waitlisted ? 'pl-5' : ''}`}>
        <div className="font-semibold text-navy">
          {b.name}
          {b.age !== null && <span className="font-normal text-steel"> · {b.age}y</span>}
        </div>
        <div className="text-xs text-steel mt-0.5">
          <span className="font-mono tracking-wide text-charcoal-muted select-all">{b.bookingId}</span>
          <span className="mx-1">·</span>
          {SOURCE_LABEL[b.source] ?? b.source}
        </div>
        {b.notes && (
          <div className="text-xs text-charcoal-muted italic mt-0.5">
            Note: <ReasonText text={b.notes} limit={60} />
          </div>
        )}
      </td>
      <td className="py-2.5 px-2 text-sm whitespace-nowrap">
        <a href={`tel:+91${b.phone}`} className="text-navy hover:text-teal underline-offset-2 hover:underline">
          {b.phone}
        </a>
      </td>
      <td className="py-2.5 px-2 text-sm text-charcoal min-w-0 break-words">
        <ReasonText text={b.reason} limit={120} />
      </td>
      <td className="py-2.5 px-2">
        <div className="flex flex-col items-start gap-1">
          <StatusBadge status={b.status} waitlistPos={b.waitlistPos} />
          <OfferBadge offer={b.offer} />
        </div>
      </td>
      <td className="py-2.5 pl-2 pr-3">
        <BookingActions booking={b} slotFree={slotFree} align="end" />
      </td>
    </tr>
  );
};
