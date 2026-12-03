import React, { useId, useState } from 'react';
import { CheckCheck, ChevronDown, Clock, Loader2, MapPin, Phone, Undo2, UserCheck } from 'lucide-react';
import type { AdminBooking } from '../../types';
import { MoreActionsMenu, ReasonText, useBookingActions, useSourceLabel, type PrimaryAction } from './BookingActions';
import { useRT } from '../i18n';
import { OfferBadge, StatusBadge } from './StatusBadge';
import { WhatsAppMenu } from './WhatsAppMenu';

interface BookingCardProps {
  booking: AdminBooking;
  slotFree?: boolean;
  /** Appointment time shown on the card (the slot's label) */
  timeLabel?: string;
}

/** Colour of the card's left edge by status: yellow = needs attention, green = done */
const EDGE: Record<AdminBooking['status'], string> = {
  Confirmed: 'border-l-blue',
  Waitlisted: 'border-l-yellow-dark',
  Arrived: 'border-l-yellow-dark',
  Completed: 'border-l-emerald-500',
  NoShow: 'border-l-slate-400',
  Cancelled: 'border-l-slate-300',
};

const PRIMARY_STYLE: Record<PrimaryAction['kind'], string> = {
  arrive: 'bg-blue border-blue text-white hover:bg-blue-2',
  complete: 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700',
  confirm: 'bg-blue border-blue text-white hover:bg-blue-2',
  undo: 'bg-white border-line text-ink hover:border-blue',
};
const PRIMARY_ICON: Record<PrimaryAction['kind'], React.ElementType> = {
  arrive: UserCheck,
  complete: CheckCheck,
  confirm: UserCheck,
  undo: Undo2,
};

const actionBtn =
  'inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-lg border text-[13px] font-semibold whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue/40 disabled:opacity-60 disabled:cursor-not-allowed';

/**
 * One booking as a card (under 1024px, instead of the table). Name, status, Booking ID, then time,
 * mobile and clinic; one row of quick actions (only the next step valid for the status, Call, Details,
 * WhatsApp; the "⋯" beside the status holds no-show / edit / move / undo / cancel). Details opens the reason, notes and source in place.
 */
export const BookingCard: React.FC<BookingCardProps> = ({ booking: b, slotFree = false, timeLabel }) => {
  const { t, clinicArea, clinicName } = useRT();
  const sourceLabel = useSourceLabel();
  const { primary, menuItems, isBusy } = useBookingActions(b, slotFree);
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const waitlisted = b.status === 'Waitlisted';
  const PrimaryIcon = primary ? PRIMARY_ICON[primary.kind] : null;

  return (
    <div
      className={`rounded-xl border border-line border-l-4 ${EDGE[b.status]} ${
        waitlisted ? 'ml-3 bg-yellow-bg/60' : b.status === 'Arrived' ? 'bg-yellow-bg/40' : 'bg-white'
      } ${b.status === 'Cancelled' ? 'opacity-60' : ''}`}
      aria-busy={isBusy}
    >
      <div className="p-3">
        {/* Name + status */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="font-semibold text-ink text-[15px] leading-snug break-words">
              {b.name}
              {b.age !== null && <span className="font-normal text-muted text-[13px]"> · {t('schedule.age', { age: b.age })}</span>}
            </div>
            <div className="mt-0.5 font-mono text-xs text-body select-all">{b.bookingId}</div>
          </div>
          <div className="flex items-start gap-1.5 shrink-0">
            <div className="flex flex-col items-end gap-1 pt-1">
              <StatusBadge status={b.status} waitlistPos={b.waitlistPos} />
              <OfferBadge offer={b.offer} />
            </div>
            <MoreActionsMenu
              bookingName={b.name}
              items={menuItems}
              disabled={isBusy}
              className="inline-flex items-center justify-center w-9 h-9 -mr-1 rounded-lg text-body hover:bg-page hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-blue/40 disabled:opacity-50"
            />
          </div>
        </div>

        {/* Time · mobile · clinic */}
        <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[13px]">
          {timeLabel && (
            <span className="inline-flex items-center gap-1.5 font-semibold text-navy min-w-0">
              <Clock className="w-4 h-4 text-blue shrink-0" aria-hidden="true" />
              <span className="truncate">{timeLabel}</span>
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 text-body min-w-0">
            <Phone className="w-4 h-4 text-blue shrink-0" aria-hidden="true" />
            <span className="truncate">{b.phone}</span>
          </span>
          <span className="col-span-2 inline-flex items-center gap-1.5 text-body min-w-0">
            <MapPin className="w-4 h-4 text-blue shrink-0" aria-hidden="true" />
            <span className="truncate">{clinicArea(b.locationId)}</span>
            {waitlisted && b.waitlistPos ? (
              <span className="ml-1 font-semibold text-[#7A4B12]">· {t('schedule.waitlistPos', { pos: b.waitlistPos })}</span>
            ) : null}
          </span>
        </div>

        {b.reason && (
          <p className="mt-1.5 text-[13px] text-body line-clamp-1">
            <span className="font-semibold text-navy">{t('schedule.reason')}:</span> {b.reason}
          </p>
        )}

        {/* Quick actions */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {primary && PrimaryIcon && (
            <button
              type="button"
              disabled={isBusy}
              onClick={primary.onClick}
              aria-label={primary.ariaLabel}
              className={`${actionBtn} flex-1 min-w-0 max-w-[14rem] ${PRIMARY_STYLE[primary.kind]}`}
            >
              {isBusy ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <PrimaryIcon className="w-4 h-4" aria-hidden="true" />}
              <span className="truncate">{primary.kind === 'complete' ? t('card.markCompleted') : primary.label}</span>
            </button>
          )}
          {!primary && isBusy && <Loader2 className="w-4 h-4 animate-spin text-blue" aria-label={t('actions.saving')} />}
          <a
            href={`tel:+91${b.phone}`}
            aria-label={t('schedule.callAria', { name: b.name })}
            className={`${actionBtn} bg-white border-line text-ink hover:border-blue`}
          >
            <Phone className="w-4 h-4 text-blue" aria-hidden="true" />
            {t('card.call')}
          </a>
          <WhatsAppMenu booking={b} buttonClassName={`${actionBtn} !px-2.5 !gap-1 bg-white border-line text-ink hover:border-blue`} />
          <button
            type="button"
            onClick={() => setOpen(o => !o)}
            aria-expanded={open}
            aria-controls={detailsId}
            aria-label={open ? t('card.hideDetails') : t('card.details')}
            className={`${actionBtn} !px-2.5 bg-white border-line text-[#6B4A2B] hover:border-blue`}
          >
            <span className="hidden min-[400px]:inline">{open ? t('card.hideDetails') : t('card.details')}</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      {open && (
        <dl id={detailsId} className="px-3 pb-3 pt-2.5 border-t border-line/70 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-[13px]">
          <dt className="font-semibold text-navy">{t('schedule.reason')}</dt>
          <dd className="text-body min-w-0">
            <ReasonText text={b.reason} limit={200} />
          </dd>
          <dt className="font-semibold text-navy">{t('card.notes')}</dt>
          <dd className="text-body min-w-0">
            <ReasonText text={b.notes} limit={200} />
          </dd>
          <dt className="font-semibold text-navy">{t('card.source')}</dt>
          <dd className="text-body">{sourceLabel(b.source)}</dd>
          <dt className="font-semibold text-navy">{t('card.clinic')}</dt>
          <dd className="text-body min-w-0">{clinicName(b.locationId)}</dd>
        </dl>
      )}
    </div>
  );
};
