import React, { useEffect, useId, useRef, useState } from 'react';
import { Trans } from 'react-i18next';
import { BranchId } from '../data/clinicData';
import { clinicFor, useBranch } from '../context/BranchContext';
import type { ApiError, ApiErrorField, AppointmentFormData, AvailabilitySlot, BookingPayload, BookingResult } from '../types';
import { book, fromQr } from '../lib/api';
import { bookableCount, slotMode } from '../lib/slots';
import { useAvailability, useLocations } from '../hooks/useBookingApi';
import { offerCampaign, useCampaigns } from '../lib/campaigns';
import { useBranchSchedule } from '../lib/schedule';
import { apiErrorMessage } from '../lib/apiErrors';
import { whatsappUrl } from '../lib/whatsapp';
import { useLang } from '../lib/i18n';
import { WhatsAppIcon } from './common/WhatsAppIcon';
import { DateStrip, weekHeading, weekStart } from './booking/DateStrip';
import { TimeGrid } from './booking/TimeGrid';
import { AnalogClock } from './booking/AnalogClock';
import { primeChime, startCelebration } from '../lib/chime';
import { gaEvent } from '../lib/ga';
import { bookingProgress, bookingTrack, nextNeed, type Need } from '../lib/bookingProgress';
import { AlertCircle, Check, Gift, Hourglass, Loader2, MapPin, Phone, RefreshCw, CalendarPlus, CalendarDays } from 'lucide-react';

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
/** The bar's "Next: ..." hint -> the element it takes the patient to */
const NEED_FOCUS_ID: Record<Need, string> = {
  date: 'booking-dates',
  time: 'booking-times',
  name: 'patientName',
  mobile: 'phoneNumber',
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

/** One step card of the form (clinic, date, time, patient details); the step to do now gets a blue edge */
const stepCard = (current: boolean) =>
  `bk-ease min-w-0 rounded-[20px] sm:rounded-[22px] bg-white border p-4 sm:p-5 lg:p-6 ${
    current
      ? 'border-[#1769E8] shadow-[0_0_0_1px_#1769E8,0_14px_30px_-18px_rgba(23,105,232,0.55)]'
      : 'border-[#E4EAF3] shadow-[0_2px_12px_-6px_rgba(16,43,96,0.14)]'
  }`;
const FIELD_LABEL = 'block text-[15px] font-semibold text-navy mb-1.5';
const inputClass = (hasError: boolean) =>
  `w-full h-[56px] pl-4 pr-11 rounded-xl border bg-[#F8FAFD] focus:bg-white text-[17px] text-navy placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#1769E8]/20 transition-colors ${
    hasError ? 'border-red-500' : 'border-[#CFDBEA] focus:border-[#1769E8]'
  }`;

/** Small green tick inside a field once its value is valid (shape and colour, decorative) */
const FieldOk: React.FC<{ show: boolean }> = ({ show }) =>
  show ? (
    <span
      className="bk-settle pointer-events-none absolute right-3 top-1/2 -mt-3 grid place-items-center w-6 h-6 rounded-full bg-[#16A36A] text-white"
      aria-hidden="true"
    >
      <Check className="w-3.5 h-3.5" strokeWidth={3} />
    </span>
  ) : null;

/** Step heading: its number (green once the step is complete), the title, and an optional hint on the right */
const StepHeading: React.FC<{ n: number; done: boolean; id: string; children: React.ReactNode; aside?: React.ReactNode }> = ({
  n,
  done,
  id,
  children,
  aside,
}) => (
  <div className="flex items-center gap-2.5 mb-3.5">
    <span
      className={`bk-ease grid place-items-center w-7 h-7 shrink-0 rounded-full text-[13px] font-bold tabular-nums ${
        done ? 'bg-[#118656] text-white' : 'bg-[#E9EDF3] text-[#4A5B75]'
      }`}
      aria-hidden="true"
    >
      {n}
    </span>
    <p id={id} className="flex-1 min-w-0 text-[14px] sm:text-[15px] font-bold uppercase tracking-[0.06em] text-[#3A4D6B] leading-snug">
      {children}
    </p>
    {aside}
  </div>
);

const FieldError: React.FC<{ id: string; text?: string }> = ({ id, text }) =>
  text ? (
    <p id={id} role="alert" className="mt-1.5 text-sm font-medium text-red-700 flex items-center gap-1.5">
      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{text}</span>
    </p>
  ) : null;

/**
 * Home, part 2: the booking form, as four step cards.
 * - Tablet and desktop (768px and up): two rows, [Clinic | Date] then [Time | Patient details].
 * - Phones: one column in that order (the times stay a swipeable row).
 * A progress header (heading, %, the five things needed) sticks under the site header, and a booking bar
 * (chosen date, time, clinic, offer, Confirm) sticks to the bottom, above the phone tab bar. Both are CSS
 * sticky inside the booking block, so they only show while it is on screen and stop at its end.
 * Availability is live from the backend; nothing is invented.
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
  const submitErrorRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (submitError) submitErrorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [submitError]);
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

  // ---- Sticky parts: the progress header sits under the site header (its real height, kept current) ----
  useEffect(() => {
    const section = sectionRef.current;
    const header = document.querySelector<HTMLElement>('body header');
    if (!section || !header) return;
    const apply = () => section.style.setProperty('--site-header-h', `${Math.round(header.getBoundingClientRect().height)}px`);
    apply();
    if (!('ResizeObserver' in window)) return;
    const ro = new ResizeObserver(apply);
    ro.observe(header);
    return () => ro.disconnect();
  }, []);

  // ---- While the booking section is on screen, the floating contact buttons (desktop Call / WhatsApp / Book
  // pill, phone call button) fade out so only the booking bar is at the bottom; they return when it leaves.
  // One observer; a class on <html> (index.css: html.booking-in-view .float-contact).
  const formElRef = useRef<HTMLFormElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const section = sectionRef.current;
    const root = document.documentElement;
    if (!section || !('IntersectionObserver' in window)) return;
    // "In view" once the section reaches the lower fifth of the screen; a single boundary, so no flicker
    const io = new IntersectionObserver(([entry]) => root.classList.toggle('booking-in-view', entry.isIntersecting), {
      rootMargin: '0px 0px -20% 0px',
    });
    io.observe(section);
    return () => {
      io.disconnect();
      root.classList.remove('booking-in-view');
    };
  }, []);

  // ---- Hover spotlight (mouse only): one listener on the form moves a soft highlight inside the card
  // under the pointer, through two CSS variables. Touch and pen do nothing; CSS turns it off for touch
  // screens and reduced motion.
  const spotFrame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(spotFrame.current), []);
  const onSpotMove = (e: React.PointerEvent<HTMLFormElement>) => {
    if (e.pointerType !== 'mouse') return;
    const card = (e.target as Element).closest<HTMLElement>('.bk-spot');
    if (!card) return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(spotFrame.current);
    spotFrame.current = requestAnimationFrame(() => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--spot-x', `${clientX - r.left}px`);
      card.style.setProperty('--spot-y', `${clientY - r.top}px`);
    });
  };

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
    if (name === 'patientName') {
      // Tidy accidental spaces where the patient can see it (the same cleaning is sent to the backend)
      const tidy = cleanName(value);
      if (tidy !== value) setFormData(prev => ({ ...prev, patientName: tidy }));
      setError(name, nameError(value));
    }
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
    // The patient just picked a time themselves (clinic and date are already chosen, or no times would show):
    // take them to the name field, unless a valid name is already there (changing the time later).
    if (formRef.current.preferredDate && nameError(formRef.current.patientName)) setNameFocusTick(n => n + 1);
  };

  // Focus the name field after the time is picked: runs after that render (the field is mounted and the
  // choice is on screen), once per pick, never on page load. Scrolls only as far as needed, clear of the
  // sticky header and bar (index.css scroll margins), and without animation for reduced motion.
  const [nameFocusTick, setNameFocusTick] = useState(0);
  useEffect(() => {
    if (!nameFocusTick) return;
    const input = nameInputRef.current;
    if (!input || input.disabled) return;
    input.focus({ preventScroll: true });
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    input.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  }, [nameFocusTick]);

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
        // GA4 (only if configured): the clinic and status, never the patient's details
        gaEvent('book_appointment', { location: res.locationId, booking_status: res.status, ...(fromQr ? { source: 'qr' } : {}) });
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
    // Unlock audio inside this click so the success chime can play when the backend confirms (no sound now)
    primeChime();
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
    primeChime();
    if (lastAttempt.current) submitBooking(lastAttempt.current.payload, lastAttempt.current.snapshot);
  };

  /** Back to the form: keeps clinic, date and phone (a relative can book quickly); clears name and time; consent starts ticked again. */
  const bookAnother = () => {
    setFormData(prev => ({ ...prev, patientName: '', preferredTime: '', joinWaitlist: false, website: '', consent: true }));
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
  const nameOk = !nameError(formData.patientName);
  const phoneOk = validatePhone(formData.phoneNumber);
  const progressInput = {
    date: formData.preferredDate,
    time: formData.preferredTime,
    nameOk,
    phoneOk,
    consent: formData.consent,
    submitted: isSubmitted,
  };
  const track = bookingTrack(progressInput);
  const progress = bookingProgress(progressInput);
  // The Confirm button stays disabled until nothing is missing
  const need = nextNeed(progressInput);
  const goToNeed = () => {
    if (need) document.getElementById(NEED_FOCUS_ID[need])?.focus();
  };
  const area = clinicFor(branchId, lang).area;

  const currentStep = need === 'date' ? 2 : need === 'time' ? 3 : need ? 4 : 0;
  const availData = availability.data?.locationId === branchId ? availability.data : null;
  const shortDate = (d: string) => formatDate(d, { weekday: 'long', day: 'numeric', month: 'long' });
  // The step the progress header marks as "now" (the first one not done)
  const nowStep = isSubmitted ? -1 : track.findIndex(x => !x.done);

  return (
    <section id="appointment" ref={sectionRef} aria-labelledby="appointment-heading" className="booking-ambient pb-8 sm:pb-10 lg:pb-14 overflow-x-clip">
      {/* The booking block: the progress header and the booking bar stick only inside it */}
      <div className="relative">
        {/* Sticky progress header: full width under the site header; scrolls away with the end of the block */}
        <div className="booking-progress z-30 mx-[calc(50%-50vw)] bg-white/95 backdrop-blur-md border-b border-[#E4EAF3] shadow-[0_6px_18px_-14px_rgba(16,43,96,0.35)]">
          {/* Phones: the heading above one row of [five steps | %]. From 768px: heading, steps and % on one line. */}
          <div className="site-container max-w-[1120px] py-2 sm:py-2.5 flex flex-col md:flex-row md:items-center gap-1 md:gap-6">
            <p className="md:shrink-0 min-w-0 truncate font-display text-[15px] sm:text-[17px] lg:text-[18px] font-bold text-navy" aria-hidden="true">
              {t('nav.requestAppointment')}
            </p>
            <div className="flex-1 min-w-0 flex items-center gap-2.5 sm:gap-4 lg:gap-5">
              {/* Clinic -> Date -> Time -> Name -> Mobile: one shared track in five touching sections, each label
                  centred under its section; always one row */}
              <div className="flex-1 min-w-0">
                <div className="flex h-1.5 sm:h-2 rounded-full overflow-hidden bg-[#E3E8F0]" aria-hidden="true">
                  {track.map((step, i) => {
                    const done = isSubmitted || step.done;
                    const now = i === nowStep;
                    return (
                      <span
                        key={step.key}
                        className={`flex-1 h-full transition-colors duration-500 ease-out ${done ? 'bg-[#16A36A]' : now ? 'bg-[#1769E8]' : 'bg-transparent'}`}
                      />
                    );
                  })}
                </div>
                <ol className="mt-1 grid grid-cols-5">
                  {track.map((step, i) => {
                    const done = isSubmitted || step.done;
                    const now = i === nowStep;
                    return (
                      <li
                        key={step.key}
                        className={`min-w-0 px-0.5 text-center truncate whitespace-nowrap text-[10.5px] min-[390px]:text-[11px] sm:text-[13px] leading-tight ${
                          done ? 'font-semibold text-navy' : now ? 'font-bold text-[#1769E8]' : 'font-medium text-[#6B7A90]'
                        }`}
                      >
                        {t(`booking.track.${step.key}`)}
                        <span className="sr-only">: {done ? t('booking.track.done') : t('booking.track.todo')}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>
              <span
                role="progressbar"
                aria-label={t('booking.progress')}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                className="shrink-0 min-w-[3ch] text-right text-[18px] sm:text-[20px] lg:text-[22px] font-bold leading-none text-[#0F7F4F] tabular-nums"
              >
                {progress}%
              </span>
            </div>
          </div>
        </div>

        <div className="site-container max-w-[1120px] pt-6 sm:pt-8">
          <div className="text-center lg:text-left">
            <h2 id="appointment-heading" className="font-display text-[26px] sm:text-[30px] lg:text-[34px] font-semibold text-navy leading-tight">
              {t('nav.requestAppointment')}
            </h2>
            <p className="mt-1.5 text-[15px] sm:text-[16px] text-muted">{t('booking.intro.text')}</p>
          </div>

          {!isSubmitted ? (
            <form ref={formElRef} onSubmit={handleSubmit} onPointerMove={onSpotMove} noValidate className="booking-form mt-5 sm:mt-6">
              {/* Two rows from 768px: [Clinic | Date], [Time | Patient details]; one column on phones */}
              <fieldset
                disabled={submitting}
                className="min-w-0 border-0 p-0 m-0 grid grid-cols-1 md:grid-cols-[minmax(0,1.38fr)_minmax(0,1fr)] gap-3.5 sm:gap-4 lg:gap-5"
              >
                {/* 1. Clinic */}
                <div role="group" aria-labelledby={ids.clinicLabel} className={stepCard(false)}>
                  <StepHeading n={1} done id={ids.clinicLabel}>
                    {t('booking.steps.clinic')}
                  </StepHeading>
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
                          className={`bk-ease bk-spot relative min-h-[88px] sm:min-h-[104px] px-3.5 py-3 sm:px-5 sm:py-4 rounded-2xl border text-left flex flex-col justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769E8]/45 focus-visible:ring-offset-2 ${
                            selected
                              ? 'bk-clinic-on border-transparent text-white'
                              : 'bg-[#F2F7FF] border-[#C9DAF3] text-navy hover:border-[#1769E8]/60 hover:bg-[#EAF3FF]'
                          }`}
                        >
                          {/* Tick: the chosen clinic is marked by shape as well as colour */}
                          {selected && (
                            <span className="bk-settle absolute top-2.5 right-2.5 grid place-items-center w-5 h-5 rounded-full bg-white text-[#1769E8]" aria-hidden="true">
                              <Check className="w-3 h-3" strokeWidth={3.5} />
                            </span>
                          )}
                          <span className="block pr-5 text-[16px] sm:text-[18px] font-bold leading-snug">{c.area}</span>
                          <span className={`block mt-1 text-[13px] sm:text-[14.5px] leading-snug ${selected ? 'text-white/90' : 'text-[#4A5B75]'}`}>{hoursFor(id)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Date */}
                <div id={ids.dates} tabIndex={-1} className={`${stepCard(currentStep === 2)} focus:outline-none`}>
                  <StepHeading n={2} done={!!formData.preferredDate} id={ids.dateLabel}>
                    {t('booking.slots.dateLabel')}
                    <span className="text-[#6B7A90]"> · {weekHeading(weekStart(availData), formatDate)}</span>
                  </StepHeading>
                  <DateStrip
                    locationId={branchId}
                    data={availData}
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

                {/* 3. Time */}
                <div id="booking-times" tabIndex={-1} className={`${stepCard(currentStep === 3)} focus:outline-none`}>
                  <StepHeading
                    n={3}
                    done={!!formData.preferredTime}
                    id={ids.timeLabel}
                    aside={
                      need === 'time' && day && bookableCount(day) > 0 ? (
                        <span className="shrink-0 text-[14px] sm:text-[15px] font-semibold text-[#1769E8]">
                          <span aria-hidden="true">👇 </span>
                          {t('booking.slots.pickHint')}
                        </span>
                      ) : undefined
                    }
                  >
                    {t('booking.slots.timeLabel')}
                  </StepHeading>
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
                  {formData.joinWaitlist && chosenSlot && (
                    <p className="mt-2 text-[14px] font-medium text-[#7A5410]">{t('booking.slots.waitlistHint', { pos: chosenSlot.waitlistCount + 1 })}</p>
                  )}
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

                {/* 4. Patient details: name, mobile, contact permission */}
                <div role="group" aria-labelledby="booking-details-label" className={`${stepCard(currentStep === 4)} bk-spot bk-spot--panel space-y-4`}>
                  <StepHeading n={4} done={nameOk && phoneOk && formData.consent} id="booking-details-label">
                    {t('booking.steps.details')}
                  </StepHeading>

                  <div>
                    <label htmlFor="patientName" className={FIELD_LABEL}>
                      {t('booking.fields.name.label')}
                    </label>
                    <div className="relative">
                      <input
                        ref={nameInputRef}
                        type="text"
                        id="patientName"
                        name="patientName"
                        autoComplete="name"
                        autoCapitalize="words"
                        enterKeyHint="next"
                        maxLength={60}
                        value={formData.patientName}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder={t('booking.fields.name.placeholder')}
                        className={inputClass(!!errors.patientName)}
                        aria-invalid={!!errors.patientName}
                        aria-describedby={errors.patientName ? 'patientName-error' : undefined}
                      />
                      <FieldOk show={!errors.patientName && nameOk} />
                    </div>
                    <FieldError id="patientName-error" text={errorText('patientName')} />
                  </div>

                  <div>
                    <label htmlFor="phoneNumber" className={FIELD_LABEL}>
                      {t('booking.fields.phone.label')}
                    </label>
                    <div className="flex gap-2">
                      {/* India's code, shown for clarity; the number may also be typed or pasted with +91 */}
                      <span
                        className="shrink-0 grid place-items-center w-[62px] h-[56px] rounded-xl border border-[#CFDBEA] bg-[#F8FAFD] text-[17px] font-semibold text-navy tabular-nums"
                        aria-hidden="true"
                      >
                        +91
                      </span>
                      <div className="relative flex-1 min-w-0">
                        <input
                          type="tel"
                          id="phoneNumber"
                          name="phoneNumber"
                          autoComplete="tel-national"
                          inputMode="numeric"
                          enterKeyHint="done"
                          maxLength={14}
                          value={formData.phoneNumber}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder={t('booking.fields.phone.placeholder')}
                          className={inputClass(!!errors.phoneNumber)}
                          aria-invalid={!!errors.phoneNumber}
                          aria-describedby={errors.phoneNumber ? 'phoneNumber-error phone-help' : 'phone-help'}
                        />
                        <FieldOk show={!errors.phoneNumber && phoneOk} />
                      </div>
                    </div>
                    <p id="phone-help" className="mt-1.5 text-[13px] text-[#5B6B82]">
                      {t('booking.fields.phone.help')}
                    </p>
                    <FieldError id="phoneNumber-error" text={errorText('phoneNumber')} />
                  </div>

                  {/* Honeypot: hidden from people and assistive tech; bots tend to fill it */}
                  <div aria-hidden="true" className="absolute -left-[10000px] top-auto w-px h-px overflow-hidden">
                    <label htmlFor="website">Website</label>
                    <input type="text" id="website" name="website" tabIndex={-1} autoComplete="off" value={formData.website} onChange={handleChange} />
                  </div>

                  {/* Contact permission: ticked when the form opens; the patient may untick it, and then booking is blocked */}
                  <div>
                    <label
                      className={`bk-ease flex items-start gap-2.5 px-3 py-2.5 rounded-xl border cursor-pointer ${
                        errors.consent
                          ? 'border-red-500 bg-red-50/60'
                          : formData.consent
                          ? 'border-[#1769E8] bg-[#F2F7FF]'
                          : 'border-[#CFDBEA] bg-[#F8FAFD] hover:border-[#1769E8]/60'
                      }`}
                    >
                      <input
                        type="checkbox"
                        id="consent"
                        name="consent"
                        checked={formData.consent}
                        onChange={handleChange}
                        required
                        className="mt-[2px] shrink-0 w-[19px] h-[19px] rounded border-[#9FB3CF] text-[#1769E8] focus:ring-[#1769E8] focus:ring-offset-1"
                        aria-invalid={!!errors.consent}
                        aria-describedby={errors.consent ? 'consent-error' : undefined}
                      />
                      <span className="text-[14px] text-[#2B3D5A] leading-[1.45]">{t('booking.fields.consent')}</span>
                    </label>
                    <FieldError id="consent-error" text={errorText('consent')} />
                  </div>

                  {/* Booking errors: always mounted so screen readers announce them */}
                  <div ref={submitErrorRef} aria-live="assertive" className="empty:hidden">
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

                </div>
              </fieldset>

              {/* Sticky appointment summary and Confirm: full width at the bottom (above the phone tab bar) while
                  the form is on screen; rests here, under the patient details, at the end of the form. */}
              <div
                ref={barRef}
                role="region"
                aria-label={t('booking.bar.label')}
                className="booking-bar z-30 mt-5 mx-[calc(50%-50vw)] bg-white/95 backdrop-blur-md border-t border-[#E4EAF3] shadow-[0_-10px_28px_-18px_rgba(16,43,96,0.38)]"
              >
                <div className="site-container max-w-[1120px] py-2.5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-5">
                  <div className="flex-1 min-w-0 flex items-center gap-3 sm:gap-4">
                    <AnalogClock
                      time={chosenSlot?.time ?? '10:10'}
                      selected={!!chosenSlot}
                      ticking={!!chosenSlot}
                      className={`w-12 h-12 sm:w-[68px] sm:h-[68px] lg:w-[76px] lg:h-[76px] shrink-0 ${chosenSlot ? '' : 'opacity-60'}`}
                    />
                    {/* key: a short fade whenever the clinic, date or time changes */}
                    <div key={`${branchId} ${formData.preferredDate} ${formData.preferredTime}`} className="selected-time-in flex-1 min-w-0">
                      <p className="hidden sm:flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-[#9A6B12]">
                        <span className="w-2 h-2 rounded-full bg-[#16A36A]" aria-hidden="true" />
                        {t('booking.summary.heading')}
                      </p>
                      <p className="font-display text-[20px] sm:text-[26px] lg:text-[28px] font-bold text-navy leading-tight tabular-nums truncate">
                        {chosenSlot ? chosenSlot.label : t('booking.slots.pickHint')}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-[13px] sm:text-[15px] font-semibold text-[#2B3D5A]">
                        {formData.preferredDate && (
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <CalendarDays className="w-4 h-4 shrink-0 text-[#A87420]" aria-hidden="true" />
                            <span className="truncate sm:hidden">{formatDate(formData.preferredDate, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                            <span className="truncate hidden sm:inline">{shortDate(formData.preferredDate)}</span>
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 min-w-0">
                          <MapPin className="w-4 h-4 shrink-0 text-[#A87420]" aria-hidden="true" />
                          <span className="truncate">{area}</span>
                        </span>
                      </p>
                    </div>
                    {/* Free check-up offer: only while the clinic's offer campaign is running */}
                    {offerActive && (
                      <span
                        className="shrink-0 self-start sm:self-center inline-flex items-center gap-1 px-2 py-1 sm:px-2.5 rounded-full bg-gradient-to-b from-[#FFF7E2] to-[#FCEBC0] border border-[#D9A441] text-[12px] sm:text-[13px] font-bold text-[#5C3F08]"
                        title={offer?.endDate ? t('booking.offer.until', { date: formatDate(offer.endDate, { day: 'numeric', month: 'long' }) }) : undefined}
                      >
                        <Gift className="w-3.5 h-3.5 shrink-0 text-[#9A6B12]" aria-hidden="true" />
                        <span className="sr-only min-[400px]:not-sr-only">{t('booking.offer.badge')}</span>
                      </span>
                    )}
                  </div>
                  <div className="sm:w-[300px] lg:w-[360px] shrink-0">
                    {/* Looks disabled until everything is valid. A tap then shows what is missing (and moves to it)
                        instead of sending; nothing is ever sent from here without passing the same checks. */}
                    <button
                      type="submit"
                      disabled={submitting}
                      aria-disabled={!!need || submitting}
                      aria-busy={submitting}
                      className="bk-submit w-full h-12 sm:h-14 flex items-center justify-center gap-2 px-6 rounded-xl sm:rounded-2xl font-semibold text-[16px] sm:text-[18px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0866E9]/50 focus-visible:ring-offset-2 disabled:cursor-wait"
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
                    {need ? (
                      <button
                        type="button"
                        onClick={goToNeed}
                        disabled={submitting}
                        className="hidden sm:block mx-auto mt-1.5 max-w-full truncate text-[13px] font-semibold text-[#1769E8] underline underline-offset-2 decoration-[#1769E8]/40 hover:decoration-[#1769E8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769E8]/45 rounded"
                      >
                        {t(`booking.bar.need.${need}`)}
                      </button>
                    ) : (
                      <p className="hidden sm:flex mt-1.5 items-center justify-center gap-1 text-[13px] font-semibold text-[#2B3D5A]">
                        <Check className="w-3.5 h-3.5 shrink-0 text-[#118656]" strokeWidth={3} aria-hidden="true" />
                        <span className="truncate">{t('booking.bar.ready')}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </form>
          ) : (
            result &&
            submittedData && (
              <div className="mt-6">
                <BookingSuccess result={result} patientName={submittedData.patientName} headingRef={successRef} onBookAnother={bookAnother} />
              </div>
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

  // Celebration melody: this view only exists after the backend confirmed the booking. It plays while the
  // receipt is open and stops the moment it closes ("Book another", leaving the page) or the tab is hidden.
  // Never for a waitlist place; re-renders do not restart it (it depends on the booking only).
  const bookingKey = result.bookingId || `${result.locationId} ${result.date} ${result.slotTime}`;
  useEffect(() => {
    if (waitlisted) return;
    return startCelebration();
  }, [waitlisted, bookingKey]);

  const rows = [
    { key: 'clinic', label: t('confirmation.summary.clinic'), value: clinicName },
    { key: 'date', label: t('confirmation.summary.date'), value: date },
    { key: 'time', label: t('confirmation.summary.time'), value: result.slotLabel },
    ...(waitlisted ? [{ key: 'status', label: t('confirmation.summary.status'), value: status }] : []),
  ];

  return (
    <div
      className={`bk-success-in relative max-w-xl mx-auto text-center rounded-3xl px-4 py-6 sm:px-8 sm:py-8 ${
        waitlisted ? 'bk-waitlist-card' : 'bk-receipt'
      }`}
    >
      {/* Celebration only for a confirmed booking (never a waitlist place): an opening burst, then a gentle
          drift that lasts while the receipt is open (fixed number of particles, CSS only) */}
      {!waitlisted && <AmbientConfetti />}
      {!waitlisted && <Confetti />}
      {!waitlisted && <SideConfetti />}
      <div className="relative z-10">
      {waitlisted ? (
        <span className="mx-auto grid place-items-center w-16 h-16 rounded-full bg-[#FFF3D6] ring-1 ring-[#D9A441]/50" aria-hidden="true">
          <Hourglass className="w-8 h-8 text-[#9A6B12]" strokeWidth={2} />
        </span>
      ) : (
        <span className="relative mx-auto block w-16 h-16">
          {/* Soft glow that breathes while the receipt is open */}
          <span className="bk-halo absolute -inset-3 rounded-full" aria-hidden="true" />
        <svg viewBox="0 0 64 64" className="relative w-16 h-16" aria-hidden="true">
          <circle cx="32" cy="32" r="30" fill="#EAF8F0" />
          <circle cx="32" cy="32" r="28" fill="none" stroke="#16A36A" strokeWidth="3" strokeLinecap="round" transform="rotate(-90 32 32)" className="bk-check-circle" />
          <path d="M20 33 L28 41 L44 24" fill="none" stroke="#0F7F4F" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="bk-check-mark" />
        </svg>
        </span>
      )}
      <h3 ref={headingRef} tabIndex={-1} className="mt-3 font-display text-[26px] sm:text-[30px] font-semibold text-navy focus:outline-none">
        {waitlisted ? t('confirmation.titleWaitlisted', { pos: result.waitlistPos ?? '' }) : t('confirmation.titleConfirmed')}
      </h3>
      {/* Free check-up: only when the backend tagged THIS booking with the offer (nothing assumed here) */}
      {result.offer && (
        <p
          role="status"
          className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-b from-[#FFF4D6] to-[#FBE3A6] border border-[#D9A441] text-[16px] font-bold text-[#5C3F08] shadow-[0_6px_16px_-8px_rgba(168,116,32,0.6)]"
        >
          <span aria-hidden="true">🎁</span>
          {t('confirmation.offer.title')}
        </p>
      )}
      <p className="mt-2 text-[15px] text-muted">
        <Trans
          t={t}
          i18nKey={waitlisted ? 'confirmation.textWaitlisted' : 'confirmation.textConfirmed'}
          values={{ name: patientName, pos: result.waitlistPos ?? '', time: result.slotLabel, date }}
          components={{ b: <strong className="text-navy font-semibold" /> }}
        />
      </p>

      <div className="mt-6 rounded-2xl bg-white/90 border border-[#E8D7AE] shadow-[0_1px_2px_rgba(122,84,16,0.06)] overflow-hidden">
        {/* The backend's own Booking ID (never made up here) */}
        {result.bookingId && (
          <div className="px-4 py-4 border-b border-dashed border-[#E3C88E] bg-[#FFFCF5]">
            <p className="text-[13px] font-semibold uppercase tracking-wider text-[#7A5410]">{t('confirmation.summary.bookingId')}</p>
            <p className="mt-1 font-mono text-[26px] sm:text-[30px] font-bold tracking-wide text-navy select-all">{result.bookingId}</p>
          </div>
        )}
        <dl className="px-4 text-left text-[15px] divide-y divide-[#EFE5CF]">
          {rows.map(r => (
            <div key={r.key} className="flex justify-between gap-4 py-2.5">
              <dt className="text-muted shrink-0">{r.label}</dt>
              <dd className="font-semibold text-navy text-right">{r.value}</dd>
            </div>
          ))}
        </dl>
      </div>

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
          className="inline-flex items-center justify-center gap-2 h-[52px] px-4 rounded-xl bg-blue hover:bg-blue-2 text-white font-semibold text-[15px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue/50 focus-visible:ring-offset-2"
        >
          <CalendarPlus className="w-5 h-5 shrink-0" aria-hidden="true" />
          {t('confirmation.bookAnother')}
        </button>
      </div>

      </div>
    </div>
  );
};

/**
 * While the receipt is open: 16 soft particles (blue, green, champagne) drift slowly down and fade, on
 * staggered loops. A fixed set (nothing accumulates), transform/opacity only; hidden for reduced motion.
 * Gone the moment the receipt closes (it unmounts).
 */
const AMBIENT = Array.from({ length: 16 }, (_, i) => ({
  left: 4 + ((i * 41) % 92),
  size: 4 + (i % 3) * 1.5,
  round: i % 4 === 1,
  color: ['#1769E8', '#16A36A', '#D9A441', '#9CC3F7', '#7FD8AE', '#E9C77E'][i % 6],
  duration: 9 + ((i * 7) % 6),
  delay: -((i * 1.37) % 12),
  sway: ((i * 29) % 36) - 18,
  rot: 120 + ((i * 53) % 240),
}));

const AmbientConfetti: React.FC = () => (
  <div className="booking-confetti-ambient pointer-events-none absolute inset-0 overflow-hidden rounded-3xl" aria-hidden="true">
    {AMBIENT.map((p, i) => (
      <span
        key={i}
        className="absolute -top-3"
        style={
          {
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${p.round ? p.size : p.size * 1.7}px`,
            borderRadius: p.round ? '9999px' : '1.5px',
            background: p.color,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            '--sway': `${p.sway}px`,
            '--rot': `${p.rot}deg`,
          } as React.CSSProperties
        }
      />
    ))}
  </div>
);

/** A short, quiet burst in blue, green and champagne gold (about 1.5 s, once); nothing for reduced motion (index.css) */
const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  left: 6 + ((i * 37) % 88),
  delay: (i % 6) * 70,
  drift: ((i * 53) % 60) - 30,
  color: ['#1769E8', '#16A36A', '#D9A441', '#7FB0F5', '#5FD3A0'][i % 5],
  rotate: (i * 47) % 360,
}));

/**
 * Two small pops on the card's left and right edges (once, about 1.3 s): particles start at the edge and
 * move outward, away from the text and Booking ID. Blue, green and champagne gold.
 * Nothing for reduced motion (index.css).
 */
const SIDE_COLORS = ['#1769E8', '#16A36A', '#D9A441', '#BFDBFE', '#5FD3A0', '#E9C77E'];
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
