import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useDashboard } from '../admin';
import { NO_ERRORS, toFormErrors, type FormErrors } from '../errors';
import type { BlockResult } from '../../types';
import { DayPicker, openDateFor } from './DayPicker';
import { ErrorBox, Field, inputClass, labelClass } from './FormFields';
import { Modal } from './Modal';
import { SlotChooser, type SlotChoice } from './SlotChooser';

interface BlockSlotModalProps {
  defaultLocationId: string;
  defaultDate: string;
  onClose: () => void;
  onDone: (result: BlockResult) => void;
}

/** Block one slot or a whole day (doctor away, holiday). Existing bookings are not cancelled. */
export const BlockSlotModal: React.FC<BlockSlotModalProps> = ({ defaultLocationId, defaultDate, onClose, onDone }) => {
  const { admin, locations, today } = useDashboard();
  const [locationId, setLocationId] = useState(defaultLocationId);
  const [date, setDate] = useState(() => openDateFor(locations, defaultLocationId, defaultDate >= today ? defaultDate : today));
  const [wholeDay, setWholeDay] = useState(false);
  const [choice, setChoice] = useState<SlotChoice | null>(null);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FormErrors>(NO_ERRORS);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (!wholeDay && !choice) {
      setErrors({ fields: { slotTime: 'Choose the slot to block, or switch to "Whole day".' } });
      return;
    }
    setSaving(true);
    setErrors(NO_ERRORS);
    const res = await admin.blockSlot({ locationId, date, slotTime: wholeDay ? '' : choice?.time, reason });
    setSaving(false);
    if (res.ok) onDone(res);
    else if (res.code !== 'AUTH') setErrors(toFormErrors(res));
  };

  const scopeButton = (value: boolean, label: string) => (
    <button
      type="button"
      aria-pressed={wholeDay === value}
      onClick={() => {
        setWholeDay(value);
        setErrors(NO_ERRORS);
      }}
      className={`flex-1 px-3 py-2 rounded-lg border text-sm font-semibold ${
        wholeDay === value ? 'bg-teal border-teal text-white' : 'bg-white border-steel-border text-navy hover:border-teal'
      }`}
    >
      {label}
    </button>
  );

  return (
    <Modal
      title="Block slot / day"
      onClose={onClose}
      footer={
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Close
          </button>
          <button type="submit" form="block-form" disabled={saving} className="btn-danger">
            {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            {wholeDay ? 'Block whole day' : choice ? `Block ${choice.label}` : 'Block slot'}
          </button>
        </div>
      }
    >
      <form id="block-form" onSubmit={submit} noValidate className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field id="bl-branch" label="Branch" error={errors.fields.locationId}>
            {(d, inv) => (
              <select
                id="bl-branch"
                value={locationId}
                onChange={e => {
                  setLocationId(e.target.value);
                  setDate(openDateFor(locations, e.target.value, date));
                  setChoice(null);
                }}
                aria-describedby={d}
                aria-invalid={inv}
                className={inputClass(errors.fields.locationId)}
              >
                {locations.map(l => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field id="bl-date" label="Date" required error={errors.fields.date}>
            {d => (
              <DayPicker
                id="bl-date"
                mode="block"
                value={date}
                onChange={v => {
                  setDate(v);
                  setChoice(null);
                }}
                locationId={locationId}
                error={errors.fields.date}
                describedBy={d}
              />
            )}
          </Field>
        </div>

        <div role="group" aria-labelledby="bl-scope">
          <span id="bl-scope" className={labelClass}>
            What to block
          </span>
          <div className="flex gap-2">
            {scopeButton(false, 'One slot')}
            {scopeButton(true, 'Whole day')}
          </div>
        </div>

        {!wholeDay && (
          <SlotChooser locationId={locationId} date={date} mode="block" value={choice} onChange={setChoice} error={errors.fields.slotTime} label="Slot to block" />
        )}

        <Field id="bl-reason" label="Reason (shown to reception)" error={errors.fields.reason} hint="e.g. Doctor in surgery, Holiday">
          {(d, inv) => (
            <input id="bl-reason" maxLength={100} value={reason} onChange={e => setReason(e.target.value)} aria-describedby={d} aria-invalid={inv} className={inputClass(errors.fields.reason)} />
          )}
        </Field>
        <p className="text-xs text-steel">Patients already booked are not cancelled. You will see them next, to contact or move them.</p>
        {errors.general && <ErrorBox>{errors.general}</ErrorBox>}
      </form>
    </Modal>
  );
};
