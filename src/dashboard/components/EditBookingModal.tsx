import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useDashboard } from '../admin';
import { NO_ERRORS, toFormErrors, type FormErrors } from '../errors';
import type { AdminBooking } from '../../types';
import { ErrorBox, Field, inputClass } from './FormFields';
import { Modal } from './Modal';

interface EditBookingModalProps {
  booking: AdminBooking;
  onClose: () => void;
  onSaved: (booking: AdminBooking) => void;
}

export const EditBookingModal: React.FC<EditBookingModalProps> = ({ booking, onClose, onSaved }) => {
  const { admin } = useDashboard();
  const [name, setName] = useState(booking.name);
  const [phone, setPhone] = useState(booking.phone);
  const [age, setAge] = useState(booking.age === null ? '' : String(booking.age));
  const [reason, setReason] = useState(booking.reason);
  const [notes, setNotes] = useState(booking.notes);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FormErrors>(NO_ERRORS);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setErrors(NO_ERRORS);
    const res = await admin.updateBooking(booking.bookingId, { name, phone, age, reason, notes });
    setSaving(false);
    if (res.ok) onSaved(res.booking);
    else if (res.code !== 'AUTH') setErrors(toFormErrors(res));
  };

  return (
    <Modal
      title={`Edit ${booking.name}`}
      onClose={onClose}
      footer={
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Close
          </button>
          <button type="submit" form="edit-booking-form" disabled={saving} className="btn-primary">
            {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            Save changes
          </button>
        </div>
      }
    >
      <form id="edit-booking-form" onSubmit={submit} noValidate className="space-y-3">
        <p className="text-xs text-steel">
          <span className="font-mono">{booking.bookingId}</span> · {booking.dateLabel}, {booking.slotLabel}
        </p>
        <Field id="edit-name" label="Patient name" required error={errors.fields.name}>
          {(d, inv) => (
            <input id="edit-name" value={name} onChange={e => setName(e.target.value)} autoComplete="off" aria-describedby={d} aria-invalid={inv} className={inputClass(errors.fields.name)} />
          )}
        </Field>
        <Field id="edit-phone" label="Mobile number" required error={errors.fields.phone}>
          {(d, inv) => (
            <input id="edit-phone" type="tel" inputMode="tel" value={phone} onChange={e => setPhone(e.target.value)} aria-describedby={d} aria-invalid={inv} className={inputClass(errors.fields.phone)} />
          )}
        </Field>
        {errors.patient && <ErrorBox>{errors.patient}</ErrorBox>}
        <Field id="edit-age" label="Age" error={errors.fields.age}>
          {(d, inv) => (
            <input id="edit-age" inputMode="numeric" value={age} onChange={e => setAge(e.target.value)} aria-describedby={d} aria-invalid={inv} className={`${inputClass(errors.fields.age)} max-w-[8rem]`} />
          )}
        </Field>
        <Field id="edit-reason" label="Reason for visit" error={errors.fields.reason} hint={`${reason.length}/500`}>
          {(d, inv) => (
            <textarea id="edit-reason" rows={3} maxLength={500} value={reason} onChange={e => setReason(e.target.value)} aria-describedby={d} aria-invalid={inv} className={inputClass(errors.fields.reason)} />
          )}
        </Field>
        <Field id="edit-notes" label="Reception notes" error={errors.fields.notes} hint="Only visible to reception, e.g. -1.75 both eyes">
          {(d, inv) => (
            <textarea id="edit-notes" rows={2} maxLength={500} value={notes} onChange={e => setNotes(e.target.value)} aria-describedby={d} aria-invalid={inv} className={inputClass(errors.fields.notes)} />
          )}
        </Field>
        {errors.general && <ErrorBox>{errors.general}</ErrorBox>}
      </form>
    </Modal>
  );
};
