import React, { useState } from 'react';
import { Loader2, PhoneCall, UserRound } from 'lucide-react';
import { useDashboard } from '../admin';
import type { WalkInPreset } from '../actions';
import { isSlotError, NO_ERRORS, toFormErrors, type FormErrors } from '../errors';
import type { BookingResult, WalkInPayload } from '../../types';
import { bookingWindowFor, DayPicker, windowDateFor } from './DayPicker';
import { ErrorBox, Field, inputClass, labelClass } from './FormFields';
import { Modal } from './Modal';
import { SlotChooser, type SlotChoice } from './SlotChooser';

interface WalkInModalProps {
  preset?: WalkInPreset;
  defaultLocationId: string;
  onClose: () => void;
  onDone: (result: BookingResult, payload: WalkInPayload) => void;
}

/** Reception booking: a walk-in at the desk or a booking taken over the phone. */
export const WalkInModal: React.FC<WalkInModalProps> = ({ preset, defaultLocationId, onClose, onDone }) => {
  const { admin, locations, today, daysAhead } = useDashboard();
  // Only the next open days can be booked (same window as the public site); any of today's slots is fine.
  const inWindow = (loc: string, d: string) => windowDateFor(bookingWindowFor(locations, loc, today, daysAhead), d);
  const [source, setSource] = useState<'WalkIn' | 'Reception'>('WalkIn');
  const [locationId, setLocationId] = useState(preset?.locationId ?? defaultLocationId);
  // Start on the preset date, or the nearest date in the booking window.
  const [date, setDate] = useState(() => inWindow(preset?.locationId ?? defaultLocationId, preset?.date ?? today));
  const [choice, setChoice] = useState<SlotChoice | null>(
    preset?.slotTime && preset.date === date ? { time: preset.slotTime, label: preset.slotTime, waitlist: false } : null
  );
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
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
      setErrors({ fields: { slotTime: 'Choose a time slot.' } });
      return;
    }
    const payload: WalkInPayload = {
      name,
      phone,
      locationId,
      date,
      slotTime: choice.time,
      joinWaitlist: choice.waitlist,
      age,
      reason,
      notes,
      source,
    };
    setSaving(true);
    setErrors(NO_ERRORS);
    const res = await admin.addWalkIn(payload);
    setSaving(false);
    if (res.ok) {
      onDone(res, payload);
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

  const sourceButton = (value: 'WalkIn' | 'Reception', label: string, Icon: typeof UserRound) => (
    <button
      type="button"
      aria-pressed={source === value}
      onClick={() => setSource(value)}
      className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-semibold ${
        source === value ? 'bg-teal border-teal text-white' : 'bg-white border-steel-border text-navy hover:border-teal'
      }`}
    >
      <Icon className="w-4 h-4" aria-hidden="true" />
      {label}
    </button>
  );

  return (
    <Modal
      title="Add booking"
      onClose={onClose}
      size="lg"
      footer={
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Close
          </button>
          <button type="submit" form="walkin-form" disabled={saving} className="btn-primary">
            {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            {choice?.waitlist ? 'Add to waitlist' : 'Book slot'}
          </button>
        </div>
      }
    >
      <form id="walkin-form" onSubmit={submit} noValidate className="space-y-3">
        <div role="group" aria-labelledby="walkin-type">
          <span id="walkin-type" className={labelClass}>
            Booking type
          </span>
          <div className="flex gap-2">
            {sourceButton('WalkIn', 'Walk-in', UserRound)}
            {sourceButton('Reception', 'Phone booking', PhoneCall)}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field id="wi-branch" label="Branch" error={errors.fields.locationId}>
            {(d, inv) => (
              <select id="wi-branch" value={locationId} onChange={e => changeWhere(e.target.value, date)} aria-describedby={d} aria-invalid={inv} className={inputClass(errors.fields.locationId)}>
                {locations.map(l => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field id="wi-date" label="Date" required error={errors.fields.date}>
            {d => (
              <DayPicker id="wi-date" mode="booking" value={date} onChange={v => changeWhere(locationId, v)} locationId={locationId} error={errors.fields.date} describedBy={d} />
            )}
          </Field>
        </div>

        <SlotChooser
          locationId={locationId}
          date={date}
          mode="walkin"
          value={choice}
          onChange={c => {
            setChoice(c);
            setErrors(prev => ({ ...prev, fields: { ...prev.fields, slotTime: undefined } }));
          }}
          error={errors.fields.slotTime}
          reloadKey={reloadKey}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field id="wi-name" label="Patient name" required error={errors.fields.name}>
            {(d, inv) => (
              <input id="wi-name" value={name} onChange={e => setName(e.target.value)} autoComplete="off" aria-describedby={d} aria-invalid={inv} className={inputClass(errors.fields.name)} />
            )}
          </Field>
          <Field id="wi-phone" label="Mobile number" required error={errors.fields.phone}>
            {(d, inv) => (
              <input id="wi-phone" type="tel" inputMode="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="10-digit mobile" aria-describedby={d} aria-invalid={inv} className={inputClass(errors.fields.phone)} />
            )}
          </Field>
        </div>
        {errors.patient && <ErrorBox>{errors.patient}</ErrorBox>}

        <div className="grid grid-cols-[6rem_1fr] gap-3">
          <Field id="wi-age" label="Age" required error={errors.fields.age}>
            {(d, inv) => (
              <input id="wi-age" inputMode="numeric" value={age} onChange={e => setAge(e.target.value)} aria-describedby={d} aria-invalid={inv} className={inputClass(errors.fields.age)} />
            )}
          </Field>
          <Field id="wi-reason" label="Reason for visit" error={errors.fields.reason}>
            {(d, inv) => (
              <input id="wi-reason" maxLength={500} value={reason} onChange={e => setReason(e.target.value)} aria-describedby={d} aria-invalid={inv} className={inputClass(errors.fields.reason)} />
            )}
          </Field>
        </div>
        <Field id="wi-notes" label="Reception notes" error={errors.fields.notes}>
          {(d, inv) => (
            <textarea id="wi-notes" rows={2} maxLength={500} value={notes} onChange={e => setNotes(e.target.value)} aria-describedby={d} aria-invalid={inv} className={inputClass(errors.fields.notes)} />
          )}
        </Field>
        {errors.general && <ErrorBox>{errors.general}</ErrorBox>}
      </form>
    </Modal>
  );
};
