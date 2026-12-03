import type { ApiError, ApiErrorField } from '../types';

/** Where a backend error should appear in a form */
export interface FormErrors {
  /** Next to one input, keyed by the backend's "field" value */
  fields: Partial<Record<ApiErrorField, string>>;
  /** About the patient (DUPLICATE_PATIENT, PHONE_DAILY_LIMIT): shown near name/phone */
  patient?: string;
  /** Anything else: shown above the form buttons */
  general?: string;
}

export const NO_ERRORS: FormErrors = { fields: {} };

/**
 * Maps an error to a form position by code and field, never by message text.
 * `text` is the error in the chosen language (useRT().errorText).
 */
export function toFormErrors(res: ApiError, text: (res: ApiError) => string): FormErrors {
  const msg = text(res);
  if (res.field) return { fields: { [res.field]: msg } };
  if (res.code === 'SLOT_FULL' || res.code === 'WAITLIST_FULL' || res.code === 'SLOT_ENDED') return { fields: { slotTime: msg } };
  if (res.code === 'DUPLICATE_PATIENT' || res.code === 'PHONE_DAILY_LIMIT') return { fields: {}, patient: msg };
  return { fields: {}, general: msg };
}

/** True when the slot list on screen is probably stale and should be reloaded */
export const isSlotError = (e: FormErrors) => !!(e.fields.slotTime || e.fields.date || e.fields.locationId);
