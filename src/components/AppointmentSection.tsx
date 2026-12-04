import React, { useEffect, useId, useRef, useState } from 'react';
import { Trans } from 'react-i18next';
import { BranchId } from '../data/clinicData';
import { clinicFor, useBranch } from '../context/BranchContext';
import type { ApiError, ApiErrorField, AppointmentFormData, AvailabilitySlot, BookingPayload, BookingResult } from '../types';
import { book } from '../lib/api';
import { bookableCount, slotMode } from '../lib/slots';
import { useAvailability, useLocations } from '../hooks/useBookingApi';
import { offerCampaign, useCampaigns } from '../lib/campaigns';
import { useBranchSchedule } from '../lib/schedule';
import { apiErrorMessage } from '../lib/apiErrors';
import { whatsappUrl } from '../lib/whatsapp';
import { useLang } from '../lib/i18n';
import { WhatsAppIcon } from './common/WhatsAppIcon';
import { DateStrip } from './booking/DateStrip';
import { TimeGrid } from './booking/TimeGrid';
import { AnalogClock } from './booking/AnalogClock';
import { AlertCircle, Check, Gift, Hourglass, Loader2, MapPin, Phone, RefreshCw, ShieldCheck, CalendarPlus } from 'lucide-react';

const BRANCH_IDS: BranchId[] = ['yashoda', 'kidwai'];
/** Same rule as the backend: letters (any script), spaces, dots, hyphens, apostrophes */
const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u;
/** Re-check availability when a date is picked and the last load is older than this */
const STALE_MS = 15_000;

/** Backend codes that mean "the date/slot you picked can't be booked": refresh and choose again */
const SLOT_ERROR_CODES: ApiError['code'][] = ['WAITLIST_FULL', 'BLOCKED', 'CLOSED', 'CLOSED_DAY', 'OUT_OF_WINDOW', 'PAST_DATE'];
const SLOT_FIELDS: ApiErrorField[] = ['date', 'slotTime', 'locationId'];
/** Backend error field -> form field that shows the message */
const FIELD_TO_INPUT: Partial<Record<ApiErrorField, string>> = { name: 'patientName', phone: 'phoneNumber' };
/** Form error key -> element to focus, in screen order */
const ERROR_FOCUS_ID: Record<string, string> = {
  slot: 'booking-dates',
  patientName: 'patientName',
  phoneNumber: 'phoneNumber',
  consent: 'consent',
};

const emptyForm = (): AppointmentFormData => ({
  patientName: '',
  phoneNumber: '',
  preferredDate: '',
  preferredTime: '',
  consent: true,
  joinWaitlist: false,
  website: '',
});

const isBranchId = (id: string): id is BranchId => id === 'yashoda' || id === 'kidwai';

/** Strips spaces, dashes and +91 / 91 / 0 prefixes, like the backend */
const normalizePhoneInput = (phone: string) => {
  let d = phone.replace(/[\s\-().]/g, '');
  if (d.startsWith('+91')) d = d.slice(3);
  else if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d;
};
const validatePhone = (phone: string) => /^[6-9]\d{9}$/.test(normalizePhoneInput(phone));
const cleanName = (name: string) => name.trim().replace(/\s+/g, ' ');

/** A message kept in state is rendered in the language shown at render time (the visitor may switch). */
type Msg = (l: Pick<ReturnType<typeof useLang>, 't' | 'formatDate'>) => string;
type SubmitError = { kind: 'plain' | 'call' | 'retry'; message: Msg };
type SlotNotice = { message: Msg; offer?: { slot: AvailabilitySlot; date: string } };

const nameError = (v: string): Msg | null => {
  const name = cleanName(v);
  if (!name) return l => l.t('booking.validation.nameRequired');
  if (name.length < 2 || name.length > 60) return l => l.t('booking.validation.nameLength');
  if (!NAME_RE.test(name)) return l => l.t('booking.validation.nameChars');
  return null;
};
const phoneError = (v: string): Msg | null => {
  if (!v.trim()) return l => l.t('booking.validation.phoneRequired');
  if (!validatePhone(v)) return l => l.t('booking.validation.phoneInvalid');
  return null;
};

const SECTION_LABEL = 'block text-[16px] font-bold text-navy mb-2.5';
/** Light panel that sets the date and time steps apart from the rest of the form */
const STEP_PANEL = 'rounded-2xl bg-[#F8FAFD] border border-[#E2EAF4] p-3 sm:p-4';
const FIELD_LABEL = 'block text-[15px] font-semibold text-navy mb-1.5';
const inputClass = (hasError: boolean) =>
  `w-full h-[52px] px-4 rounded-xl border bg-white text-[16px] text-navy placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-blue/20 transition-colors ${
    hasError ? 'border-red-500' : 'border-[#E5EAF1] focus:border-blue'
  }`;

const FieldError: React.FC<{ id: string; text?: string }> = ({ id, text }) =>
  text ? (
    <p id={id} role="alert" className="mt-1.5 text-sm font-medium text-red-700 flex items-center gap-1.5">
      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{text}</span>
    </p>
  ) : null;

/**
 * Home, part 2: one continuous booking form. Clinic, date (seven-day strip), starting time, then name and
 * mobile number, with a simple progress bar: clinic 20%, date 50%, time 70%, booked 100% (only after the
 * backend confirms). Availability is live from the backend; nothing is invented.
 */
export const AppointmentSection: React.FC = () => {
  const l10n = useLang();
  const { t, lang, formatDate } = l10n;
  const { branchId, setBranch, clinic } = useBranch();
  const locations = useLocations();
  const offer = offerCampaign(useCampaigns());
  const offerActive = !!offer?.offerActive;
  const availability = useAvailability(branchId);
  const { refresh, lastFetchedAt } = availability;
  const ids = { dates: 'booking-dates', dateLabel: useId(), timeLabel: useId(), clinicLabel: useId() };

  const sectionRef = useRef<HTMLElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const focusNameNext = useRef(false);

  const [formData, setFormData] = useState<AppointmentFormData>(emptyForm);
  const formRef = useRef(formData);
  formRef.current = formData;

  const [errors, setErrors] = useState<Record<string, Msg>>({});
  const errorText = (key: string) => errors[key]?.(l10n);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [submitError, setSubmitError] = useState<SubmitError | null>(null);
  const [slotNotice, setSlotNotice] = useState<SlotNotice | null>(null);
  const lastAttempt = useRef<{ payload: BookingPayload; snapshot: AppointmentFormData } | null>(null);

  const [result, setResult] = useState<BookingResult | null>(null);
  const [submittedData, setSubmittedData] = useState<AppointmentFormData | null>(null);
  const isSubmitted = !!result && !!submittedData;

  // ---- Branch hours (backend, with the schedule fallback) -------------------------------------
  const yashodaSchedule = useBranchSchedule('yashoda');
  const kidwaiSchedule = useBranchSchedule('kidwai');
  const branchSchedules = { yashoda: yashodaSchedule, kidwai: kidwaiSchedule } as const;
  const hoursFor = (id: BranchId) => {
    const loc = locations.data?.locations.find(l => l.id === id);
    return loc?.startLabel && loc?.endLabel ? t('schedule.hours', { start: loc.startLabel, end: loc.endLabel }) : branchSchedules[id].hours;
  };
  const callHref = `tel:${clinic.phones[0].raw}`;
  const callLabel = t('booking.callClinic', { number: clinic.phones[0].number });

  // ---- Switching branch clears the picked time (times differ per branch) ----------------------
  useEffect(() => {
    setFormData(prev => (prev.preferredTime || prev.joinWaitlist ? { ...prev, preferredTime: '', joinWaitlist: false } : prev));
    setSlotNotice(null);
  }, [branchId]);

  // ---- Keep the picked date and time valid whenever fresh availability arrives ----------------
  // The date is never chosen for the patient; one that can no longer be booked is cleared.
  useEffect(() => {
    const data = availability.data;
    if (!data || data.locationId !== branchId) return;
    const prev = formRef.current;
    if (!prev.preferredDate) return;
    const day = data.days.find(d => d.date === prev.preferredDate);
    const dateOk = !!day && bookableCount(day) > 0;
    const slot = dateOk ? day.slots.find(s => s.time === prev.preferredTime) : undefined;
    const mode = slot ? slotMode(slot) : null;
    const keepSlot = !!prev.preferredTime && mode !== null && (mode === 'waitlist') === prev.joinWaitlist;

    if (dateOk && (keepSlot || !prev.preferredTime)) return;
    if (prev.preferredTime) setSlotNotice(n => n ?? { message: l => l.t('booking.notice.slotGone') });
    setFormData(p => ({ ...p, preferredDate: dateOk ? p.preferredDate : '', preferredTime: '', joinWaitlist: false }));
  }, [availability.data, branchId]);

  // ---- Refetch when the section scrolls into view (at most every 10 seconds) ------------------
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    let visible = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !visible && Date.now() - lastFetchedAt.current > 10_000) refresh({ silent: true });
        visible = entry.isIntersecting;
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [refresh, lastFetchedAt]);

  // ---- Focus: the name after "Book another appointment", the success heading after booking ----
  useEffect(() => {
    if (isSubmitted) {
      successRef.current?.focus({ preventScroll: true });
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (focusNameNext.current) {
      focusNameNext.current = false;
      nameInputRef.current?.focus();
    }
  }, [isSubmitted]);

  // ---- Form helpers ---------------------------------------------------------------------------
  const setError = (key: string, msg: Msg | null) =>
    setErrors(prev => {
      if (!msg && !prev[key]) return prev;
      const next = { ...prev };
      if (msg) next[key] = msg;
      else delete next[key];
      return next;
    });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    setError(name, null);
  };

  /** Inline check when leaving a field (only once something was typed) */
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (!value.trim()) return;
    if (name === 'patientName') setError(name, nameError(value));
    if (name === 'phoneNumber') setError(name, phoneError(value));
  };

  const selectBranch = (id: BranchId) => {
    setBranch(id);
    setError('slot', null);
  };

  const selectDate = (date: string) => {
    if (date !== formRef.current.preferredDate) {
      setFormData(prev => ({ ...prev, preferredDate: date, preferredTime: '', joinWaitlist: false }));
      setSlotNotice(null);
    }
    if (Date.now() - lastFetchedAt.current > STALE_MS) refresh({ silent: true });
  };

  const selectSlot = (slot: AvailabilitySlot) => {
    const mode = slotMode(slot);
    if (!mode) return;
    setFormData(prev => ({ ...prev, preferredTime: slot.time, joinWaitlist: mode === 'waitlist' }));
    setError('slot', null);
    setSlotNotice(null);
  };

  const validate = (d: AppointmentFormData) => {
    const e: Record<string, Msg> = {};
    if (!d.preferredDate || !d.preferredTime) e.slot = l => l.t('booking.validation.slotRequired');
    const n = nameError(d.patientName);
    if (n) e.patientName = n;
    const p = phoneError(d.phoneNumber);
    if (p) e.phoneNumber = p;
    if (!d.consent) e.consent = l => l.t('booking.validation.consentRequired');
    return e;
  };

  const buildPayload = (d: AppointmentFormData): BookingPayload => ({
    name: cleanName(d.patientName),
    phone: d.phoneNumber.trim(),
    locationId: branchId,
    date: d.preferredDate,
    slotTime: d.preferredTime,
    joinWaitlist: d.joinWaitlist,
    website: d.website,
  });

  const focusFirstError = (errs: Record<string, unknown>) => {
    const key = Object.keys(ERROR_FOCUS_ID).find(k => errs[k]);
    if (key) document.getElementById(ERROR_FOCUS_ID[key])?.focus();
  };

  // ---- Booking ------------------------------------------------------------------------------
  const handleFailure = async (res: ApiError, payload: BookingPayload) => {
    // Always refetch after a failed booking; a failed refetch keeps the current times on screen.
    const fresh = await refresh({ silent: true });
    const message: Msg = l => apiErrorMessage(res, l.t, { name: payload.name, date: l.formatDate(payload.date) });

    if (res.code === 'NETWORK' || res.code === 'BUSY') return setSubmitError({ kind: 'retry', message });
    if (res.code === 'SLOT_FULL') {
      const slot = fresh?.days.find(d => d.date === payload.date)?.slots.find(s => s.time === payload.slotTime);
      return setSlotNotice(
        slot && slotMode(slot) === 'waitlist'
          ? { message: l => l.t('booking.notice.justBookedWaitlist', { time: slot.label }), offer: { slot, date: payload.date } }
          : { message: l => l.t('booking.notice.justBooked') }
      );
    }
    if (SLOT_ERROR_CODES.includes(res.code) || (res.field && SLOT_FIELDS.includes(res.field))) return setSlotNotice({ message });
    if (res.code === 'PHONE_DAILY_LIMIT' || res.code === 'RATE_LIMIT' || res.code === 'NOT_CONFIGURED') {
      return setSubmitError({ kind: 'call', message });
    }
    const input = res.code === 'VALIDATION' && res.field ? FIELD_TO_INPUT[res.field] : undefined;
    if (input) {
      setError(input, message);
      return focusFirstError({ [input]: message });
    }
    // DUPLICATE_PATIENT and anything else: the message for its code; the form stays as it is.
    setSubmitError({ kind: 'plain', message });
  };

  const submitBooking = async (payload: BookingPayload, snapshot: AppointmentFormData) => {
    if (submittingRef.current) return; // no double submits
    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError(null);
    setSlotNotice(null);
    lastAttempt.current = { payload, snapshot };
    try {
      const res = await book(payload);
      if (res.ok) {
        // Success is shown only for a confirmed backend response
        setResult(res);
        setSubmittedData(snapshot);
        setErrors({});
        refresh({ silent: true });
        return;
      }
      await handleFailure(res, payload);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const submitWith = (d: AppointmentFormData) => {
    const errs = validate(d);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return focusFirstError(errs);
    const payload = buildPayload(d);
    submitBooking(payload, { ...d, patientName: payload.name });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submittingRef.current) submitWith(formRef.current);
  };

  /** One-click "Join waitlist" offered after a SLOT_FULL error */
  const joinOfferedWaitlist = () => {
    const o = slotNotice?.offer;
    if (!o) return;
    const d = { ...formRef.current, preferredDate: o.date, preferredTime: o.slot.time, joinWaitlist: true };
    setFormData(d);
    submitWith(d);
  };

  const retryLastAttempt = () => {
    if (lastAttempt.current) submitBooking(lastAttempt.current.payload, lastAttempt.current.snapshot);
  };

  /** Back to the form: keeps clinic, date, phone and consent (a relative can book quickly); clears name and time. */
  const bookAnother = () => {
    setFormData(prev => ({ ...prev, patientName: '', preferredTime: '', joinWaitlist: false, website: '' }));
    setResult(null);
    setSubmittedData(null);
    setErrors({});
    setSubmitError(null);
    setSlotNotice(null);
    focusNameNext.current = true;
    refresh();
  };

  // ---- Derived --------------------------------------------------------------------------------
  const day = availability.data?.locationId === branchId ? availability.data.days.find(d => d.date === formData.preferredDate) : undefined;
  const chosenSlot = day?.slots.find(s => s.time === formData.preferredTime);
  // Progress follows the real state: clinic 20, date 50, time 70, booked 100
  const progress = isSubmitted ? 100 : formData.preferredTime ? 70 : formData.preferredDate ? 50 : 20;

  return (
    <section id="appointment" ref={sectionRef} aria-labelledby="appointment-heading" className="bg-white py-8 sm:py-10 lg:py-14 overflow-x-clip">
      <div className="site-container max-w-[1120px]">
        <div className="text-center lg:text-left">
          <h2 id="appointment-heading" className="font-display text-[26px] sm:text-[30px] lg:text-[34px] font-semibold text-navy leading-tight">
            {t('nav.requestAppointment')}
          </h2>
          <p className="mt-1.5 text-[15px] sm:text-[16px] text-muted">{t('booking.intro.text')}</p>
        </div>

        {/* Progress */}
        <div className="mt-5 flex items-center gap-3">
          <div
            role="progressbar"
            aria-label={t('booking.progress')}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="flex-1 h-2 rounded-full bg-[#EEF2F7] overflow-hidden"
          >
            <div className="h-full rounded-full bg-blue transition-[width] duration-500 ease-out" style={{ width: `${progress}%` }} />
          </div>
          <span className="w-11 text-right text-[15px] font-semibold text-navy tabular-nums" aria-hidden="true">
            {progress}%
          </span>
        </div>

        <div className="mt-4 rounded-2xl border border-[#E5EAF1] bg-white p-4 sm:p-6 lg:p-8">
          {!isSubmitted ? (
            <form onSubmit={handleSubmit} noValidate>
              <fieldset disabled={submitting} className="min-w-0 border-0 p-0 m-0 grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-7 lg:gap-10">
                {/* Clinic, date, time */}
                <div className="min-w-0 space-y-6">
                  <div role="group" aria-labelledby={ids.clinicLabel}>
                    <span id={ids.clinicLabel} className={SECTION_LABEL}>
                      {t('booking.steps.clinic')}
                    </span>
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                      {BRANCH_IDS.map(id => {
                        const selected = id === branchId;
                        const c = clinicFor(id, lang);
                        return (
                          <button
                            key={id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => selectBranch(id)}
                            className={`bk-ease bk-lift relative min-h-[96px] p-3 sm:p-3.5 rounded-2xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769E8]/45 focus-visible:ring-offset-2 ${
                              selected ? 'bk-glass bk-chosen text-navy' : 'bk-glass text-navy hover:border-[#9DBBE6]'
                            }`}
                          >
                            <span className="flex items-start justify-between gap-2">
                              <span
                                className={`bk-ease grid place-items-center w-9 h-9 rounded-xl ${
                                  selected ? 'bg-[#1769E8] text-white shadow-[0_4px_10px_-4px_rgba(23,105,232,0.6)]' : 'bg-[#EAF3FF] text-[#1769E8]'
                                }`}
                                aria-hidden="true"
                              >
                                <MapPin className="w-[18px] h-[18px]" strokeWidth={2.2} />
                              </span>
                              {/* Checkmark: the chosen clinic is marked by shape as well as colour */}
                              {selected ? (
                                <span className="bk-settle grid place-items-center w-6 h-6 rounded-full bg-[#1769E8] text-white ring-2 ring-white" aria-hidden="true">
                                  <Check className="w-3.5 h-3.5" strokeWidth={3} />
                                </span>
                              ) : (
                                <span className="w-6 h-6 rounded-full border-2 border-[#C9D7EA] bg-white/70" aria-hidden="true" />
                              )}
                            </span>
                            <span className="block mt-2 text-[15px] sm:text-[16px] font-bold leading-snug">{c.area}</span>
                            <span className={`block text-[13px] mt-0.5 leading-snug ${selected ? 'text-[#1F4E9E] font-medium' : 'text-[#4A5B75]'}`}>{hoursFor(id)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div id={ids.dates} tabIndex={-1} className={`${STEP_PANEL} focus:outline-none`}>
                    <span id={ids.dateLabel} className={SECTION_LABEL}>
                      {t('booking.slots.dateLabel')}
                    </span>
                    <DateStrip
                      locationId={branchId}
                      data={availability.data?.locationId === branchId ? availability.data : null}
                      status={availability.status}
                      loadError={availability.error}
                      onRetry={() => refresh()}
                      selectedDate={formData.preferredDate}
                      onSelect={selectDate}
                      callHref={callHref}
                      callLabel={callLabel}
                      labelId={ids.dateLabel}
                    />
                  </div>

                  <div className={STEP_PANEL}>
                    <span id={ids.timeLabel} className={SECTION_LABEL}>
                      {t('booking.slots.timeLabel')}
                    </span>
                    <TimeGrid
                      key={`${branchId}-${formData.preferredDate}`}
                      day={day}
                      selectedTime={formData.preferredTime}
                      joinWaitlist={formData.joinWaitlist}
                      onSelect={selectSlot}
                      callHref={callHref}
                      labelId={ids.timeLabel}
                    />
                    <FieldError id="slot-error" text={errorText('slot')} />
                    {/* Always mounted so screen readers announce changes */}
                    <div aria-live="polite" className="empty:hidden mt-3">
                      {slotNotice && (
                        <div className="p-3 rounded-xl bg-[#F5F8FC] border border-[#E5EAF1] text-sm text-navy space-y-2.5">
                          <p className="flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 text-blue shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{slotNotice.message(l10n)}</span>
                          </p>
                          {slotNotice.offer && (
                            <button
                              type="button"
                              onClick={joinOfferedWaitlist}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue hover:bg-blue-2 text-white font-semibold text-sm"
                            >
                              <Hourglass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              {t('booking.notice.joinWaitlistFor', { time: slotNotice.offer.slot.label })}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Patient details and confirm */}
                <div className="min-w-0 space-y-5 lg:border-l lg:border-[#E5EAF1] lg:pl-10">
                  {/* Appointment summary: stays in view while the details are filled in. The clock shows the
                      chosen APPOINTMENT time (hands move to each newly picked slot), not the current time. */}
                  <div
                    aria-live="polite"
                    className={`rounded-2xl border transition-colors duration-300 ${
                      chosenSlot ? 'bg-[#EAF3FF] border-[#B9D3F5] p-4' : 'bg-[#F5F9FF] border-dashed border-[#B9CBE3] p-4'
                    }`}
                  >
                    {chosenSlot ? (
                      <div className="flex items-center gap-4">
                        <AnalogClock time={chosenSlot.time} className="w-[84px] h-[84px] sm:w-24 sm:h-24 shrink-0 drop-shadow-[0_4px_10px_rgba(8,102,233,0.18)]" />
                        {/* key: re-runs the short fade whenever another slot or date is chosen */}
                        <div key={`${formData.preferredDate} ${formData.preferredTime}`} className="selected-time-in min-w-0">
                          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-blue">{t('booking.summary.heading')}</p>
                          <p className="mt-0.5 font-display text-[30px] sm:text-[32px] font-bold text-navy leading-none tabular-nums">{chosenSlot.label}</p>
                          <p className="mt-1.5 text-[15px] font-semibold text-[#2B3D5A]">
                            {formatDate(formData.preferredDate, { weekday: 'long', day: 'numeric', month: 'long' })}
                          </p>
                          {formData.joinWaitlist && (
                            <p className="mt-1 text-[14px] text-[#5A4500]">{t('booking.slots.waitlistHint', { pos: chosenSlot.waitlistCount + 1 })}</p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3.5">
                        <AnalogClock time="10:10" ticking={false} className="w-14 h-14 shrink-0 opacity-45 grayscale" />
                        <p className="text-[15px] font-semibold text-[#2B3D5A]">{t('booking.summary.prompt')}</p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label htmlFor="patientName" className={FIELD_LABEL}>
                      {t('booking.fields.name.label')}
                    </label>
                    <input
                      ref={nameInputRef}
                      type="text"
                      id="patientName"
                      name="patientName"
                      autoComplete="name"
                      value={formData.patientName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder={t('booking.fields.name.placeholder')}
                      className={inputClass(!!errors.patientName)}
                      aria-invalid={!!errors.patientName}
                      aria-describedby={errors.patientName ? 'patientName-error' : undefined}
                    />
                    <FieldError id="patientName-error" text={errorText('patientName')} />
                  </div>

                  <div>
                    <label htmlFor="phoneNumber" className={FIELD_LABEL}>
                      {t('booking.fields.phone.label')}
                    </label>
                    <input
                      type="tel"
                      id="phoneNumber"
                      name="phoneNumber"
                      autoComplete="tel-national"
                      inputMode="tel"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder={t('booking.fields.phone.placeholder')}
                      className={inputClass(!!errors.phoneNumber)}
                      aria-invalid={!!errors.phoneNumber}
                      aria-describedby={errors.phoneNumber ? 'phoneNumber-error' : undefined}
                    />
                    <FieldError id="phoneNumber-error" text={errorText('phoneNumber')} />
                  </div>

                  {/* Honeypot: hidden from people and assistive tech; bots tend to fill it */}
                  <div aria-hidden="true" className="absolute -left-[10000px] top-auto w-px h-px overflow-hidden">
                    <label htmlFor="website">Website</label>
                    <input type="text" id="website" name="website" tabIndex={-1} autoComplete="off" value={formData.website} onChange={handleChange} />
                  </div>

                  <div>
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        id="consent"
                        name="consent"
                        checked={formData.consent}
                        onChange={handleChange}
                        className="mt-1 rounded border-[#C5D2E3] text-blue focus:ring-blue w-4 h-4"
                        aria-invalid={!!errors.consent}
                        aria-describedby={errors.consent ? 'consent-error' : undefined}
                      />
                      <span className="text-[14px] text-muted leading-snug">{t('booking.fields.consent', { clinic: clinic.name })}</span>
                    </label>
                    <FieldError id="consent-error" text={errorText('consent')} />
                  </div>

                  {/* Booking errors: always mounted so screen readers announce them */}
                  <div aria-live="assertive" className="empty:hidden">
                    {submitError && (
                      <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 space-y-3">
                        <p className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{submitError.message(l10n)}</span>
                        </p>
                        {submitError.kind === 'retry' && (
                          <button
                            type="button"
                            onClick={retryLastAttempt}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-red-200 text-red-700 font-semibold text-xs hover:bg-red-100"
                          >
                            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                            {t('booking.retry')}
                          </button>
                        )}
                        {submitError.kind === 'call' && (
                          <a
                            href={callHref}
                            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-[#E5EAF1] text-navy font-semibold text-xs hover:border-blue"
                          >
                            <Phone className="w-3.5 h-3.5 text-blue" aria-hidden="true" />
                            {callLabel}
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <button
                      type="submit"
                      aria-busy={submitting}
                      className="btn-book-glow w-full h-14 flex items-center justify-center gap-2 px-6 rounded-xl bg-[#0866E9] hover:bg-[#0758C7] text-white font-semibold text-[17px] disabled:opacity-70 disabled:cursor-wait"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                          <span>{t('booking.submit.busy')}</span>
                        </>
                      ) : (
                        <span>{formData.joinWaitlist ? t('booking.submit.waitlist') : t('booking.submit.confirm')}</span>
                      )}
                    </button>
                    {offerActive && (
                      <p className="mt-3 flex items-center justify-center gap-1.5 text-[14px] text-navy text-center">
                        <Gift className="w-4 h-4 text-blue shrink-0" aria-hidden="true" />
                        <span>
                          {t('booking.offer.badge')}
                          {offer?.endDate && (
                            <span className="text-muted">
                              {' '}
                              · {t('booking.offer.until', { date: formatDate(offer.endDate, { day: 'numeric', month: 'long' }) })}
                            </span>
                          )}
                        </span>
                      </p>
                    )}
                    <p className="mt-2 flex items-center justify-center gap-1.5 text-[13px] text-muted text-center">
                      <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{t('booking.privacy')}</span>
                    </p>
                  </div>
                </div>
              </fieldset>
            </form>
          ) : (
            result &&
            submittedData && (
              <BookingSuccess
                result={result}
                patientName={submittedData.patientName}
                headingRef={successRef}
                onBookAnother={bookAnother}
              />
            )
          )}
        </div>
      </div>
    </section>
  );
};

/** Success: only after the backend has confirmed the booking (or waitlist place) */
const BookingSuccess: React.FC<{
  result: BookingResult;
  patientName: string;
  headingRef: React.RefObject<HTMLHeadingElement>;
  onBookAnother: () => void;
}> = ({ result, patientName, headingRef, onBookAnother }) => {
  const { t, lang, formatDate } = useLang();
  const booked = isBranchId(result.locationId) ? clinicFor(result.locationId, lang) : null;
  const clinicName = booked ? t('booking.branchName', { name: booked.name, area: booked.area }) : result.locationName;
  const waitlisted = result.status === 'Waitlisted';
  const status = waitlisted ? t('confirmation.status.waitlisted', { pos: result.waitlistPos ?? '' }) : t('confirmation.status.confirmed');
  const date = formatDate(result.date, { weekday: 'long', day: 'numeric', month: 'long' });
  const whatsAppLink = whatsappUrl(
    t('confirmation.whatsapp.message', {
      bookingId: result.bookingId,
      name: patientName,
      clinic: clinicName,
      date,
      time: result.slotLabel,
      status,
    }) + (result.offer ? `\n${t('confirmation.whatsapp.offerLine')}` : '')
  );

  const rows = [
    { key: 'clinic', label: t('confirmation.summary.clinic'), value: clinicName },
    { key: 'date', label: t('confirmation.summary.date'), value: date },
    { key: 'time', label: t('confirmation.summary.time'), value: result.slotLabel },
    ...(waitlisted ? [{ key: 'status', label: t('confirmation.summary.status'), value: status }] : []),
  ];

  return (
    <div className="relative max-w-xl mx-auto text-center py-2 sm:py-4">
      {!waitlisted && <Confetti />}
      {!waitlisted && <SideConfetti />}
      <p className="text-[44px] leading-none" aria-hidden="true">
        {waitlisted ? '⏳' : '🎉'}
      </p>
      <h3 ref={headingRef} tabIndex={-1} className="mt-3 font-display text-[26px] sm:text-[30px] font-semibold text-navy focus:outline-none">
        {waitlisted ? t('confirmation.titleWaitlisted', { pos: result.waitlistPos ?? '' }) : t('confirmation.titleConfirmed')}
      </h3>
      <p className="mt-2 text-[15px] text-muted">
        <Trans
          t={t}
          i18nKey={waitlisted ? 'confirmation.textWaitlisted' : 'confirmation.textConfirmed'}
          values={{ name: patientName, pos: result.waitlistPos ?? '', time: result.slotLabel, date }}
          components={{ b: <strong className="text-navy font-semibold" /> }}
        />
      </p>

      <div className="mt-6 p-4 rounded-2xl bg-[#F5F8FC]">
        <p className="text-[13px] font-medium uppercase tracking-wider text-muted">{t('confirmation.summary.bookingId')}</p>
        <p className="mt-1 font-mono text-[26px] sm:text-[30px] font-semibold tracking-wide text-navy select-all">{result.bookingId}</p>
      </div>

      <dl className="mt-4 text-left text-[15px] divide-y divide-[#E5EAF1] border-y border-[#E5EAF1]">
        {rows.map(r => (
          <div key={r.key} className="flex justify-between gap-4 py-2.5">
            <dt className="text-muted shrink-0">{r.label}</dt>
            <dd className="font-medium text-navy text-right">{r.value}</dd>
          </div>
        ))}
      </dl>

      {result.offer && (
        <p role="status" className="mt-4 flex items-center justify-center gap-2 text-[15px] font-medium text-navy">
          <Gift className="w-4 h-4 text-blue" aria-hidden="true" />
          {t('confirmation.offer.title')}
        </p>
      )}

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <a
          href={whatsAppLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 h-[52px] px-4 rounded-xl bg-white border border-[#E5EAF1] hover:border-whatsapp text-navy font-semibold text-[15px] transition-colors"
        >
          <WhatsAppIcon variant="brand" className="w-5 h-5 shrink-0" />
          {t('confirmation.sendWhatsAppShort')}
        </a>
        <button
          type="button"
          onClick={onBookAnother}
          className="inline-flex items-center justify-center gap-2 h-[52px] px-4 rounded-xl bg-blue hover:bg-blue-2 text-white font-semibold text-[15px] transition-colors"
        >
          <CalendarPlus className="w-5 h-5 shrink-0" aria-hidden="true" />
          {t('confirmation.bookAnother')}
        </button>
      </div>
    </div>
  );
};

/** A short, quiet burst (about 1.5 s, once); nothing for reduced motion (index.css) */
const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  left: 6 + ((i * 37) % 88),
  delay: (i % 6) * 70,
  drift: ((i * 53) % 60) - 30,
  color: ['#0866E9', '#7FB0F5', '#FFD23F', '#102B60'][i % 4],
  rotate: (i * 47) % 360,
}));

/**
 * Two small pops on the card's left and right edges (once, about 1.3 s): particles start at the edge and
 * move outward, away from the text and Booking ID. Blue, light blue, white and a little gold.
 * Nothing for reduced motion (index.css).
 */
const SIDE_COLORS = ['#0866E9', '#7FB0F5', '#FFFFFF', '#BFDBFE', '#0866E9', '#FFD23F'];
const SIDE_CONFETTI = (['left', 'right'] as const).flatMap(side =>
  Array.from({ length: 9 }, (_, i) => ({
    side,
    top: 8 + ((i * 29) % 56), // % of the card height: from the icon down to the details
    dx: (side === 'left' ? -1 : 1) * (22 + ((i * 17) % 34)),
    dy: ((i * 23) % 44) - 26,
    size: 4 + (i % 3) * 1.5,
    round: i % 3 === 1,
    color: SIDE_COLORS[(i + (side === 'right' ? 3 : 0)) % SIDE_COLORS.length],
    delay: 120 + (i % 5) * 60,
    rot: (i * 61) % 300,
  }))
);

const SideConfetti: React.FC = () => (
  <div className="booking-side-confetti pointer-events-none absolute inset-0" aria-hidden="true">
    {SIDE_CONFETTI.map((p, i) => (
      <span
        key={i}
        className="absolute shadow-[0_0_0_1px_rgba(8,102,233,0.18)]"
        style={
          {
            top: `${p.top}%`,
            [p.side]: '-2px',
            width: `${p.size}px`,
            height: `${p.round ? p.size : p.size * 1.6}px`,
            borderRadius: p.round ? '9999px' : '1.5px',
            background: p.color,
            animationDelay: `${p.delay}ms`,
            '--dx': `${p.dx}px`,
            '--dy': `${p.dy}px`,
            '--rot': `${p.rot}deg`,
          } as React.CSSProperties
        }
      />
    ))}
  </div>
);

const Confetti: React.FC = () => (
  <div className="booking-confetti pointer-events-none absolute inset-x-0 -top-2 h-40 overflow-hidden" aria-hidden="true">
    {CONFETTI.map((p, i) => (
      <span
        key={i}
        className="absolute top-0 w-1.5 h-3 rounded-sm"
        style={
          {
            left: `${p.left}%`,
            background: p.color,
            animationDelay: `${p.delay}ms`,
            '--drift': `${p.drift}px`,
            '--rot': `${p.rotate}deg`,
          } as React.CSSProperties
        }
      />
    ))}
  </div>
);
