import React from 'react';
import { Eye, Loader2, RefreshCw, Search } from 'lucide-react';
import { addDays, clockTime, dayLabel } from '../dates';
import type { StatusFilter } from '../schedule';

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

const STATUS_OPTIONS: [StatusFilter, string][] = [
  ['active', 'All (hide cancelled)'],
  ['Confirmed', 'Confirmed'],
  ['Waitlisted', 'Waitlisted'],
  ['Arrived', 'Arrived'],
  ['Completed', 'Completed'],
  ['NoShow', 'No-show'],
  ['Cancelled', 'Cancelled'],
  ['all', 'Everything'],
];

const selectClass =
  'w-full px-2.5 py-2 rounded-lg border border-steel-border bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal';

export const Filters: React.FC<FiltersProps> = props => {
  const { today, date, maxDate } = props;
  const quick: [string, string][] = props.quickDates.map(d => [
    d === today ? 'Today' : d === addDays(today, 1) ? 'Tomorrow' : dayLabel(d),
    d,
  ]);
  return (
    <div className="bg-white rounded-xl border border-warm-border shadow-subtle p-3 space-y-3 print:hidden">
      <div className="flex flex-wrap items-end gap-2">
        <div role="group" aria-label="Date" className="flex flex-wrap gap-1.5">
          {quick.map(([label, d]) => (
            <button
              key={label}
              type="button"
              aria-pressed={date === d}
              onClick={() => props.onDate(d)}
              className={`px-3 py-2 rounded-lg border text-sm font-semibold transition-colors ${
                date === d ? 'bg-teal border-teal text-white' : 'bg-white border-steel-border text-navy hover:border-teal'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="flex-1 min-w-[9.5rem] max-w-[12rem]">
          <span className="sr-only">Pick a date (past dates are view only)</span>
          <input
            type="date"
            value={date}
            max={maxDate}
            onChange={e => e.target.value && e.target.value <= maxDate && props.onDate(e.target.value)}
            className={selectClass}
          />
        </label>
        {props.viewOnly && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-steel-subtle border border-steel-border text-xs font-semibold text-charcoal-muted">
            <Eye className="w-3.5 h-3.5" aria-hidden="true" /> Past date, view only
          </span>
        )}
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-xs text-steel" aria-live="polite">
            {props.lastUpdated ? `Updated ${clockTime(props.lastUpdated)}` : ''}
          </span>
          <button type="button" onClick={props.onRefresh} disabled={props.refreshing} className="btn-secondary" aria-label="Refresh bookings">
            {props.refreshing ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <RefreshCw className="w-4 h-4" aria-hidden="true" />}
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[12rem_1fr] gap-2">
        <label>
          <span className="sr-only">Status</span>
          <select value={props.status} onChange={e => props.onStatus(e.target.value as StatusFilter)} className={selectClass} aria-label="Status">
            {STATUS_OPTIONS.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="relative">
          <span className="sr-only">Search by name, phone or Booking ID</span>
          <Search className="w-4 h-4 text-steel absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={props.query}
            onChange={e => props.onQuery(e.target.value)}
            placeholder="Search name, phone or Booking ID"
            className={`${selectClass} pl-8`}
          />
        </label>
      </div>
    </div>
  );
};
