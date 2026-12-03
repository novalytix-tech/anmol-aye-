import type { TFunction } from 'i18next';
import type { ApiError, ApiErrorCode, ApiErrorField } from '../types';

/**
 * Patient-facing text for a backend or network error, in the visitor's language.
 * Always chosen by error code (and field for VALIDATION), never from the backend's English message.
 */

/** Values some messages need: the patient's name and the booking date, already formatted for display */
export interface ApiErrorExtra {
  name?: string;
  date?: string;
}

type Msg = (t: TFunction, x: ApiErrorExtra) => string;

/** No age: the website never sends one, and the backend ignores age on online bookings */
const FIELD_MESSAGES: Partial<Record<ApiErrorField, (t: TFunction) => string>> = {
  name: t => t('errors.fields.name'),
  phone: t => t('errors.fields.phone'),
  reason: t => t('errors.fields.reason'),
  notes: t => t('errors.fields.notes'),
  date: t => t('errors.fields.date'),
  slotTime: t => t('errors.fields.slotTime'),
  locationId: t => t('errors.fields.locationId'),
};

const CODE_MESSAGES: Record<ApiErrorCode, Msg> = {
  VALIDATION: t => t('errors.codes.VALIDATION'),
  DUPLICATE_PATIENT: (t, x) =>
    x.name && x.date
      ? t('errors.codes.DUPLICATE_PATIENT', { name: x.name, date: x.date })
      : t('errors.withoutDetails.DUPLICATE_PATIENT'),
  PHONE_DAILY_LIMIT: (t, x) =>
    x.date ? t('errors.codes.PHONE_DAILY_LIMIT', { date: x.date }) : t('errors.withoutDetails.PHONE_DAILY_LIMIT'),
  SLOT_FULL: t => t('errors.codes.SLOT_FULL'),
  WAITLIST_FULL: t => t('errors.codes.WAITLIST_FULL'),
  BLOCKED: t => t('errors.codes.BLOCKED'),
  CLOSED: t => t('errors.codes.CLOSED'),
  CLOSED_DAY: t => t('errors.codes.CLOSED_DAY'),
  OUT_OF_WINDOW: t => t('errors.codes.OUT_OF_WINDOW'),
  OUTSIDE_WINDOW: t => t('errors.codes.OUTSIDE_WINDOW'),
  SLOT_ENDED: t => t('errors.codes.SLOT_ENDED'),
  PAST_DATE: t => t('errors.codes.PAST_DATE'),
  RATE_LIMIT: t => t('errors.codes.RATE_LIMIT'),
  REJECTED: t => t('errors.codes.REJECTED'),
  NOT_FOUND: t => t('errors.codes.NOT_FOUND'),
  AUTH: t => t('errors.codes.AUTH'),
  BAD_PASSWORD: t => t('errors.codes.BAD_PASSWORD'),
  NOT_CONFIGURED: t => t('errors.codes.NOT_CONFIGURED'),
  BUSY: t => t('errors.codes.BUSY'),
  BAD_REQUEST: t => t('errors.codes.BAD_REQUEST'),
  SERVER: t => t('errors.codes.SERVER'),
  NETWORK: t => t('errors.codes.NETWORK'),
};

export function apiErrorMessage(err: Pick<ApiError, 'code' | 'field'>, t: TFunction, extra: ApiErrorExtra = {}): string {
  const field = err.code === 'VALIDATION' && err.field ? FIELD_MESSAGES[err.field] : undefined;
  if (field) return field(t);
  const msg = CODE_MESSAGES[err.code];
  // A code this site does not know yet (newer backend): generic text
  return msg ? msg(t, extra) : t('errors.generic');
}
