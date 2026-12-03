import React from 'react';
import type { BookingFullStatus } from '../../types';
import { useRT } from '../i18n';

/** Status colours: blue, yellow (needs attention), green (done) and grey (red is kept for errors and Cancel buttons) */
const TONE: Record<BookingFullStatus, string> = {
  Confirmed: 'bg-blue-soft text-blue border-blue/30',
  Waitlisted: 'bg-yellow-bg text-navy border-yellow-dark border-dashed',
  Cancelled: 'bg-slate-100 text-slate-600 border-slate-300 line-through',
  Arrived: 'bg-yellow text-navy border-yellow-dark',
  Completed: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  NoShow: 'bg-white text-slate-700 border-slate-400 border-dashed',
};

export const StatusBadge: React.FC<{ status: BookingFullStatus; waitlistPos?: number | null }> = ({ status, waitlistPos }) => {
  const { status: label } = useRT();
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[11px] font-semibold whitespace-nowrap ${TONE[status]}`}>
      {label(status)}
      {status === 'Waitlisted' && waitlistPos ? ` #${waitlistPos}` : ''}
    </span>
  );
};

/** Reception must not charge these patients: website booking made during an offer (e.g. FREE_CHECKUP_DEC). */
export const useOfferLabel = () => {
  const { t } = useRT();
  return (tag?: string | null) => (!tag ? '' : tag.startsWith('FREE_CHECKUP') ? t('badges.offerFree') : tag);
};

/** A booking time from before the slot length changed (e.g. 11:15 after a switch to 10 minutes). It can be moved as usual. */
export const OldTimeBadge: React.FC = () => {
  const { t } = useRT();
  return (
    <span
      title={t('badges.oldTimeTip')}
      className="inline-flex items-center px-1.5 py-px rounded-full border border-line bg-page text-muted text-[10px] font-semibold uppercase tracking-wide whitespace-nowrap"
    >
      {t('badges.oldTime')}
    </span>
  );
};

export const OfferBadge: React.FC<{ offer?: string | null }> = ({ offer }) => {
  const { t } = useRT();
  const offerLabel = useOfferLabel();
  return offer ? (
    <span
      title={t('badges.offerTip')}
      className="inline-flex items-center px-2 py-0.5 rounded-full border border-yellow-dark bg-yellow text-navy text-[11px] font-semibold whitespace-nowrap"
    >
      {offerLabel(offer)}
    </span>
  ) : null;
};
