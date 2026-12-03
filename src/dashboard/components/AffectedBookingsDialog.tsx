import React from 'react';
import { Trans } from 'react-i18next';
import { CalendarClock, CheckCircle2, XCircle } from 'lucide-react';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { useRT } from '../i18n';
import { useMessages } from '../messages';
import type { AdminBooking } from '../../types';
import { Modal } from './Modal';
import { StatusBadge } from './StatusBadge';

interface AffectedBookingsDialogProps {
  /** What was blocked, e.g. "Hemlata Clinic, Kidwai Nagar · Wed, 2 Dec, 6:15 PM" */
  blockedLabel: string;
  items: AdminBooking[];
  /** Bookings already dealt with in this dialog */
  handled: Record<string, 'rescheduled' | 'cancelled'>;
  onReschedule: (b: AdminBooking) => void;
  onCancel: (b: AdminBooking) => void;
  onClose: () => void;
}

/** Shown after blocking when patients were already booked in the blocked range. */
export const AffectedBookingsDialog: React.FC<AffectedBookingsDialogProps> = ({ blockedLabel, items, handled, onReschedule, onCancel, onClose }) => {
  const { t, fmtDate } = useRT();
  const messages = useMessages();
  return (
  <Modal
    title={t('affected.title', { count: items.length })}
    onClose={onClose}
    size="lg"
    footer={
      <div className="flex justify-end">
        <button type="button" onClick={onClose} className="btn-secondary">
          {t('affected.done')}
        </button>
      </div>
    }
  >
    <p className="text-sm text-body mb-3">
      <Trans t={t} i18nKey="affected.intro" values={{ what: blockedLabel }} components={{ b: <strong /> }} />
    </p>
    <ul className="space-y-2">
      {items.map(b => {
        const done = handled[b.bookingId];
        return (
          <li key={b.bookingId} className="p-3 rounded-lg border border-line bg-white">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="font-semibold text-ink text-sm">
                  {b.name} · {b.phone}
                </div>
                <div className="text-xs text-muted">
                  {fmtDate(b.date)}, {b.slotLabel} · <span className="font-mono">{b.bookingId}</span>
                </div>
              </div>
              {done ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> {t(`affected.${done}`)}
                </span>
              ) : (
                <StatusBadge status={b.status} waitlistPos={b.waitlistPos} />
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <a
                href={messages.link('cancelled', b)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-chip"
                aria-label={t('affected.cancelledMsgAria', { name: b.name })}
              >
                <WhatsAppIcon variant="brand" className="w-4 h-4" /> {t('affected.cancelledMsg')}
              </a>
              {!done && (
                <>
                  <button type="button" onClick={() => onReschedule(b)} className="btn-chip" aria-label={t('affected.rescheduleAria', { name: b.name })}>
                    <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" /> {t('affected.reschedule')}
                  </button>
                  <button type="button" onClick={() => onCancel(b)} className="btn-chip-danger" aria-label={t('affected.cancelAria', { name: b.name })}>
                    <XCircle className="w-3.5 h-3.5" aria-hidden="true" /> {t('affected.cancelBooking')}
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
};
