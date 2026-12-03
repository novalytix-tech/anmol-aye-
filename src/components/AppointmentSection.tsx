import React, { useEffect, useRef, useState } from 'react';
import { Trans } from 'react-i18next';
import { BranchId, SERVICES_DATA } from '../data/clinicData';
import { clinicFor, useBranch, useDoctor } from '../context/BranchContext';
import type {
  ApiError,
  ApiErrorField,
  AppointmentFormData,
  AvailabilitySlot,
  BookingPayload,
  BookingResult,
} from '../types';
import { book } from '../lib/api';
import { firstBookableDay, slotMode } from '../lib/slots';
import { useAvailability, useLocations } from '../hooks/useBookingApi';
import { offerCampaign, useCampaigns } from '../lib/campaigns';
import { describeDays } from '../lib/schedule';
import { apiErrorMessage } from '../lib/apiErrors';
import { i18n, loadLanguage, useLang } from '../lib/i18n';
import { WhatsAppIcon } from './common/WhatsAppIcon';
import { SlotPicker } from './booking/SlotPicker';
import {
  Clock,
  Phone,
  User,
  CheckCircle,
  AlertCircle,
  ShieldCheck,
  Send,
  RotateCcw,
  Loader2,
  Hourglass,
  MapPin,
  RefreshCw,
  Users,
  Gift,
} from 'lucide-react';

/** Fired by the symptom checklist to drop its summary into the notes field */
export const PREFILL_NOTES_EVENT = 'appointment:prefill-notes';

const BRANCH_IDS: BranchId[] = ['yashoda', 'kidwai'];
/** Reason options are SERVICES_DATA ids plus "other"; the backend gets the English title (see reasonForBackend) */
const OTHER_REASON = 'other';
const DEFAULT_REASON = 'cataract-consultation';
/** Backend limit for "reason" (selected reason + notes are sent together) */
const REASON_MAX = 500;
/** Same rule as the backend: letters (any script), spaces, dots, hyphens, apostrophes */
const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u;

/** Backend codes that mean "the date/slot you picked can't be booked": refresh and choose again */
const SLOT_ERROR_CODES: ApiError['code'][] = ['WAITLIST_FULL', 'BLOCKED', 'CLOSED', 'CLOSED_DAY', 'OUT_OF_WINDOW', 'PAST_DATE'];
const SLOT_FIELDS: ApiErrorField[] = ['date', 'slotTime', 'locationId'];
/** Backend error field -> form field that shows the message */
const FIELD_TO_INPUT: Partial<Record<ApiErrorField, string>> = {
  name: 'patientName',
  phone: 'phoneNumber',
  age: 'age',
  reason: 'additionalMessage',
  notes: 'additionalMessage',
};
/** Form error key -> element to focus */
const ERROR_FOCUS_ID: Record<string, string> = {
  patientName: 'patientName',
  age: 'age',
  phoneNumber: 'phoneNumber',
  additionalMessage: 'additional-message',
  consent: 'consent',
};

const emptyForm = (): AppointmentFormData => ({
  patientName: '',
  phoneNumber: '',
  preferredDate: '',
  preferredTime: '',
  reasonForVisit: DEFAULT_REASON,
  additionalMessage: '',
  consent: true,
  joinWaitlist: false,
  website: '',
  age: '',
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

/**
 * Reception reads reasons in English whatever language the patient uses, so the selected option
 * (a service id, or "other") is sent as its English title.
 */
/**
 * Reception always gets the reason in English. English texts load on demand (Hindi is the default),
 * so the form preloads them when the page is idle and waits for them before submitting.
 */
const reasonForBackend = (id: string) => {
  const en = i18n.getFixedT('en');
  const key = id === OTHER_REASON ? 'booking.fields.reason.other' : `services.items.${id}.title`;
  return i18n.exists(key, { lng: 'en' }) ? en(key) : id;
};

/** The backend has a single "reason" field; the selected reason and any notes go into it together. */
const composeReason = (d: AppointmentFormData) => {
  const reason = reasonForBackend(d.reasonForVisit);
  const notes = (d.additionalMessage ?? '').trim();
  return notes ? `${reason}. Notes: ${notes}` : reason;
};

/** A message kept in state is rendered in the language shown at render time (the visitor may switch). */
type Msg = (l: Pick<ReturnType<typeof useLang>, 't' | 'formatDate'>) => string;
type SubmitError = { kind: 'plain' | 'call' | 'retry'; message: Msg };
type SlotNotice = { message: Msg; offer?: { slot: AvailabilitySlot; date: string } };

const labelClass = 'block text-xs font-semibold text-navy uppercase tracking-wider mb-1.5';

export const AppointmentSection: React.FC = () => {
  const l10n = useLang();
  const { t, lang, formatDate } = l10n;
  const doctor = useDoctor();
  const { branchId, setBranch, clinic } = useBranch();
  const locations = useLocations();
  // Website-booking offer (Campaigns tab): badge by the submit button while it runs
  const offer = offerCampaign(useCampaigns());
  const offerActive = !!offer?.offerActive;
  const availability = useAvailability(branchId);
  const { refresh, lastFetchedAt } = availability;

  const sectionRef = useRef<HTMLElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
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

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedData, setSubmittedData] = useState<AppointmentFormData | null>(null);
  const [result, setResult] = useState<BookingResult | null>(null);

  // ---- Branch names from clinicData (in the visitor's language); hours and closed days from the backend ----
  const locationFor = (id: string) => locations.data?.locations.find(l => l.id === id);
  const branchName = (id: BranchId) => {
    const c = clinicFor(id, lang);
    return t('booking.branchName', { name: c.name, area: c.area });
  };
  const hoursFor = (id: string) => {
    const loc = locationFor(id);
    return loc?.startLabel && loc?.endLabel ? t('schedule.hours', { start: loc.startLabel, end: loc.endLabel }) : null;
  };
  const currentHours = hoursFor(branchId);
  const currentClosed = locationFor(branchId)?.closedDays;
  const currentDays = currentClosed ? describeDays(currentClosed, t) : null;
  const whatsappFor = (c: { whatsappNumber?: string }) => c.whatsappNumber || locations.data?.clinicWhatsApp || '';
  const callHref = `tel:${clinic.phones[0].raw}`;
  const callLabel = t('booking.callClinic', { number: clinic.phones[0].number });

  // English texts (for the reason sent to reception) load in the background once the page is idle
  useEffect(() => {
    const timer = window.setTimeout(() => void loadLanguage('en').catch(() => {}), 4000);
    return () => window.clearTimeout(timer);
  }, []);

  // ---- Symptom checklist pre-fill -------------------------------------------------------------
  useEffect(() => {
    const onPrefill = (e: Event) => {
      const notes = (e as CustomEvent<string>).detail;
      setIsSubmitted(false);
      setResult(null);
      setFormData(prev => ({ ...prev, additionalMessage: notes }));
    };
    window.addEventListener(PREFILL_NOTES_EVENT, onPrefill);
    return () => window.removeEventListener(PREFILL_NOTES_EVENT, onPrefill);
  }, []);

  // ---- Switching branch clears the picked slot (slot times differ per branch) -----------------
  useEffect(() => {
    setFormData(prev => (prev.preferredTime || prev.joinWaitlist ? { ...prev, preferredTime: '', joinWaitlist: false } : prev));
    setSlotNotice(null);
    setErrors(prev => {
      if (!prev.slot) return prev;
      const next = { ...prev };
      delete next.slot;
      return next;
    });
  }, [branchId]);

  // ---- Keep the picked date/slot valid whenever fresh availability arrives --------------------
  useEffect(() => {
    const data = availability.data;
    if (!data || data.locationId !== branchId || data.days.length === 0) return;
    const prev = formRef.current;

    let date = prev.preferredDate;
    if (!data.days.some(d => d.date === date)) date = firstBookableDay(data.days).date;
    const slot = data.days.find(d => d.date === date)?.slots.find(s => s.time === prev.preferredTime);
    const mode = slot ? slotMode(slot) : null;
    const keepSlot = !!prev.preferredTime && date === prev.preferredDate && mode !== null && (mode === 'waitlist') === prev.joinWaitlist;

    if (date === prev.preferredDate && (keepSlot || !prev.preferredTime)) return;
    if (prev.preferredTime && !keepSlot) {
      // A more specific message (set after a failed booking) wins over this generic one.
      setSlotNotice(n => n ?? { message: l => l.t('booking.notice.slotGone') });
    }
    setFormData(p => ({
      ...p,
      preferredDate: date,
      preferredTime: keepSlot ? p.preferredTime : '',
      joinWaitlist: keepSlot ? p.joinWaitlist : false,
    }));
  }, [availability.data, branchId]);

  // ---- Refetch when the section scrolls into view (at most every 10 seconds) ------------------
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    let visible = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !visible && Date.now() - lastFetchedAt.current > 10_000) {
          refresh({ silent: true });
        }
        visible = entry.isIntersecting;
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [refresh, lastFetchedAt]);

  // ---- Focus the name field after "Book for another family member" ----------------------------
  useEffect(() => {
    if (!isSubmitted && focusNameNext.current) {
      focusNameNext.current = false;
      nameInputRef.current?.focus();
    }
  }, [isSubmitted]);

  // ---- Form helpers ---------------------------------------------------------------------------
  const clearError = (key: string) =>
    setErrors(prev => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    clearError(name);
  };

  const selectDate = (date: string) => {
    if (date === formRef.current.preferredDate) return;
    setFormData(prev => ({ ...prev, preferredDate: date, preferredTime: '', joinWaitlist: false }));
    setSlotNotice(null);
  };

  const selectSlot = (slot: AvailabilitySlot) => {
    const mode = slotMode(slot);
    if (!mode) return;
    setFormData(prev => ({ ...prev, preferredTime: slot.time, joinWaitlist: mode === 'waitlist' }));
    clearError('slot');
    setSlotNotice(null);
  };

  const validate = (d: AppointmentFormData) => {
    const e: Record<string, Msg> = {};
    const name = cleanName(d.patientName);
    if (!name) e.patientName = l => l.t('booking.validation.nameRequired');
    else if (name.length < 2 || name.length > 60) e.patientName = l => l.t('booking.validation.nameLength');
    else if (!NAME_RE.test(name)) e.patientName = l => l.t('booking.validation.nameChars');

    const age = (d.age ?? '').trim();
    if (!age) e.age = l => l.t('booking.validation.ageRequired');
    else if (!/^\d{1,3}$/.test(age) || Number(age) > 120) e.age = l => l.t('booking.validation.ageInvalid');

    if (!d.phoneNumber.trim()) {
      e.phoneNumber = l => l.t('booking.validation.phoneRequired');
    } else if (!validatePhone(d.phoneNumber)) {
      e.phoneNumber = l => l.t('booking.validation.phoneInvalid');
    }

    if (!d.preferredDate || !d.preferredTime) e.slot = l => l.t('booking.validation.slotRequired');
    if (composeReason(d).length > REASON_MAX) {
      e.additionalMessage = l => l.t('booking.validation.notesTooLong', { max: REASON_MAX });
    }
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
    reason: composeReason(d),
    website: d.website,
    ...(d.age && d.age.trim() ? { age: d.age.trim() } : {}),
  });

  const focusFirstError = (errs: Record<string, unknown>) => {
    const key = ['patientName', 'age', 'phoneNumber', 'additionalMessage', 'consent'].find(k => errs[k]);
    if (key) document.getElementById(ERROR_FOCUS_ID[key])?.focus();
  };

  // ---- Booking ------------------------------------------------------------------------------
  const handleFailure = async (res: ApiError, payload: BookingPayload) => {
    // Always refetch after a failed booking; a failed refetch keeps the current slots on screen.
    const fresh = await refresh({ silent: true });
    // Text chosen by error code (never the backend's English message), in the language at render time
    const message: Msg = l => apiErrorMessage(res, l.t, { name: payload.name, date: l.formatDate(payload.date) });

    if (res.code === 'NETWORK' || res.code === 'BUSY') {
      setSubmitError({ kind: 'retry', message });
      return;
    }
    if (res.code === 'SLOT_FULL') {
      const slot = fresh?.days.find(d => d.date === payload.date)?.slots.find(s => s.time === payload.slotTime);
      setSlotNotice(
        slot && slotMode(slot) === 'waitlist'
          ? {
              message: l => l.t('booking.notice.justBookedWaitlist', { time: slot.label }),
              offer: { slot, date: payload.date },
            }
          : { message: l => l.t('booking.notice.justBooked') }
      );
      return;
    }
    if (SLOT_ERROR_CODES.includes(res.code) || (res.field && SLOT_FIELDS.includes(res.field))) {
      setSlotNotice({ message });
      return;
    }
    if (res.code === 'PHONE_DAILY_LIMIT' || res.code === 'RATE_LIMIT' || res.code === 'NOT_CONFIGURED') {
      setSubmitError({ kind: 'call', message });
      return;
    }
    const input = res.code === 'VALIDATION' && res.field ? FIELD_TO_INPUT[res.field] : undefined;
    if (input) {
      setErrors(prev => ({ ...prev, [input]: message }));
      focusFirstError({ [input]: message });
      return;
    }
    // DUPLICATE_PATIENT and anything else: show the message for its code, keep the form as it is.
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
        setResult(res);
        setSubmittedData(snapshot);
        setErrors({});
        setFormData(prev => ({ ...prev, preferredTime: '', joinWaitlist: false }));
        setIsSubmitted(true);
        refresh({ silent: true });
        return;
      }
      await handleFailure(res, payload);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    await loadLanguage('en').catch(() => {}); // English reason for reception (usually preloaded already)
    const d = formRef.current;
    const errs = validate(d);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      focusFirstError(errs);
      return;
    }
    const payload = buildPayload(d);
    submitBooking(payload, { ...d, patientName: payload.name });
  };

  /** One-click "Join waitlist" offered after a SLOT_FULL error */
  const joinOfferedWaitlist = () => {
    const offer = slotNotice?.offer;
    if (!offer) return;
    const d = { ...formRef.current, preferredDate: offer.date, preferredTime: offer.slot.time, joinWaitlist: true };
    setFormData(d);
    const errs = validate(d);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      focusFirstError(errs);
      return;
    }
    const payload = buildPayload(d);
    submitBooking(payload, { ...d, patientName: payload.name });
  };

  const retryLastAttempt = () => {
    if (lastAttempt.current) submitBooking(lastAttempt.current.payload, lastAttempt.current.snapshot);
  };

  const resetAfterBooking = () => {
    setIsSubmitted(false);
    setResult(null);
    setSubmittedData(null);
    setErrors({});
    setSubmitError(null);
    setSlotNotice(null);
  };

  /** Back to the form for a relative: keeps phone, branch, date and consent; clears the patient fields. */
  const bookFamilyMember = () => {
    setFormData(prev => ({
      ...prev,
      patientName: '',
      age: '',
      reasonForVisit: DEFAULT_REASON,
      additionalMessage: '',
      preferredTime: '',
      joinWaitlist: false,
      website: '',
    }));
    resetAfterBooking();
    focusNameNext.current = true;
    refresh();
  };

  const handleReset = () => {
    setFormData(emptyForm());
    resetAfterBooking();
    refresh();
  };

  // ---- Confirmation details -----------------------------------------------------------------
  const bookedClinic = result && isBranchId(result.locationId) ? clinicFor(result.locationId, lang) : clinic;
  const bookedClinicName = t('booking.branchName', { name: bookedClinic.name, area: bookedClinic.area });
  const waNumber = whatsappFor(bookedClinic);
  const waDisplay = bookedClinic.phones.find(p => p.raw.replace(/\D/g, '') === waNumber)?.number ?? `+${waNumber}`;
  const isWaitlisted = result?.status === 'Waitlisted';
  const statusText = isWaitlisted
    ? t('confirmation.status.waitlisted', { pos: result?.waitlistPos ?? '' })
    : t('confirmation.status.confirmed');
  const bookedDate = result ? formatDate(result.date, { weekday: 'long', day: 'numeric', month: 'long' }) : '';
  // Message to the clinic in the patient's language, with the clinic name in that language
  const whatsAppLink =
    result && submittedData
      ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
          t('confirmation.whatsapp.message', {
            bookingId: result.bookingId,
            name: submittedData.patientName,
            clinic: bookedClinicName,
            date: bookedDate,
            time: result.slotLabel,
            status: statusText,
          }) + (result.offer ? `\n${t('confirmation.whatsapp.offerLine')}` : '')
        )}`
      : '';

  const inputClass = (hasError: boolean) =>
    `w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-navy bg-warm-ivory/50 focus:bg-white transition-all ${
      hasError ? 'border-red-500 focus:ring-red-400' : 'border-steel/30 focus:border-teal'
    }`;

  const slotNoticeNode = slotNotice && (
    <div className="p-3 rounded-xl bg-teal-subtle border border-teal/30 text-sm text-navy space-y-2.5">
      <p className="flex items-start gap-2">
        <AlertCircle className="w-4 h-4 text-teal shrink-0 mt-0.5" aria-hidden="true" />
        <span>{slotNotice.message(l10n)}</span>
      </p>
      {slotNotice.offer && (
        <button
          type="button"
          onClick={joinOfferedWaitlist}
          disabled={submitting}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal hover:bg-teal-hover text-white font-semibold text-xs text-left disabled:opacity-60"
        >
          <Hourglass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {t('booking.notice.joinWaitlistFor', { time: slotNotice.offer.slot.label })}
        </button>
      )}
    </div>
  );

  return (
    <section
      id="appointment"
      ref={sectionRef}
      className="py-16 sm:py-24 bg-gradient-to-b from-surface-light to-white relative overflow-hidden"
      aria-labelledby="appointment-heading"
    >
      {/* Subtle organic light accent */}
      <div
        className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-teal/20 rounded-full blur-3xl pointer-events-none -z-0"
        aria-hidden="true"
      />

      <div className="site-container relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Context & Timings (5 cols) */}
          <div className="lg:col-span-5 text-left">
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="w-5 h-px bg-gold" aria-hidden="true"></span>
              <span className="text-xs font-semibold tracking-wider uppercase text-teal">
                {t('booking.intro.eyebrow')}
              </span>
            </div>

            <h2
              id="appointment-heading"
              className={`font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-navy leading-tight mb-5 ${
                lang === 'hi' ? '' : 'tracking-tight'
              }`}
            >
              {t('booking.intro.title', { doctor: doctor.name })}
            </h2>

            <p className="text-ink text-base leading-relaxed mb-8">
              {t('booking.intro.text')}
            </p>

            {/* Quick Contact & Timings Card */}
            <div className="glass-dark p-6 rounded-2xl border border-warm-border space-y-4 mb-8">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-navy">{t('booking.hours.title', { clinic: branchName(branchId) })}</h3>
                  <p className="text-xs text-ink mt-0.5">
                    {currentDays && `${currentDays.short}: `}
                    <span className="text-teal font-medium">
                      {currentHours ?? (locations.error ? t('booking.hours.callClinic') : t('booking.hours.loading'))}
                    </span>
                    {currentDays?.closedText && <span className="block mt-0.5">{currentDays.closedText}</span>}
                  </p>
                  <p className="text-xs text-steel mt-1">
                    {t('booking.hours.note')}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-warm-border">
                <Phone className="w-5 h-5 text-teal shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-navy">{t('booking.callCard.title')}</h3>
                  <p className="text-xs text-ink mt-0.5">
                    {t('booking.callCard.text')}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    {clinic.phones.map(p => (
                      <a
                        key={p.raw}
                        href={`tel:${p.raw}`}
                        className="px-2.5 py-1 rounded-md bg-white hover:bg-surface-light border border-warm-border text-navy font-medium transition-colors"
                      >
                        {p.number}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-ink">
              <ShieldCheck className="w-4 h-4 text-gold" />
              <span>{t('booking.privacy')}</span>
            </div>
          </div>

          {/* Right Column: Glass Form (7 cols) */}
          <div className="lg:col-span-7">
            <div className="relative rounded-2xl p-5 sm:p-8 glass-strong text-ink">
              {!isSubmitted ? (
                <form onSubmit={handleSubmit} noValidate>
                  <fieldset disabled={submitting} className="space-y-5 min-w-0 border-0 p-0 m-0">
                    <div className="border-b border-steel/15 pb-4 mb-2">
                      <h3 className="font-display font-bold text-xl text-navy">{t('booking.form.title')}</h3>
                      <p className="text-xs text-charcoal-muted mt-1">
                        {t('booking.form.subtitle', { doctor: doctor.name })}
                      </p>
                    </div>

                    {/* Branch */}
                    <div role="group" aria-labelledby="branch-label">
                      <span id="branch-label" className={labelClass}>
                        {t('booking.fields.branch')} <span className="text-red-500">*</span>
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {BRANCH_IDS.map(id => {
                          const selected = id === branchId;
                          const hours = hoursFor(id);
                          return (
                            <button
                              key={id}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => setBranch(id)}
                              className={`flex items-start gap-1.5 p-2.5 sm:p-3 rounded-xl border text-left transition-all ${
                                selected
                                  ? 'bg-teal border-teal text-white shadow-md'
                                  : 'bg-warm-ivory/50 border-steel/30 text-navy hover:border-teal hover:bg-white'
                              }`}
                            >
                              <MapPin className={`w-4 h-4 shrink-0 mt-0.5 ${selected ? 'text-white' : 'text-teal'}`} aria-hidden="true" />
                              <span className="min-w-0">
                                <span className="block text-sm font-semibold leading-snug">{branchName(id)}</span>
                                {hours && (
                                  <span className={`block text-[11px] mt-0.5 ${selected ? 'text-white/85' : 'text-steel'}`}>
                                    {hours}
                                  </span>
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Date chips + slot grid */}
                    <SlotPicker
                      data={availability.data}
                      status={availability.status}
                      loadError={availability.error}
                      onRetry={() => refresh()}
                      selectedDate={formData.preferredDate}
                      selectedTime={formData.preferredTime}
                      joinWaitlist={formData.joinWaitlist}
                      onSelectDate={selectDate}
                      onSelectSlot={selectSlot}
                      fieldError={errorText('slot')}
                      notice={slotNoticeNode}
                      callHref={callHref}
                      callLabel={callLabel}
                    />

                    {/* Patient Name */}
                    <div>
                      <label htmlFor="patientName" className={labelClass}>
                        {t('booking.fields.name.label')} <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-steel">
                          <User className="w-4 h-4" />
                        </div>
                        <input
                          ref={nameInputRef}
                          type="text"
                          id="patientName"
                          name="patientName"
                          autoComplete="name"
                          value={formData.patientName}
                          onChange={handleChange}
                          placeholder={t('booking.fields.name.placeholder')}
                          className={inputClass(!!errors.patientName)}
                          aria-invalid={!!errors.patientName}
                          aria-describedby={errors.patientName ? 'patientName-error' : undefined}
                        />
                      </div>
                      {errors.patientName && (
                        <p id="patientName-error" role="alert" className="mt-1 text-xs text-red-600 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errorText('patientName')}</span>
                        </p>
                      )}
                    </div>

                    {/* Patient Age */}
                    <div>
                      <label htmlFor="age" className={labelClass}>
                        {t('booking.fields.age.label')} <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="age"
                        name="age"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={3}
                        autoComplete="off"
                        value={formData.age ?? ''}
                        onChange={handleChange}
                        placeholder={t('booking.fields.age.placeholder')}
                        className={`${inputClass(!!errors.age)} !pl-4 max-w-[8rem]`}
                        aria-invalid={!!errors.age}
                        aria-describedby={errors.age ? 'age-error' : undefined}
                      />
                      {errors.age && (
                        <p id="age-error" role="alert" className="mt-1 text-xs text-red-600 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errorText('age')}</span>
                        </p>
                      )}
                    </div>

                    {/* Phone Number */}
                    <div>
                      <label htmlFor="phoneNumber" className={labelClass}>
                        {t('booking.fields.phone.label')} <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-steel">
                          <Phone className="w-4 h-4" />
                        </div>
                        <input
                          type="tel"
                          id="phoneNumber"
                          name="phoneNumber"
                          autoComplete="tel-national"
                          inputMode="tel"
                          value={formData.phoneNumber}
                          onChange={handleChange}
                          placeholder={t('booking.fields.phone.placeholder')}
                          className={inputClass(!!errors.phoneNumber)}
                          aria-invalid={!!errors.phoneNumber}
                          aria-describedby={errors.phoneNumber ? 'phoneNumber-error' : undefined}
                        />
                      </div>
                      {errors.phoneNumber && (
                        <p id="phoneNumber-error" role="alert" className="mt-1 text-xs text-red-600 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errorText('phoneNumber')}</span>
                        </p>
                      )}
                    </div>

                    {/* Reason for Visit */}
                    <div>
                      <label htmlFor="reason-select" className={labelClass}>
                        {t('booking.fields.reason.label')}
                      </label>
                      <select
                        id="reason-select"
                        name="reasonForVisit"
                        value={formData.reasonForVisit}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 rounded-xl border border-steel/30 text-sm text-navy bg-warm-ivory/50 focus:bg-white focus:border-teal transition-all"
                      >
                        {SERVICES_DATA.map(s => (
                          <option key={s.id} value={s.id}>
                            {t(`services.items.${s.id}.title`)}
                          </option>
                        ))}
                        <option value={OTHER_REASON}>{t('booking.fields.reason.other')}</option>
                      </select>
                    </div>

                    {/* Additional Message / Symptoms */}
                    <div>
                      <label htmlFor="additional-message" className={labelClass}>
                        {t('booking.fields.notes.label')}
                      </label>
                      <textarea
                        id="additional-message"
                        name="additionalMessage"
                        rows={2}
                        value={formData.additionalMessage}
                        onChange={handleChange}
                        placeholder={t('booking.fields.notes.placeholder')}
                        className={`w-full px-4 py-2.5 rounded-xl border text-sm text-navy bg-warm-ivory/50 focus:bg-white transition-all resize-none ${
                          errors.additionalMessage ? 'border-red-500' : 'border-steel/30 focus:border-teal'
                        }`}
                        aria-invalid={!!errors.additionalMessage}
                        aria-describedby={errors.additionalMessage ? 'additional-message-error' : undefined}
                      />
                      {errors.additionalMessage && (
                        <p id="additional-message-error" role="alert" className="mt-1 text-xs text-red-600 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errorText('additionalMessage')}</span>
                        </p>
                      )}
                    </div>

                    {/* Honeypot: hidden from people and assistive tech; bots tend to fill it */}
                    <div aria-hidden="true" className="absolute -left-[10000px] top-auto w-px h-px overflow-hidden">
                      <label htmlFor="website">Website</label>
                      <input
                        type="text"
                        id="website"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={formData.website}
                        onChange={handleChange}
                      />
                    </div>

                    {/* Consent Checkbox */}
                    <div>
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          id="consent"
                          name="consent"
                          checked={formData.consent}
                          onChange={handleChange}
                          className="mt-0.5 rounded border-steel/40 text-teal focus:ring-teal w-4 h-4"
                          aria-invalid={!!errors.consent}
                          aria-describedby={errors.consent ? 'consent-error' : undefined}
                        />
                        <span className="text-xs text-charcoal-muted leading-snug">
                          {t('booking.fields.consent', { clinic: clinic.name })}
                        </span>
                      </label>
                      {errors.consent && (
                        <p id="consent-error" role="alert" className="mt-1 text-xs text-red-600 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errorText('consent')}</span>
                        </p>
                      )}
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
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-steel/30 text-navy font-semibold text-xs hover:border-teal"
                            >
                              <Phone className="w-3.5 h-3.5 text-teal" aria-hidden="true" />
                              {callLabel}
                            </a>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Submit Button */}
                    <div className="pt-2">
                      {offerActive && (
                        <p className="mb-2 flex justify-center">
                          <span className="inline-flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold text-center">
                            <Gift className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            {t('booking.offer.badge')}
                            {offer?.endDate && (
                              <span className="font-normal">
                                · {t('booking.offer.until', { date: formatDate(offer.endDate, { day: 'numeric', month: 'long' }) })}
                              </span>
                            )}
                          </span>
                        </p>
                      )}
                      <button
                        type="submit"
                        aria-busy={submitting}
                        className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl liquid-btn bg-teal hover:bg-teal-hover text-white font-semibold text-sm sm:text-base transition-all shadow-md hover:shadow-lg active:scale-[0.99] disabled:opacity-70 disabled:cursor-wait"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                            <span>{t('booking.submit.busy')}</span>
                          </>
                        ) : (
                          <>
                            {formData.joinWaitlist ? <Hourglass className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                            <span>{formData.joinWaitlist ? t('booking.submit.waitlist') : t('booking.submit.confirm')}</span>
                          </>
                        )}
                      </button>
                      <p className="text-xs text-steel text-center mt-2">
                        {t('booking.submit.note')}
                      </p>
                    </div>
                  </fieldset>
                </form>
              ) : (
                result &&
                submittedData && (
                  <div className="text-center py-4 space-y-6 animate-in fade-in duration-300">
                    <div
                      className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto ${
                        isWaitlisted ? 'bg-navy/10 text-navy' : 'bg-teal-subtle text-teal'
                      }`}
                    >
                      {isWaitlisted ? <Hourglass className="w-7 h-7" /> : <CheckCircle className="w-8 h-8" />}
                    </div>

                    <div aria-live="polite">
                      <h3 className="font-display font-bold text-2xl text-navy">
                        {isWaitlisted
                          ? t('confirmation.titleWaitlisted', { pos: result.waitlistPos ?? '' })
                          : t('confirmation.titleConfirmed')}
                      </h3>
                      <p className="text-sm text-charcoal-muted mt-2 max-w-md mx-auto leading-relaxed">
                        {/* Trans escapes {{values}} before reading the <b> tags, so the name is never parsed as markup */}
                        {isWaitlisted ? (
                          <Trans
                            t={t}
                            i18nKey="confirmation.textWaitlisted"
                            values={{
                              name: submittedData.patientName,
                              pos: result.waitlistPos ?? '',
                              time: result.slotLabel,
                              date: bookedDate,
                            }}
                            components={{ b: <strong className="text-navy" /> }}
                          />
                        ) : (
                          <Trans
                            t={t}
                            i18nKey="confirmation.textConfirmed"
                            values={{ name: submittedData.patientName }}
                            components={{ b: <strong className="text-navy" /> }}
                          />
                        )}
                      </p>
                    </div>

                    {/* Website offer: tell them clearly the check-up is free */}
                    {result.offer && (
                      <div role="status" className="p-4 rounded-xl bg-emerald-50 border-2 border-emerald-300 text-emerald-900">
                        <p className="flex items-center justify-center gap-2 font-display font-bold text-lg">
                          <Gift className="w-5 h-5 text-emerald-600" aria-hidden="true" />
                          <span>{t('confirmation.offer.title')}</span>
                        </p>
                        <p className="text-sm font-semibold mt-0.5">{t('confirmation.offer.text')}</p>
                      </div>
                    )}

                    {/* Booking Summary Box */}
                    <div className="p-4 rounded-xl bg-white/60 border border-white text-left text-xs space-y-2">
                      {[
                        { key: 'id', label: t('confirmation.summary.bookingId'), value: result.bookingId },
                        { key: 'patient', label: t('confirmation.summary.patient'), value: submittedData.patientName },
                        { key: 'clinic', label: t('confirmation.summary.clinic'), value: bookedClinicName },
                        { key: 'date', label: t('confirmation.summary.date'), value: bookedDate },
                        { key: 'time', label: t('confirmation.summary.time'), value: result.slotLabel },
                        { key: 'status', label: t('confirmation.summary.status'), value: statusText },
                      ].map(({ key, label, value }) => (
                        <div key={key} className="flex justify-between gap-3">
                          <span className="text-steel shrink-0">{label}</span>
                          <span
                            className={`font-semibold text-navy text-right ${
                              key === 'id' ? 'font-mono text-sm tracking-wide select-all' : ''
                            }`}
                          >
                            {value}
                          </span>
                        </div>
                      ))}
                      {!isWaitlisted && (
                        <p className="pt-2 border-t border-warm-border text-charcoal">{t('confirmation.arriveEarly')}</p>
                      )}
                    </div>

                    <div className="space-y-3">
                      {/* WhatsApp: real booking details to that branch's number */}
                      {waNumber && (
                        <a
                          href={whatsAppLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white font-semibold text-sm transition-all shadow-md active:scale-[0.99] group"
                        >
                          <WhatsAppIcon variant="brand" className="w-5 h-5 shrink-0 shadow-sm" />
                          <span className="text-center">{t('confirmation.sendWhatsApp', { number: waDisplay })}</span>
                        </a>
                      )}

                      <a
                        href={`tel:${bookedClinic.phones[0].raw}`}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white border border-steel/30 hover:border-teal text-navy font-medium text-xs transition-all"
                      >
                        <Phone className="w-3.5 h-3.5 text-teal" />
                        <span className="text-center">{t('confirmation.callDirect', { number: bookedClinic.phones[0].number })}</span>
                      </a>

                      <button
                        type="button"
                        onClick={bookFamilyMember}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-teal-subtle border border-teal/30 hover:bg-white text-teal-dark font-semibold text-xs transition-all"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span className="text-center">{t('confirmation.bookFamily')}</span>
                      </button>
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex items-center gap-1.5 text-xs text-steel hover:text-navy underline underline-offset-2"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>{t('confirmation.newBooking')}</span>
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
