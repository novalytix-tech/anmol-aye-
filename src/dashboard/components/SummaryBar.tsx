import React from 'react';
import type { LocationSummary } from '../../types';
import { useRT } from '../i18n';

/**
 * The selected clinic's counts for the date (values unchanged). Phones: compact tinted tiles, 4 per row
 * (2 below 360px). One row of 8 plain columns from 1024px.
 */
export const SummaryBar: React.FC<{ summary: LocationSummary }> = ({ summary: s }) => {
  const { t, clinicName } = useRT();
  // [label, value, number colour, phone tile background]
  const stats: [string, number, string, string][] = [
    [t('summary.total'), s.totalSlots, 'text-navy', 'bg-page/70'],
    [t('summary.confirmed'), s.counts.Confirmed, 'text-blue', 'bg-blue-soft'],
    [t('summary.waitlisted'), s.counts.Waitlisted, 'text-[#7A4B12]', 'bg-yellow-bg'],
    [t('summary.arrived'), s.counts.Arrived, 'text-navy', 'bg-yellow/30'],
    [t('summary.completed'), s.counts.Completed, 'text-emerald-700', 'bg-emerald-50'],
    [t('summary.noShow'), s.counts.NoShow, 'text-slate-600', 'bg-slate-50'],
    [t('summary.free'), s.freeSlots, 'text-blue', 'bg-white border border-blue/20'],
    [t('summary.blocked'), s.blockedSlots, 'text-muted', 'bg-slate-50'],
  ];
  return (
    <section
      aria-label={t('summary.aria', { clinic: clinicName(s.locationId, s.locationName) })}
      className="bg-white rounded-xl border border-line shadow-subtle p-2 sm:p-3 print:hidden"
    >
      <dl className="grid grid-cols-2 min-[360px]:grid-cols-4 lg:grid-cols-8 gap-1.5 sm:gap-2">
        {stats.map(([label, value, tone, tile], i) => (
          <div
            key={i}
            className={`min-w-0 flex flex-col-reverse lg:flex-col justify-end lg:justify-start rounded-lg px-2 py-1.5 sm:px-3 sm:py-2 text-center lg:text-left ${tile} lg:bg-transparent lg:border-0 lg:rounded-none lg:py-1 lg:border-l lg:first:border-l-0 lg:border-line`}
          >
            <dt className="text-[11px] sm:text-xs font-medium text-body leading-tight lg:truncate break-words" title={label}>
              {label}
            </dt>
            <dd className={`font-display font-bold text-lg sm:text-xl leading-tight tabular-nums ${tone}`}>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
