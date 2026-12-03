import React, { useEffect, useId, useMemo, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { useDashboard } from '../admin';
import { buildSchedule, type SlotRow } from '../schedule';
import type { BookingListData } from '../../types';
import { ErrorText, labelClass } from './FormFields';

export interface SlotChoice {
  time: string;
  label: string;
  /** Joining the slot's waitlist (walk-in into a booked slot) */
  waitlist: boolean;
}

interface SlotChooserProps {
  locationId: string;
  date: string;
  /** reschedule: free slots only. walkin: free, or a booked slot's waitlist. block: any slot not already blocked. */
  mode: 'reschedule' | 'walkin' | 'block';
  value: SlotChoice | null;
  onChange: (choice: SlotChoice | null) => void;
  /** The booking being rescheduled, so its own slot shows as "Current" */
  currentBookingId?: string;
  error?: string;
  /** Change this number to reload the slots (e.g. after a slot error) */
  reloadKey?: number;
  label?: string;
}

type Option = { row: SlotRow; selectable: false; tag: string } | { row: SlotRow; selectable: true; waitlist: boolean; tag?: string };

/** Live slots for one branch and date, read from listBookings (reception rules, any date). */
export const SlotChooser: React.FC<SlotChooserProps> = ({
  locationId,
  date,
  mode,
  value,
  onChange,
  currentBookingId,
  error,
  reloadKey = 0,
  label = 'Time slot',
}) => {
  const { admin, waitlistCap, locations, today, nowMin } = useDashboard();
  const [listData, setListData] = useState<BookingListData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const labelId = useId();
  const errorId = useId();

  useEffect(() => {
    if (!locationId || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setListData(null);
      return;
    }
    let cancelled = false;
    setListData(null);
    setLoadError(null);
    admin.listBookings({ date, locationId }).then(res => {
      if (cancelled) return;
      if (!res.ok) {
        setLoadError(res.error);
        return;
      }
      setListData(res);
    });
    return () => {
      cancelled = true;
    };
  }, [admin, locationId, date, reloadKey, retry]);

  const slotMinutesByLoc = useMemo(() => {
    const map: Record<string, number> = {};
    locations.forEach(l => {
      if (l.slotMinutes > 0) map[l.id] = l.slotMinutes;
    });
    return map;
  }, [locations]);

  const schedule = useMemo(() => {
    if (!listData) return null;
    return buildSchedule(listData, { today, nowMin, slotMinutesByLoc }).find(s => s.summary.locationId === locationId) ?? null;
  }, [listData, locationId, today, nowMin, slotMinutesByLoc]);

  const closedDay = schedule?.summary.closed ? schedule.summary.closedDay ?? 'this day' : null;
  const rows = listData ? (schedule?.summary.closed ? [] : schedule?.rows ?? []) : null;

  // Walk-in and reschedule hide ended slots on today. Old-grid times (offGrid) are never offered: the backend
  // only takes the current SlotMinutes grid.
  const options: Option[] = useMemo(() => {
    return (rows ?? [])
      .filter(row => !row.offGrid && (mode === 'block' || !row.ended))
      .map(row => {
        const occupant = row.occupants[0];
        if (row.block) return { row, selectable: false, tag: 'Blocked' };
        if (mode === 'block') return { row, selectable: true, waitlist: false, tag: occupant ? 'Booked' : undefined };
        if (!occupant) return { row, selectable: true, waitlist: false };
        if (mode === 'reschedule') return { row, selectable: false, tag: occupant.bookingId === currentBookingId ? 'Current' : 'Booked' };
        if (row.waitlist.length < waitlistCap) {
          return { row, selectable: true, waitlist: true, tag: `Waitlist ${row.waitlist.length}/${waitlistCap}` };
        }
        return { row, selectable: false, tag: 'Full' };
      });
  }, [rows, mode, currentBookingId, waitlistCap]);

  // Drop a selection that is no longer offered after a reload or minute rollover.
  useEffect(() => {
    if (!value || !rows) return;
    const still = options.find(o => o.row.time === value.time);
    if (!still || !still.selectable || still.waitlist !== value.waitlist) onChange(null);
  }, [rows, options]);

  const anySelectable = options.some(o => o.selectable);

  return (
    <div role="group" aria-labelledby={labelId} aria-describedby={error ? errorId : undefined} aria-busy={rows === null && !loadError}>
      <span id={labelId} className={labelClass}>
        {label} <span className="text-blue">*</span>
      </span>

      {!/^\d{4}-\d{2}-\d{2}$/.test(date) ? (
        <p className="text-sm text-muted">Choose a date first.</p>
      ) : loadError ? (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 flex flex-wrap items-center gap-2">
          <AlertCircle className="w-4 h-4" aria-hidden="true" />
          <span className="flex-1">{loadError}</span>
          <button type="button" onClick={() => setRetry(n => n + 1)} className="btn-chip">
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" /> Retry
          </button>
        </div>
      ) : rows === null ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5" aria-hidden="true">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="h-11 rounded-lg bg-muted/15 animate-pulse" />
          ))}
        </div>
      ) : closedDay ? (
        <p className="text-sm text-muted">The clinic is closed on {closedDay}s. Choose another date.</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted">No slots are set up for this branch.</p>
      ) : options.length === 0 ? (
        <p className="text-sm text-muted">Today&apos;s slots are already over. Try another date or branch.</p>
      ) : (
        <>
          {!anySelectable && <p className="mb-2 text-sm text-muted">No free slots on this date. Try another date or branch.</p>}
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
            {options.map(o => {
              const selected = !!value && o.selectable && value.time === o.row.time && value.waitlist === o.waitlist;
              if (!o.selectable) {
                return (
                  <button
                    key={o.row.time}
                    type="button"
                    aria-disabled="true"
                    aria-pressed={false}
                    aria-label={`${o.row.label}, unavailable: ${o.tag.toLowerCase()}`}
                    onClick={e => e.preventDefault()}
                    className="h-11 rounded-lg border border-line bg-muted/10 text-muted cursor-not-allowed leading-tight"
                  >
                    <span className="block text-xs font-medium">{o.row.label}</span>
                    <span className="block text-[10px]">{o.tag}</span>
                  </button>
                );
              }
              return (
                <button
                  key={o.row.time}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`${o.row.label}${o.waitlist ? `, booked, add to waitlist (${o.row.waitlist.length} waiting)` : o.tag ? `, ${o.tag.toLowerCase()}` : ', free'}`}
                  onClick={() => onChange({ time: o.row.time, label: o.row.label, waitlist: o.waitlist })}
                  className={`h-11 rounded-lg border leading-tight transition-colors ${
                    selected
                      ? o.waitlist
                        ? 'bg-navy border-navy text-white'
                        : 'bg-blue border-blue text-white'
                      : o.waitlist
                      ? 'border-dashed border-yellow-dark bg-yellow-bg text-navy hover:bg-yellow/40'
                      : 'border-line bg-white text-ink hover:border-blue'
                  }`}
                >
                  <span className="block text-xs font-semibold">{o.row.label}</span>
                  {o.tag && <span className="block text-[10px] opacity-90">{o.tag}</span>}
                </button>
              );
            })}
          </div>
        </>
      )}
      {error && <ErrorText id={errorId}>{error}</ErrorText>}
    </div>
  );
};
