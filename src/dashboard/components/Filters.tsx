import React from 'react';
import { Eye, Loader2, RefreshCw, Search } from 'lucide-react';
import { addDays } from '../dates';
import { useRT } from '../i18n';
import type { StatusFilter } from '../schedule';
import type { BookingFullStatus } from '../../types';

interface FiltersProps {
  today: string;
  /** Today plus the next open days (quick buttons) */
  quickDates: string[];
  /** Last selectable date: the end of the booking window. Past dates stay selectable for viewing. */
  maxDate: string;
  /** Viewing a past date */
  viewOnly: boolean;
  date: string;
  onDate: (date: string) => void;
  status: StatusFilter;
  onStatus: (s: StatusFilter) => void;
  query: string;
  onQuery: (q: string) => void;
  onRefresh: () => void;
  refreshing: boolean;
  lastUpdated: Date | null;
}

const STATUSES: BookingFullStatus[] = ['Confirmed', 'Waitlisted', 'Arrived', 'Completed', 'NoShow', 'Cancelled'];

const control =
  'w-full h-11 lg:h-10 px-3 rounded-lg border border-line bg-white text-sm text-ink focus:outline-none focus:ring-2 focus:ring-blue/30 focus:border-blue';

/**
 * Date shortcuts, date picker, refresh, status and search.
 * Phones: shortcuts as an even grid, then full-width rows. Tablet: logical wrapped rows. Desktop: two compact rows.
 */
export const Filters: React.FC<FiltersProps> = props => {
  const { t, fmtDate, fmtClock, status: statusLabel } = useRT();
  const { today, date, maxDate } = props;
  const quick: [string, string][] = props.quickDates.map(d => [
    d === today ? t('filters.today') : d === addDays(today, 1) ? t('filters.tomorrow') : fmtDate(d),
    d,
  ]);
  const options: [StatusFilter, string][] = [
    ['active', t('filters.active')],
    ...STATUSES.map(s => [s, statusLabel(s)] as [StatusFilter, string]),
    ['all', t('filters.all')],
  ];
  return (
    <div className="bg-white rounded-xl border border-line shadow-subtle p-2.5 sm:p-3 space-y-2 sm:space-y-2.5 print:hidden">
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label={t('filters.date')}
          className="grid grid-cols-2 min-[360px]:grid-cols-4 gap-1.5 w-full md:w-auto md:flex md:flex-wrap"
        >
          {quick.map(([label, d]) => (
            <button
              key={d}
              type="button"
              aria-pressed={date === d}
              onClick={() => props.onDate(d)}
              className={`min-h-[42px] lg:min-h-[40px] px-1 sm:px-3 rounded-lg border text-[13px] sm:text-sm font-semibold whitespace-nowrap overflow-hidden text-ellipsis transition-colors ${
                date === d ? 'bg-blue border-blue text-white' : 'bg-white border-line text-ink hover:border-blue'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="flex-1 min-w-[8.5rem] md:max-w-[13rem]">
          <span className="sr-only">{t('filters.pickDate')}</span>
          <input
            type="date"
            value={date}
            max={maxDate}
            onChange={e => e.target.value && e.target.value <= maxDate && props.onDate(e.target.value)}
            className={control}
          />
        </label>
        <button
          type="button"
          onClick={props.onRefresh}
          disabled={props.refreshing}
          className="btn-secondary !h-11 lg:!h-10"
          aria-label={t('filters.refreshAria')}
          title={t('filters.refreshAria')}
        >
          {props.refreshing ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <RefreshCw className="w-4 h-4" aria-hidden="true" />}
          <span className="hidden sm:inline">{t('filters.refresh')}</span>
        </button>
        <span className="ml-auto text-[11px] sm:text-xs text-muted whitespace-nowrap" aria-live="polite">
          {props.lastUpdated ? t('filters.updated', { time: fmtClock(props.lastUpdated) }) : ''}
        </span>
      </div>

      {props.viewOnly && (
        <p className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-page border border-line text-xs font-semibold text-body">
          <Eye className="w-3.5 h-3.5" aria-hidden="true" /> {t('filters.viewOnly')}
        </p>
      )}

      <div className="grid grid-cols-1 min-[360px]:grid-cols-[minmax(0,9.5rem)_1fr] md:grid-cols-[14rem_1fr] gap-2">
        <label>
          <span className="sr-only">{t('filters.status')}</span>
          <select
            value={props.status}
            onChange={e => props.onStatus(e.target.value as StatusFilter)}
            className={control}
            aria-label={t('filters.status')}
          >
            {options.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="relative">
          <span className="sr-only">{t('filters.search')}</span>
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            value={props.query}
            onChange={e => props.onQuery(e.target.value)}
            placeholder={t('filters.searchPlaceholder')}
            className={`${control} pl-9`}
          />
        </label>
      </div>
    </div>
  );
};
