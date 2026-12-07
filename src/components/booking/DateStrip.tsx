import React from 'react';
import { AlertCircle, Phone, RefreshCw } from 'lucide-react';
import type { ApiError, AvailabilityData } from '../../types';
import { bookableCount } from '../../lib/slots';
import { apiErrorMessage } from '../../lib/apiErrors';
import { useLang } from '../../lib/i18n';
import { closedDaysFor, useLocationsData } from '../../lib/schedule';
import type { BranchId } from '../../data/clinicData';

const DAYS_SHOWN = 7;
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Today in India (the clinics' and the booking backend's calendar), "yyyy-MM-dd" */
const todayInIndia = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

const addDays = (ymd: string, n: number) => {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n, 12)).toISOString().slice(0, 10);
};
/** 0 = Sunday, for a calendar date (no time-zone shift) */
const weekdayOf = (ymd: string) => new Date(`${ymd}T12:00:00Z`).getUTCDay();

/** First day of the strip: the backend's "today" when known (same calendar as its slots), else today in India */
export const weekStart = (data: AvailabilityData | null) => data?.days.find(d => d.isToday)?.date ?? todayInIndia();

/** "December 2026", or "December 2026 – January 2027" when the seven days run into the next month */
export const weekHeading = (start: string, formatDate: (d: string, o: Intl.DateTimeFormatOptions) => string) => {
  const monthOf = (d: string) => formatDate(d, { month: 'long', year: 'numeric' });
  const first = monthOf(start);
  const last = monthOf(addDays(start, DAYS_SHOWN - 1));
  return first === last ? first : `${first} – ${last}`;
};

interface DateStripProps {
  /** The clinic shown (its weekly closed days come from the backend's Settings) */
  locationId: string;
  data: AvailabilityData | null;
  status: 'loading' | 'ready' | 'error';
  loadError: ApiError | null;
  onRetry: () => void;
  selectedDate: string;
  onSelect: (date: string) => void;
  callHref: string;
  callLabel: string;
  labelId: string;
}

type DayState = 'selected' | 'open' | 'closed' | 'unavailable';

/**
 * Seven day cards: today and the next six days, each with its weekday, date and free times left (worked out
 * live, never hard-coded; the month and year are in the card heading, see weekHeading).
 * A day can be picked only when the backend lists it with something bookable, so the booking window
 * (DaysAhead) is never extended. Sundays and the clinic's weekly closed days are red and cannot be picked;
 * full or not-yet-open days are grey. There is no navigation to other weeks.
 */
export const DateStrip: React.FC<DateStripProps> = ({
  locationId,
  data,
  status,
  loadError,
  onRetry,
  selectedDate,
  onSelect,
  callHref,
  callLabel,
  labelId,
}) => {
  const { t, formatDate } = useLang();
  const locations = useLocationsData();
  // The backend's "today" wins when it is known (same calendar as its slots)
  const start = weekStart(data);
  const dates = Array.from({ length: DAYS_SHOWN }, (_, i) => addDays(start, i));

  // The clinic's weekly closed days (verified hours plus any the backend adds) are red and never selectable.
  // Sunday is closed at both clinics.
  const closedNames = closedDaysFor(locationId as BranchId, locations).map(d => d.toLowerCase());
  const isClosed = (date: string) => weekdayOf(date) === 0 || closedNames.includes(WEEKDAYS[weekdayOf(date)].toLowerCase());

  if (status === 'error') {
    return (
      <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 space-y-3">
        <p className="flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{loadError ? apiErrorMessage(loadError, t) : t('booking.slots.loadError')}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-red-300 text-red-700 font-semibold text-sm hover:bg-red-100"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            {t('booking.retry')}
          </button>
          <a
            href={callHref}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#E5EAF1] text-navy font-semibold text-sm hover:border-blue"
          >
            <Phone className="w-4 h-4 text-blue" aria-hidden="true" />
            {callLabel}
          </a>
        </div>
      </div>
    );
  }

  const cells = dates.map(date => {
    const day = data?.days.find(d => d.date === date);
    const bookable = day ? bookableCount(day) : 0;
    const open = day ? day.slots.filter(s => s.status === 'available').length : 0;
    const closed = isClosed(date);
    const selectable = !!data && !closed && bookable > 0;
    const state: DayState = closed ? 'closed' : !selectable ? 'unavailable' : date === selectedDate ? 'selected' : 'open';
    return { date, bookable, open, state, isToday: date === start, inWindow: !!day };
  });

  const ariaFor = (c: (typeof cells)[number]) => {
    const name = formatDate(c.date, { weekday: 'long', day: 'numeric', month: 'long' });
    if (c.state === 'closed') return `${name} – ${t('booking.calendar.closedAria')}`;
    if (!data) return name;
    if (c.state === 'unavailable') return `${name} – ${c.inWindow ? t('booking.slots.noSlots') : t('booking.calendar.notOpenAria')}`;
    return `${name} – ${c.open > 0 ? t('booking.slots.openCount', { count: c.open }) : t('booking.slots.waitlistOnly')}`;
  };

  return (
    <div role="group" aria-labelledby={labelId} className="grid grid-cols-7 gap-1 min-[390px]:gap-1.5 sm:gap-2">
      {cells.map(c => {
        const selected = c.state === 'selected';
        return (
          <button
            key={c.date}
            type="button"
            disabled={c.state === 'closed' || c.state === 'unavailable'}
            aria-pressed={selected}
            aria-label={ariaFor(c)}
            onClick={() => onSelect(c.date)}
            className={`bk-ease bk-spot flex flex-col items-center justify-start min-h-[84px] sm:min-h-[90px] px-0.5 pt-2 pb-1.5 rounded-xl sm:rounded-2xl border text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769E8]/50 focus-visible:ring-offset-1 ${
              selected
                ? 'bk-fill bk-settle'
                : c.state === 'closed'
                ? 'bg-[#FDEEEC] border-[#F3C5BF] text-[#B42318] cursor-not-allowed'
                : c.state === 'unavailable'
                ? 'bg-[#F2F4F8] border-[#E4E9F0] text-[#6B7A90] cursor-not-allowed'
                : 'bg-[#EEF4FF] border-[#C9DAF3] text-navy hover:border-[#1769E8]/60 hover:bg-[#E6EFFF]'
            }`}
          >
            <span
              className={`text-[11px] sm:text-[12px] font-bold uppercase tracking-wide leading-none truncate max-w-full ${
                selected ? 'text-white/90' : c.state === 'open' ? 'text-[#3A5A8C]' : ''
              }`}
              aria-hidden="true"
            >
              {formatDate(c.date, { weekday: 'short' })}
            </span>
            <span className="mt-1.5 text-[20px] sm:text-[24px] font-bold tabular-nums leading-none" aria-hidden="true">
              {formatDate(c.date, { day: 'numeric' })}
            </span>
            {/* Free times left that day, straight from the backend (waitlist places are not counted) */}
            <span className="mt-auto pt-1 flex flex-wrap justify-center gap-x-[3px] text-[10px] sm:text-[11.5px] font-semibold leading-tight" aria-hidden="true">
              {c.state === 'closed' ? (
                t('booking.calendar.closed')
              ) : data && c.inWindow ? (
                c.open > 0 ? (
                  <>
                    <span className={`tabular-nums font-bold ${selected ? 'text-white' : c.open <= 3 ? 'text-[#8A5A00]' : 'text-[#3A5A8C]'}`}>{c.open}</span>
                    <span className={selected ? 'text-white/90' : 'text-[#4A5B75]'}>{t('booking.calendar.leftWord')}</span>
                  </>
                ) : (
                  <span className={selected ? 'text-white/90' : ''}>{t('booking.calendar.full')}</span>
                )
              ) : !data && status === 'loading' ? (
                <span className="block h-1.5 w-6 rounded bg-[#DCE5F2] animate-pulse" />
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
};
