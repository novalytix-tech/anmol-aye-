import React, { useEffect, useState } from 'react';
import { Ban, CalendarOff, ChevronDown, ChevronUp, Loader2, Plus, Unlock } from 'lucide-react';
import { useActions } from '../actions';
import { isFiltering, matchesFilters, OCCUPYING, type BranchSchedule, type Filters, type SlotRow } from '../schedule';
import type { AdminBooking, BookingListData } from '../../types';
import { BookingCard } from './BookingCard';
import { BookingRow } from './BookingRow';
import { OldTimeBadge, useOfferLabel } from './StatusBadge';
import { useRT } from '../i18n';

interface ScheduleViewProps {
  schedule: BranchSchedule;
  date: string;
  filters: Filters;
  /** Viewing a past day: no "Add here" */
  isPast: boolean;
}

const visible = (row: SlotRow, f: Filters) => ({
  occupants: row.occupants.filter(b => matchesFilters(b, f)),
  waitlist: row.waitlist.filter(b => matchesFilters(b, f)),
  cancelled: row.cancelled.filter(b => matchesFilters(b, f)),
});

/** Every slot of the day for one branch: a table at 1024px+, cards under 1024px. */
export const ScheduleView: React.FC<ScheduleViewProps> = ({ schedule, date, filters, isPast }) => {
  const { t, clinicName, weekday } = useRT();
  const { openWalkIn, unblock, busy, readOnly } = useActions();
  const { summary, dayBlock } = schedule;
  const clinic = clinicName(summary.locationId, summary.locationName);
  const [showEarlier, setShowEarlier] = useState(false);

  useEffect(() => {
    setShowEarlier(false);
  }, [date, summary.locationId]);

  const filtering = isFiltering(filters);
  // Weekly closed day: no free rows or "Add here", but bookings already on this day stay visible.
  const closed = !!summary.closed;

  // An old-grid time (offGrid, e.g. 11:15 after SlotMinutes went to 10) appears only while it has bookings to
  // show (or its own block to remove): it is never offered as "Free / Add here".
  const rows = schedule.rows
    .map(row => ({ row, ...visible(row, filters) }))
    .filter(r => {
      const shown = r.occupants.length + r.waitlist.length + r.cancelled.length > 0;
      if (r.row.offGrid) return shown || (!!r.row.block && !r.row.block.wholeDay && !filtering);
      return !(filtering || closed) || shown;
    });

  const isPastFree = (r: (typeof rows)[number]) =>
    r.row.ended && !r.row.block && r.occupants.length + r.waitlist.length + r.cancelled.length === 0;
  const earlierFreeCount = rows.filter(isPastFree).length;
  const visibleRows = showEarlier || earlierFreeCount === 0 ? rows : rows.filter(r => !isPastFree(r));

  const blockKey = (slot: string | null) => `block:${summary.locationId}|${slot ?? ''}`;

  const unblockButton = (slot: string | null, label: string) =>
    readOnly ? null : (
      <button
        type="button"
        onClick={() => unblock(summary.locationId, date, slot)}
        disabled={!!busy[blockKey(slot)]}
        className="btn-chip"
        aria-label={label}
      >
        {busy[blockKey(slot)] ? <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" /> : <Unlock className="w-3.5 h-3.5" aria-hidden="true" />}
        {t('schedule.unblock')}
      </button>
    );

  /** What an empty slot says: Blocked (with reason), Time over (ended today), or Free (with Add here) */
  const emptySlot = (row: SlotRow) =>
    row.block ? (
      <span className="flex flex-wrap items-center gap-2 text-sm">
        <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
          <Ban className="w-3.5 h-3.5" aria-hidden="true" /> {t(row.block.taken ? 'schedule.unavailable' : 'schedule.blocked')}
        </span>
        {row.block.reason && <span className="text-body">{row.block.reason}</span>}
        {!row.block.wholeDay && !row.block.taken && unblockButton(row.time, t('schedule.unblockSlot', { time: row.label }))}
      </span>
    ) : row.ended ? (
      <span className="text-sm font-medium text-muted">{t('schedule.timeOver')}</span>
    ) : (
      <span className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-blue font-medium">{t('schedule.free')}</span>
        {!isPast && (
          <button
            type="button"
            onClick={() => openWalkIn({ locationId: summary.locationId, date, slotTime: row.time })}
            className="btn-chip"
            aria-label={t('schedule.addAt', { time: row.label })}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" /> {t('schedule.addHere')}
          </button>
        )}
      </span>
    );

  const earlierLabel = t(showEarlier ? 'schedule.hideEarlier' : 'schedule.showEarlier', { count: earlierFreeCount });
  const earlierToggleButton = (
    <button
      type="button"
      onClick={() => setShowEarlier(v => !v)}
      aria-expanded={showEarlier}
      className="w-full flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-muted hover:text-ink hover:bg-page/70 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue"
    >
      {showEarlier ? <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" /> : <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />}
      {earlierLabel}
    </button>
  );

  return (
    <section aria-labelledby={`sched-${summary.locationId}`} className="bg-white rounded-xl border border-line shadow-subtle print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-3 border-b border-line">
        <h2 id={`sched-${summary.locationId}`} className="font-display font-bold text-ink">
          {clinic}
        </h2>
        {filtering && <span className="text-xs text-muted">{t('schedule.filtered')}</span>}
      </div>

      {dayBlock && (
        <div className="flex flex-wrap items-center gap-2 px-3 sm:px-4 py-2.5 bg-slate-100 border-b border-slate-300 text-sm text-slate-800">
          <Ban className="w-4 h-4" aria-hidden="true" />
          <span className="font-semibold">{t('schedule.wholeDayBlocked')}</span>
          {dayBlock.reason && <span>· {dayBlock.reason}</span>}
          {unblockButton(null, t('schedule.unblockDay', { clinic }))}
        </div>
      )}

      {closed && (
        <div role="status" className="flex flex-wrap items-center gap-2 px-3 sm:px-4 py-3 bg-page border-b border-line text-sm text-ink">
          <CalendarOff className="w-4 h-4 text-muted" aria-hidden="true" />
          <span className="font-semibold">{t('schedule.closed', { day: weekday(date) })}</span>
          <span className="text-body">
            {t('schedule.closedText')}
            {rows.length > 0 ? ` ${t('schedule.closedExisting')}` : ''}
          </span>
        </div>
      )}

      {rows.length === 0 ? (
        !closed && (
          <p className="px-4 py-6 text-sm text-muted text-center">
            {filtering ? t('schedule.noMatches') : t('schedule.noSlots')}
          </p>
        )
      ) : (
        <>
          {/* Desktop table (1024px–1920px+) with fixed column widths */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full table-fixed text-left">
              <caption className="sr-only">
                {t('schedule.caption', { clinic })}
              </caption>
              <thead className="bg-page/70 text-[11px] uppercase tracking-wide text-body">
                <tr>
                  <th scope="col" className="py-2 pl-3 pr-2 font-semibold w-[96px]">{t('schedule.time')}</th>
                  <th scope="col" className="py-2 px-2 font-semibold">{t('schedule.patient')}</th>
                  <th scope="col" className="py-2 px-2 font-semibold w-[130px]">{t('schedule.phone')}</th>
                  <th scope="col" className="py-2 px-2 font-semibold">{t('schedule.reason')}</th>
                  <th scope="col" className="py-2 px-2 font-semibold w-[136px]">{t('schedule.status')}</th>
                  <th scope="col" className="py-2 pl-2 pr-3 font-semibold text-right w-[280px]">{t('schedule.actions')}</th>
                </tr>
              </thead>
              {earlierFreeCount > 0 && (
                <tbody className="border-t border-line bg-page/40">
                  <tr>
                    <td colSpan={6} className="p-0">
                      {earlierToggleButton}
                    </td>
                  </tr>
                </tbody>
              )}
              {visibleRows.map(({ row, occupants, waitlist, cancelled }) => {
                const list: AdminBooking[] = [...occupants, ...waitlist, ...cancelled];
                const slotFree = !row.block && !row.ended && !row.offGrid && row.occupants.length === 0;
                return (
                  <tbody key={row.time} className="border-t border-line">
                    {/* Free, ended, or blocked line; a blocked slot keeps it above any bookings so it can be unblocked */}
                    {(list.length === 0 || row.block) && (
                      <tr className={row.block ? 'bg-slate-50' : row.ended ? 'bg-page/40' : ''}>
                        <td className={`py-2.5 pl-3 pr-2 text-sm font-semibold whitespace-nowrap ${row.ended && list.length === 0 && !row.block ? 'text-muted' : 'text-ink'}`}>
                          {row.label}
                          {row.offGrid && (
                            <span className="block mt-0.5">
                              <OldTimeBadge />
                            </span>
                          )}
                        </td>
                        <td colSpan={5} className="py-2 px-2">
                          {emptySlot(row)}
                        </td>
                      </tr>
                    )}
                    {list.map((b, i) => (
                      <BookingRow
                        key={b.bookingId}
                        booking={b}
                        timeLabel={i === 0 && !row.block ? row.label : undefined}
                        oldTime={row.offGrid}
                        slotFree={slotFree}
                      />
                    ))}
                  </tbody>
                );
              })}
            </table>
          </div>

          {/* Mobile & tablet cards (under 1024px) */}
          <ul className="lg:hidden divide-y divide-line">
            {earlierFreeCount > 0 && (
              <li className="bg-page/40">{earlierToggleButton}</li>
            )}
            {visibleRows.map(({ row, occupants, waitlist, cancelled }) => {
              const list = [...occupants, ...waitlist, ...cancelled];
              const slotFree = !row.block && !row.ended && !row.offGrid && row.occupants.length === 0;
              return (
                <li key={row.time} className={`px-3 py-2.5 ${row.ended && list.length === 0 && !row.block ? 'bg-page/40' : ''}`}>
                  {(list.length === 0 || row.block || row.offGrid) && (
                    <div className={`flex flex-wrap items-center justify-between gap-2 min-h-[32px] ${list.length > 0 ? 'mb-1.5' : ''}`}>
                      <span className={`inline-flex items-center gap-1.5 font-semibold text-sm ${row.ended && list.length === 0 && !row.block ? 'text-muted' : 'text-ink'}`}>
                        {row.label}
                        {row.offGrid && <OldTimeBadge />}
                      </span>
                      {(list.length === 0 || row.block) && emptySlot(row)}
                    </div>
                  )}
                  {list.length > 0 && (
                    <div className="space-y-2">
                      {list.map(b => (
                        <BookingCard key={b.bookingId} booking={b} slotFree={slotFree} timeLabel={row.label} />
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
};

/** Plain day list for printing (hidden on screen) */
export const PrintDayList: React.FC<{ data: BookingListData; schedules: BranchSchedule[] }> = ({ data, schedules }) => {
  const { t, clinicName, fmtDate, status } = useRT();
  const offerLabel = useOfferLabel();
  const heads = [t('print.time'), t('print.name'), t('print.phone'), t('print.age'), t('print.reason'), t('print.status')];
  return (
  <div className="hidden print:block text-black">
    {schedules.map(s => {
      const list = s.rows.flatMap(r => [...r.occupants, ...r.waitlist]).filter(b => OCCUPYING.includes(b.status) || b.status === 'Waitlisted');
      return (
        <section key={s.summary.locationId} className="mb-6 break-inside-avoid-page">
          <h2 className="text-lg font-bold">
            {clinicName(s.summary.locationId, s.summary.locationName)} ·{' '}
            {fmtDate(data.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </h2>
          {s.dayBlock && (
            <p className="text-sm">
              {t('print.wholeDayBlocked')}
              {s.dayBlock.reason ? `: ${s.dayBlock.reason}` : ''}
            </p>
          )}
          {list.length === 0 ? (
            <p className="text-sm mt-1">{t('print.noBookings')}</p>
          ) : (
            <table className="w-full mt-2 text-xs border-collapse">
              <thead>
                <tr>
                  {heads.map(h => (
                    <th key={h} className="border border-black/40 px-1.5 py-1 text-left">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list.map(b => (
                  <tr key={b.bookingId} className="break-inside-avoid">
                    <td className="border border-black/40 px-1.5 py-1 whitespace-nowrap">{b.slotLabel}</td>
                    <td className="border border-black/40 px-1.5 py-1">{b.name}</td>
                    <td className="border border-black/40 px-1.5 py-1 whitespace-nowrap">{b.phone}</td>
                    <td className="border border-black/40 px-1.5 py-1">{b.age ?? ''}</td>
                    <td className="border border-black/40 px-1.5 py-1">{b.reason}</td>
                    <td className="border border-black/40 px-1.5 py-1 whitespace-nowrap">
                      {status(b.status)}
                      {b.status === 'Waitlisted' && b.waitlistPos ? ` #${b.waitlistPos}` : ''}
                      {b.offer && <strong className="block">{offerLabel(b.offer)}</strong>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      );
    })}
  </div>
  );
};
