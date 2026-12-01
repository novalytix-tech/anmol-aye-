import React from 'react';
import { Loader2, RefreshCw, Search } from 'lucide-react';
import { addDays, clockTime, MAX_DAYS_AHEAD } from '../dates';
import type { StatusFilter } from '../schedule';
import type { ClinicLocation } from '../../types';

interface FiltersProps {
  today: string;
  date: string;
  onDate: (date: string) => void;
  locations: ClinicLocation[];
  branch: string;
  onBranch: (id: string) => void;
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
  const { today, date } = props;
  const quick: [string, string][] = [
    ['Today', today],
    ['Tomorrow', addDays(today, 1)],
    ['Day after', addDays(today, 2)],
  ];
  return (
    <div className="bg-white rounded-xl border border-warm-border shadow-subtle p-3 space-y-3 print:hidden">
      <div className="flex flex-wrap items-end gap-2">
        <div role="group" aria-label="Date" className="flex gap-1.5">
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
          <span className="sr-only">Pick any date</span>
          <input
            type="date"
            value={date}
            max={addDays(today, MAX_DAYS_AHEAD)}
            onChange={e => e.target.value && props.onDate(e.target.value)}
            className={selectClass}
          />
        </label>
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

      <div className="grid grid-cols-2 lg:grid-cols-[12rem_12rem_1fr] gap-2">
        <label>
          <span className="sr-only">Branch</span>
          <select value={props.branch} onChange={e => props.onBranch(e.target.value)} className={selectClass} aria-label="Branch">
            <option value="all">All branches</option>
            {props.locations.map(l => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </label>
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
        <label className="relative col-span-2 lg:col-span-1">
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
