import React from 'react';
import { CalendarClock, CheckCircle2, XCircle } from 'lucide-react';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { messageLink } from '../messages';
import type { AdminBooking } from '../../types';
import { Modal } from './Modal';
import { StatusBadge } from './StatusBadge';

interface AffectedBookingsDialogProps {
  /** What was blocked, e.g. "Hemlata Clinic, Kidwai Nagar · Wed, 2 Dec, 6:15 PM" */
  blockedLabel: string;
  items: AdminBooking[];
  /** Bookings already dealt with in this dialog: "Rescheduled" or "Cancelled" */
  handled: Record<string, string>;
  onReschedule: (b: AdminBooking) => void;
  onCancel: (b: AdminBooking) => void;
  onClose: () => void;
}

/** Shown after blocking when patients were already booked in the blocked range. */
export const AffectedBookingsDialog: React.FC<AffectedBookingsDialogProps> = ({ blockedLabel, items, handled, onReschedule, onCancel, onClose }) => (
  <Modal
    title={`${items.length} patient${items.length === 1 ? '' : 's'} already booked`}
    onClose={onClose}
    size="lg"
    footer={
      <div className="flex justify-end">
        <button type="button" onClick={onClose} className="btn-secondary">
          Done
        </button>
      </div>
    }
  >
    <p className="text-sm text-charcoal mb-3">
      You blocked <strong>{blockedLabel}</strong>. These bookings are still active. Message each patient and move or cancel their booking.
    </p>
    <ul className="space-y-2">
      {items.map(b => {
        const done = handled[b.bookingId];
        return (
          <li key={b.bookingId} className="p-3 rounded-lg border border-warm-border bg-white">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="font-semibold text-navy text-sm">
                  {b.name} · {b.phone}
                </div>
                <div className="text-xs text-steel">
                  {b.dateLabel}, {b.slotLabel} · <span className="font-mono">{b.bookingId}</span>
                </div>
              </div>
              {done ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> {done}
                </span>
              ) : (
                <StatusBadge status={b.status} waitlistPos={b.waitlistPos} />
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <a href={messageLink('cancelled', b)} target="_blank" rel="noopener noreferrer" className="btn-chip" aria-label={`WhatsApp cancellation message to ${b.name}`}>
                <WhatsAppIcon variant="brand" className="w-4 h-4" /> Cancelled message
              </a>
              {!done && (
                <>
                  <button type="button" onClick={() => onReschedule(b)} className="btn-chip" aria-label={`Reschedule ${b.name}`}>
                    <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" /> Reschedule
                  </button>
                  <button type="button" onClick={() => onCancel(b)} className="btn-chip-danger" aria-label={`Cancel booking for ${b.name}`}>
                    <XCircle className="w-3.5 h-3.5" aria-hidden="true" /> Cancel booking
                  </button>
                </>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  </Modal>
);
