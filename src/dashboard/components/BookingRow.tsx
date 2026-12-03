import React from 'react';
import type { AdminBooking } from '../../types';
import { BookingActions, ReasonText, useSourceLabel } from './BookingActions';
import { useRT } from '../i18n';
import { OfferBadge, OldTimeBadge, StatusBadge } from './StatusBadge';

interface BookingRowProps {
  booking: AdminBooking;
  /** Slot label, shown on the first row of a slot */
  timeLabel?: string;
  /** True when the slot is free (used for waitlisted "Confirm" action) */
  slotFree?: boolean;
  /** The slot is not on the current grid: show "Old time" under the time */
  oldTime?: boolean;
}

/** One booking as a desktop table row (1024px+). Waitlist entries are indented under their slot. */
export const BookingRow: React.FC<BookingRowProps> = ({ booking: b, timeLabel, slotFree = false, oldTime = false }) => {
  const { t } = useRT();
  const sourceLabel = useSourceLabel();
  const waitlisted = b.status === 'Waitlisted';
  const faded = b.status === 'Cancelled';
  return (
    <tr className={`align-top ${faded ? 'opacity-60' : ''} ${waitlisted ? 'bg-yellow-bg' : ''}`}>
      <td className="py-2.5 pl-3 pr-2 whitespace-nowrap text-sm">
        {timeLabel && <span className="font-semibold text-ink">{timeLabel}</span>}
        {timeLabel && oldTime && (
          <span className="block mt-0.5">
            <OldTimeBadge />
          </span>
        )}
        {waitlisted && (
          <span className={`block text-xs text-navy ${timeLabel ? 'mt-0.5' : 'pl-3'}`} aria-label={t('schedule.waitlistPosAria', { pos: b.waitlistPos })}>
            ↳ {t('schedule.waitlistPos', { pos: b.waitlistPos })}
          </span>
        )}
      </td>
      <td className={`py-2.5 px-2 text-sm min-w-0 break-words ${waitlisted ? 'pl-5' : ''}`}>
        <div className="font-semibold text-ink">
          {b.name}
          {b.age !== null && <span className="font-normal text-muted"> · {t('schedule.age', { age: b.age })}</span>}
        </div>
        <div className="text-xs text-muted mt-0.5">
          <span className="font-mono tracking-wide text-body select-all">{b.bookingId}</span>
          <span className="mx-1">·</span>
          {sourceLabel(b.source)}
        </div>
        {b.notes && (
          <div className="text-xs text-body italic mt-0.5">
            {t('schedule.note')} <ReasonText text={b.notes} limit={60} />
          </div>
        )}
      </td>
      <td className="py-2.5 px-2 text-sm whitespace-nowrap">
        <a href={`tel:+91${b.phone}`} aria-label={t('schedule.callAria', { name: b.name })} className="text-ink hover:text-blue underline-offset-2 hover:underline">
          {b.phone}
        </a>
      </td>
      <td className="py-2.5 px-2 text-sm text-body min-w-0 break-words">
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
