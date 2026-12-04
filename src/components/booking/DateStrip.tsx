import React from 'react';
import { AlertCircle, CalendarDays, Phone, RefreshCw } from 'lucide-react';
import type { ApiError, AvailabilityData } from '../../types';
import { bookableCount } from '../../lib/slots';
import { apiErrorMessage } from '../../lib/apiErrors';
import { useLang } from '../../lib/i18n';
import { useLocationsData } from '../../lib/schedule';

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
 * Compact week calendar: month and year, then today and the next six days under their weekday names
 * (worked out live, never hard-coded; a window that runs into the next month or year names both).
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
  const start = data?.days.find(d => d.isToday)?.date ?? todayInIndia();
  const dates = Array.from({ length: DAYS_SHOWN }, (_, i) => addDays(start, i));

  const closedNames = (locations?.locations.find(l => l.id === locationId)?.closedDays ?? []).map(d => d.trim().toLowerCase());
  // Sunday: the clinics are closed (always red and never selectable); plus this clinic's own closed days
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

  // "December 2026", or "December 2026 – January 2027" when the week runs into the next month
  const monthOf = (d: string) => formatDate(d, { month: 'long', year: 'numeric' });
  const heading = monthOf(dates[0]) === monthOf(dates[DAYS_SHOWN - 1]) ? monthOf(dates[0]) : `${monthOf(dates[0])} – ${monthOf(dates[DAYS_SHOWN - 1])}`;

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
    <div className="bk-glass rounded-2xl overflow-hidden">
      {/* Month and year */}
      <div className="relative flex items-center gap-2.5 px-3.5 py-2.5 bg-gradient-to-r from-[#FFF9EE] via-white/80 to-white/40">
        <span className="grid place-items-center w-7 h-7 rounded-lg bg-[#FBEFD5] text-[#9A6B12]" aria-hidden="true">
          <CalendarDays className="w-4 h-4" strokeWidth={2.2} />
        </span>
        <p className="text-[16px] font-bold tracking-tight text-navy" aria-hidden="true">
          {heading}
        </p>
        {/* Champagne hairline */}
        <span className="absolute left-3.5 right-3.5 bottom-0 h-px bg-gradient-to-r from-[#D9A441]/70 via-[#D9A441]/25 to-transparent" aria-hidden="true" />
      </div>

      <div role="group" aria-labelledby={labelId} className="grid grid-cols-7">
        {cells.map(c => {
          const weekday = formatDate(c.date, { weekday: 'short' });
          const sunday = weekdayOf(c.date) === 0;
          return (
            <div key={c.date} className="flex flex-col items-stretch min-w-0">
              {/* Weekday label */}
              <span
                className={`py-1.5 text-center text-[12px] sm:text-[13px] font-bold uppercase tracking-wide bg-[#EAF3FF]/70 border-b border-[#DCE7F5] truncate ${
                  sunday || c.state === 'closed' ? 'text-[#B42318]' : 'text-[#3A4D6B]'
                }`}
                aria-hidden="true"
              >
                {weekday}
              </span>
              <button
                type="button"
                disabled={c.state === 'closed' || c.state === 'unavailable'}
                aria-pressed={c.state === 'selected'}
                aria-label={ariaFor(c)}
                onClick={() => onSelect(c.date)}
                className={`bk-ease group flex flex-col items-center justify-center gap-1 pt-2.5 pb-1.5 min-h-[60px] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1769E8]/50 ${
                  c.state === 'closed' ? 'bg-[#FCEFEE]/80 cursor-not-allowed' : c.state === 'unavailable' ? 'bg-[#F2F4F8]/80 cursor-not-allowed' : 'hover:bg-[#EAF3FF]/60'
                }`}
              >
                <span
                  className={`bk-ease grid place-items-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border text-[17px] sm:text-[18px] font-bold tabular-nums ${
                    c.state === 'selected'
                      ? 'bk-fill bk-settle'
                      : c.state === 'closed'
                      ? 'border-transparent text-[#B42318] line-through decoration-2'
                      : c.state === 'unavailable'
                      ? 'border-transparent text-[#6B7A90]'
                      : `bg-white/90 text-navy group-hover:bg-white group-hover:border-[#1769E8]/50 ${
                          c.isToday ? 'border-[#D9A441] ring-2 ring-[#D9A441]/35' : 'border-[#D6E2F2]'
                        }`
                  }`}
                >
                  {formatDate(c.date, { day: 'numeric' })}
                </span>
                {/* Small bar under the chosen date: marked by shape as well as colour */}
                <span
                  className={`bk-ease block h-[3px] rounded-full ${c.state === 'selected' ? 'w-4 bg-[#1769E8]' : 'w-0 bg-transparent'}`}
                  aria-hidden="true"
                />
                {!data && status === 'loading' && <span className="block h-1.5 w-6 rounded bg-[#E5EAF1] animate-pulse" aria-hidden="true" />}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
