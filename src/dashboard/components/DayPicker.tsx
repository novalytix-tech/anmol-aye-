import React from 'react';
import { useDashboard } from '../admin';
import { addDays, closedWeekdays, dayLabel, isClosedDate, MAX_DAYS_AHEAD, nextOpenDate, weekdayName } from '../dates';
import type { ClinicLocation } from '../../types';
import { inputClass } from './FormFields';

/** Weekday numbers a branch is closed on, from getLocations (empty if unknown) */
export const closedFor = (locations: ClinicLocation[], locationId: string) =>
  closedWeekdays(locations.find(l => l.id === locationId)?.closedDays);

/** The date if the branch is open that day, else its next open day */
export const openDateFor = (locations: ClinicLocation[], locationId: string, date: string) =>
  nextOpenDate(date, closedFor(locations, locationId));

interface DayPickerProps {
  id: string;
  value: string;
  onChange: (date: string) => void;
  locationId: string;
  error?: string;
  describedBy?: string;
}

/**
 * Today to 30 days ahead, as a select. The branch's weekly closed days are listed but disabled,
 * e.g. "Sun, 6 Dec (closed on Sundays)".
 */
export const DayPicker: React.FC<DayPickerProps> = ({ id, value, onChange, locationId, error, describedBy }) => {
  const { today, locations } = useDashboard();
  const closed = closedFor(locations, locationId);
  const days = Array.from({ length: MAX_DAYS_AHEAD + 1 }, (_, i) => addDays(today, i));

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
        const prefix = i === 0 ? 'Today · ' : i === 1 ? 'Tomorrow · ' : '';
        return (
          <option key={d} value={d} disabled={isClosed}>
            {prefix}
            {dayLabel(d)}
            {isClosed ? ` (closed on ${weekdayName(d)}s)` : ''}
          </option>
        );
      })}
    </select>
  );
};
