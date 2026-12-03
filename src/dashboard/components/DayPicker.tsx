import React from 'react';
import { useDashboard } from '../admin';
import { addDays, closedWeekdays, isClosedDate, MAX_DAYS_AHEAD, nextOpenDate, openWindow } from '../dates';
import { useRT } from '../i18n';
import type { ClinicLocation } from '../../types';
import { inputClass } from './FormFields';

/** Weekday numbers a branch is closed on, from getLocations (empty if unknown) */
export const closedFor = (locations: ClinicLocation[], locationId: string) =>
  closedWeekdays(locations.find(l => l.id === locationId)?.closedDays);

/** Block mode: the date if the branch is open that day, else its next open day */
export const openDateFor = (locations: ClinicLocation[], locationId: string, date: string) =>
  nextOpenDate(date, closedFor(locations, locationId));

/** The branch's booking window: today plus the next open days (as the backend allows) */
export const bookingWindowFor = (locations: ClinicLocation[], locationId: string, today: string, daysAhead: number) =>
  openWindow(today, closedFor(locations, locationId), daysAhead);

/** Booking mode: the date if it is in the window, else the first window date after it, else the first one */
export const windowDateFor = (window: string[], date: string) =>
  window.includes(date) ? date : window.find(d => d > date) ?? window[0] ?? date;

interface DayPickerProps {
  id: string;
  value: string;
  onChange: (date: string) => void;
  locationId: string;
  /** booking: only the open-day window is selectable (walk-in, reschedule). block: today to +30 days. */
  mode: 'booking' | 'block';
  error?: string;
  describedBy?: string;
}

/**
 * A date select. Dates that cannot be used are still listed but disabled, with the reason:
 * "Sun, 6 Dec (closed on Sundays)" or "Thu, 4 Dec (not open for booking yet)".
 */
export const DayPicker: React.FC<DayPickerProps> = ({ id, value, onChange, locationId, mode, error, describedBy }) => {
  const { today, locations, daysAhead } = useDashboard();
  const { t, fmtDate, weekday } = useRT();
  const closed = closedFor(locations, locationId);
  const window = mode === 'booking' ? openWindow(today, closed, daysAhead) : null;
  // Booking mode lists two weeks so the next few unavailable days are visible too.
  const count = mode === 'booking' ? 14 : MAX_DAYS_AHEAD + 1;
  const days = Array.from({ length: count }, (_, i) => addDays(today, i));

  return (
    <select
      id={id}
      value={value}
      onChange={e => onChange(e.target.value)}
      aria-describedby={describedBy}
      aria-invalid={!!error}
      className={inputClass(error)}
    >
      {days.map((d, i) => {
        const isClosed = isClosedDate(d, closed);
        const outside = !isClosed && !!window && !window.includes(d);
        const prefix = i === 0 ? `${t('dayPicker.today')} · ` : i === 1 ? `${t('dayPicker.tomorrow')} · ` : '';
        const why = isClosed ? ` (${t('dayPicker.closedOn', { day: weekday(d) })})` : outside ? ` (${t('dayPicker.notOpen')})` : '';
        return (
          <option key={d} value={d} disabled={isClosed || outside}>
            {prefix}
            {fmtDate(d)}
            {why}
          </option>
        );
      })}
    </select>
  );
};
