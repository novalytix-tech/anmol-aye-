import React from 'react';
import type { LocationSummary } from '../../types';

/** Per-branch counts for the selected date, straight from listBookings' summary */
export const SummaryCards: React.FC<{ summary: LocationSummary[] }> = ({ summary }) => (
  <div className={`grid gap-3 print:hidden ${summary.length > 1 ? 'lg:grid-cols-2' : ''}`}>
    {summary.map(s => {
      const stats: [string, number, string][] = [
        ['Total slots', s.totalSlots, 'text-navy'],
        ['Confirmed', s.counts.Confirmed, 'text-teal-dark'],
        ['Waitlisted', s.counts.Waitlisted, 'text-amber-700'],
        ['Arrived', s.counts.Arrived, 'text-violet-700'],
        ['Completed', s.counts.Completed, 'text-emerald-700'],
        ['No-show', s.counts.NoShow, 'text-red-700'],
        ['Free slots', s.freeSlots, 'text-emerald-700'],
        ['Blocked', s.blockedSlots, 'text-steel'],
      ];
      return (
        <section key={s.locationId} aria-label={`Summary for ${s.locationName}`} className="bg-white rounded-xl border border-warm-border shadow-subtle p-3 sm:p-4">
          <h2 className="font-display font-bold text-sm text-navy mb-2">{s.locationName}</h2>
          <dl className="grid grid-cols-4 gap-x-2 gap-y-2.5">
            {stats.map(([label, value, tone]) => (
              <div key={label} className="min-w-0">
                <dt className="text-[10px] sm:text-[11px] uppercase tracking-wide text-steel leading-tight">{label}</dt>
                <dd className={`font-display font-bold text-lg sm:text-xl leading-tight ${tone}`}>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      );
    })}
  </div>
);
