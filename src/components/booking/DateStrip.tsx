import React from 'react';
import { AlertCircle, Phone, RefreshCw } from 'lucide-react';
import type { ApiError, AvailabilityData } from '../../types';
import { bookableCount } from '../../lib/slots';
import { apiErrorMessage } from '../../lib/apiErrors';
import { useLang } from '../../lib/i18n';

const DAYS_SHOWN = 7;

/** Today in India (the clinics' and the booking backend's calendar), "yyyy-MM-dd" */
const todayInIndia = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

const addDays = (ymd: string, n: number) => {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n, 12)).toISOString().slice(0, 10);
};

interface DateStripProps {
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

/**
 * Today and the next six calendar days, worked out live (never hard-coded). A day can be picked only when
 * the backend lists it with something bookable (closed days and days beyond the booking window are
 * greyed out). Open-slot counts appear only once real availability has loaded.
 * Phones: one scrolling row. From 640px: seven equal columns.
 */
export const DateStrip: React.FC<DateStripProps> = ({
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
  // The backend's "today" wins when it is known (same calendar as its slots)
  const start = data?.days.find(d => d.isToday)?.date ?? todayInIndia();
  const dates = Array.from({ length: DAYS_SHOWN }, (_, i) => addDays(start, i));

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

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className="-mx-4 px-4 sm:mx-0 sm:px-0 flex sm:grid sm:grid-cols-7 gap-2 overflow-x-auto sm:overflow-visible snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {dates.map(date => {
        const day = data?.days.find(d => d.date === date);
        const bookable = day ? bookableCount(day) : 0;
        const open = day ? day.slots.filter(s => s.status === 'available').length : 0;
        const disabled = !data || bookable === 0;
        const selected = date === selectedDate && !disabled;
        const isToday = date === start;
        return (
          <button
            key={date}
            type="button"
            disabled={disabled}
            aria-pressed={selected}
            onClick={() => onSelect(date)}
            aria-label={`${formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })}${
              data ? ` – ${bookable > 0 ? (open > 0 ? t('booking.slots.openCount', { count: open }) : t('booking.slots.waitlistOnly')) : t('booking.slots.noSlots')}` : ''
            }`}
            className={`snap-start shrink-0 w-[64px] sm:w-auto min-h-[84px] px-1 py-2 rounded-xl border text-center transition-colors ${
              selected
                ? 'bg-blue border-blue text-white'
                : disabled
                ? 'bg-[#F5F8FC] border-[#E5EAF1] text-[#A3AEBF] cursor-not-allowed'
                : 'bg-white border-[#E5EAF1] text-navy hover:border-blue'
            }`}
          >
            <span className={`block text-[12px] font-medium ${selected ? 'text-white' : isToday && !disabled ? 'text-blue' : ''}`}>
              {isToday ? t('booking.slots.today') : formatDate(date, { weekday: 'short' })}
            </span>
            <span className="block text-[22px] font-semibold leading-tight">{formatDate(date, { day: 'numeric' })}</span>
            <span className="block text-[12px]">{formatDate(date, { month: 'short' })}</span>
            {/* Counts only from real availability */}
            {data && !disabled && open > 0 && (
              <span className={`block mt-0.5 text-[11px] font-medium ${selected ? 'text-white/90' : 'text-muted'}`}>
                {t('booking.slots.openCount', { count: open })}
              </span>
            )}
            {!data && status === 'loading' && <span className="block mx-auto mt-1 h-2 w-8 rounded bg-[#E5EAF1] animate-pulse" />}
          </button>
        );
      })}
    </div>
  );
};
