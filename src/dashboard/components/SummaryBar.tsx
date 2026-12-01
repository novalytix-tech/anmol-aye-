import React from 'react';
import type { LocationSummary } from '../../types';

/** The selected branch's counts for the date: one compact row (a 4×2 grid on phones). */
export const SummaryBar: React.FC<{ summary: LocationSummary }> = ({ summary: s }) => {
  const stats: [string, number, string][] = [
    ['Total', s.totalSlots, 'text-navy'],
    ['Confirmed', s.counts.Confirmed, 'text-teal-dark'],
    ['Waitlisted', s.counts.Waitlisted, 'text-amber-700'],
    ['Arrived', s.counts.Arrived, 'text-violet-700'],
    ['Completed', s.counts.Completed, 'text-emerald-700'],
    ['No-show', s.counts.NoShow, 'text-red-700'],
    ['Free', s.freeSlots, 'text-emerald-700'],
    ['Blocked', s.blockedSlots, 'text-steel'],
  ];
  return (
    <section
      aria-label={`Summary for ${s.locationName}`}
      className="bg-white rounded-xl border border-warm-border shadow-subtle px-3 sm:px-4 py-2.5 print:hidden"
    >
      <dl className="grid grid-cols-4 lg:grid-cols-8 gap-x-3 gap-y-2.5">
        {stats.map(([label, value, tone]) => (
          <div key={label} className="min-w-0 lg:border-l lg:first:border-l-0 lg:border-warm-border lg:pl-3 lg:first:pl-0">
            <dt className="text-[10px] sm:text-[11px] uppercase tracking-normal sm:tracking-wide text-steel leading-tight truncate">{label}</dt>
            <dd className={`font-display font-bold text-lg leading-tight ${tone}`}>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
