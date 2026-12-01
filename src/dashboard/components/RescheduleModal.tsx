import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useDashboard } from '../admin';
import { isSlotError, NO_ERRORS, toFormErrors, type FormErrors } from '../errors';
import type { AdminBooking, BookingChange } from '../../types';
import { bookingWindowFor, DayPicker, windowDateFor } from './DayPicker';
import { ErrorBox, Field, inputClass } from './FormFields';
import { Modal } from './Modal';
import { SlotChooser, type SlotChoice } from './SlotChooser';

interface RescheduleModalProps {
  booking: AdminBooking;
  onClose: () => void;
  onDone: (result: BookingChange) => void;
}

/** Move a confirmed or waitlisted booking into a free slot (any branch, today to 30 days ahead). */
export const RescheduleModal: React.FC<RescheduleModalProps> = ({ booking, onClose, onDone }) => {
  const { admin, locations, today, daysAhead, locationName } = useDashboard();
  // Only the next open days can be booked (same window as the public site).
  const inWindow = (loc: string, d: string) => windowDateFor(bookingWindowFor(locations, loc, today, daysAhead), d);
  const [locationId, setLocationId] = useState(booking.locationId);
  const [date, setDate] = useState(() => inWindow(booking.locationId, booking.date));
  const [choice, setChoice] = useState<SlotChoice | null>(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FormErrors>(NO_ERRORS);
  const [reloadKey, setReloadKey] = useState(0);

  const changeWhere = (loc: string, d: string) => {
    setLocationId(loc);
    setDate(inWindow(loc, d)); // never land on a closed day or outside the booking window
    setChoice(null);
    setErrors(NO_ERRORS);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (!choice) {
      setErrors({ fields: { slotTime: 'Choose a free slot.' } });
      return;
    }
    setSaving(true);
    setErrors(NO_ERRORS);
    const res = await admin.reschedule({ bookingId: booking.bookingId, date, slotTime: choice.time, locationId });
    setSaving(false);
    if (res.ok) {
      onDone(res);
      return;
    }
    if (res.code === 'AUTH') return;
    const errs = toFormErrors(res);
    setErrors(errs);
    if (isSlotError(errs)) {
      setChoice(null);
      setReloadKey(k => k + 1);
    }
  };

  return (
    <Modal
      title={`Reschedule ${booking.name}`}
      onClose={onClose}
      footer={
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Close
          </button>
          <button type="submit" form="reschedule-form" disabled={saving} className="btn-primary">
            {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            {choice ? `Move to ${choice.label}` : 'Move booking'}
          </button>
        </div>
      }
    >
      <form id="reschedule-form" onSubmit={submit} noValidate className="space-y-3">
        <div className="p-3 rounded-lg bg-warm-card text-sm">
          <div className="font-semibold text-navy">
            {booking.name} · {booking.phone}
          </div>
          <div className="text-xs text-steel mt-0.5">
            Now: {locationName(booking.locationId)}, {booking.dateLabel} at {booking.slotLabel} ·{' '}
            <span className="font-mono">{booking.bookingId}</span>
          </div>
        </div>
        {errors.patient && <ErrorBox>{errors.patient}</ErrorBox>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field id="rs-branch" label="Branch" error={errors.fields.locationId}>
            {(d, inv) => (
              <select id="rs-branch" value={locationId} onChange={e => changeWhere(e.target.value, date)} aria-describedby={d} aria-invalid={inv} className={inputClass(errors.fields.locationId)}>
                {locations.map(l => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field id="rs-date" label="Date" required error={errors.fields.date}>
            {d => (
              <DayPicker id="rs-date" mode="booking" value={date} onChange={v => changeWhere(locationId, v)} locationId={locationId} error={errors.fields.date} describedBy={d} />
            )}
          </Field>
        </div>

        <SlotChooser
          locationId={locationId}
          date={date}
          mode="reschedule"
          value={choice}
          onChange={c => {
            setChoice(c);
            setErrors(prev => ({ ...prev, fields: { ...prev.fields, slotTime: undefined } }));
          }}
          currentBookingId={booking.bookingId}
          error={errors.fields.slotTime}
          reloadKey={reloadKey}
          label="New time (free slots)"
        />
        {errors.general && <ErrorBox>{errors.general}</ErrorBox>}
      </form>
    </Modal>
  );
};
