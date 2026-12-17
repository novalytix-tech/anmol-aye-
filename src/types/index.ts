/** Text (title, shortDesc, detailedDesc, tag, keyBenefits) is in src/locales: services.items.<id>.* */
export interface ServiceItem {
  id: string;
  category: 'primary' | 'specialty' | 'diagnostic';
  icon: string;
}

/** FAQ entry; its text is in src/locales (faq.items.<id>) */
export interface FaqItem {
  id: string;
}

export interface AppointmentFormData {
  patientName: string;
  phoneNumber: string;
  /** Backend date, "yyyy-MM-dd", picked from the availability day chips */
  preferredDate: string;
  /** Backend slot time, "HH:mm", picked from the time dropdown ("" when none is chosen) */
  preferredTime: string;
  consent: boolean;
  /** True when the chosen slot is full and the patient is joining its waitlist */
  joinWaitlist: boolean;
  /** Honeypot field; real visitors never see or fill it */
  website: string;
}

// ---------------------------------------------------------------------------
// Booking API (Apps Script backend, see apps-script/README.md)
// ---------------------------------------------------------------------------

export type ApiErrorCode =
  | 'VALIDATION'
  | 'DUPLICATE_PATIENT'
  | 'PHONE_DAILY_LIMIT'
  | 'SLOT_FULL'
  | 'WAITLIST_FULL'
  | 'BLOCKED'
  | 'CLOSED'
  /** The branch's weekly closed day (e.g. Sunday) */
  | 'CLOSED_DAY'
  | 'OUT_OF_WINDOW'
  /** Reception booking/reschedule outside the next open days */
  | 'OUTSIDE_WINDOW'
  /** Reception booking/reschedule into a slot on today whose end time has passed */
  | 'SLOT_ENDED'
  | 'PAST_DATE'
  | 'RATE_LIMIT'
  | 'REJECTED'
  | 'NOT_FOUND'
  | 'AUTH'
  | 'BAD_PASSWORD'
  | 'NOT_CONFIGURED'
  | 'BUSY'
  | 'BAD_REQUEST'
  | 'SERVER'
  /** Added by the client: no response, timeout, or an unreadable response */
  | 'NETWORK';

/** Request parameter the backend blames for an error, when it is one specific input */
export type ApiErrorField = 'name' | 'phone' | 'age' | 'reason' | 'notes' | 'date' | 'slotTime' | 'locationId';

export interface ApiError {
  ok: false;
  error: string;
  code: ApiErrorCode;
  field?: ApiErrorField;
}

export type ApiResult<T> = ({ ok: true } & T) | ApiError;

export interface ClinicLocation {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  /** e.g. "11:00 AM" */
  startLabel?: string;
  endLabel?: string;
  slotMinutes: number;
  slotsPerDay: number;
  /** Weekly closed days, e.g. ["Sunday"] (missing on older backend deployments) */
  closedDays?: string[];
}

export interface LocationsData {
  locations: ClinicLocation[];
  daysAhead: number;
  bookingCutoffMinutes: number;
  waitlistCap: number;
  clinicWhatsApp: string;
}

export type SlotStatus = 'available' | 'full' | 'blocked' | 'past';

export interface AvailabilitySlot {
  /** "HH:mm" */
  time: string;
  /** e.g. "11:15 AM" */
  label: string;
  status: SlotStatus;
  waitlistCount: number;
  waitlistOpen: boolean;
}

export interface AvailabilityDay {
  /** "yyyy-MM-dd" */
  date: string;
  /** e.g. "Tue, 1 Dec" */
  label: string;
  isToday: boolean;
  slots: AvailabilitySlot[];
}

export interface AvailabilityData {
  locationId: string;
  locationName: string;
  slotMinutes: number;
  waitlistCap: number;
  bookingCutoffMinutes: number;
  generatedAt: string;
  days: AvailabilityDay[];
}

export interface BookingPayload {
  name: string;
  phone: string;
  locationId: string;
  date: string;
  slotTime: string;
  joinWaitlist: boolean;
  /** Honeypot; must stay empty */
  website: string;
}

export type BookingStatus = 'Confirmed' | 'Waitlisted';

export interface BookingResult {
  bookingId: string;
  status: BookingStatus;
  waitlistPos: number | null;
  locationId: string;
  locationName: string;
  date: string;
  dateLabel: string;
  slotTime: string;
  slotLabel: string;
  source: string;
  /** Offer tag (e.g. FREE_CHECKUP_DEC) when this website booking qualifies, else null */
  offer?: string | null;
}


// ---------------------------------------------------------------------------
// Reception dashboard (admin actions)
// ---------------------------------------------------------------------------

export type BookingFullStatus = 'Confirmed' | 'Waitlisted' | 'Cancelled' | 'Arrived' | 'Completed' | 'NoShow';
/** Statuses reception can set. "Confirmed" is only accepted as an undo of Arrived / Completed / NoShow. */
export type SettableStatus = 'Arrived' | 'Completed' | 'NoShow' | 'Cancelled' | 'Confirmed';
export type BookingSource = 'Online' | 'WalkIn' | 'Reception';

/** A booking as the admin actions return it */
export interface AdminBooking {
  bookingId: string;
  createdAt: string;
  name: string;
  phone: string;
  age: number | null;
  reason: string;
  locationId: string;
  date: string;
  dateLabel: string;
  slotTime: string;
  slotLabel: string;
  status: BookingFullStatus;
  waitlistPos: number | null;
  source: string;
  notes: string;
  updatedAt: string;
  updatedBy: string;
  /** Offer tag for website bookings made during an offer (e.g. FREE_CHECKUP_DEC), else null */
  offer?: string | null;
  /** listBookings only: the time is not on the clinic's current slot grid (SlotMinutes changed since) */
  offGrid?: boolean;
}

export interface SummarySlot {
  time: string;
  label: string;
  /** True only for today's slots whose end time has passed (India time) */
  ended?: boolean;
}

export interface LocationSummary {
  locationId: string;
  locationName: string;
  /** The clinic's current SlotMinutes (missing on older deployments) */
  slotMinutes?: number;
  totalSlots: number;
  bookedSlots: number;
  blockedSlots: number;
  freeSlots: number;
  counts: Record<BookingFullStatus, number>;
  /** Every slot of the day (added to the backend with the dashboard; missing on older deployments) */
  slots?: SummarySlot[];
  /** True on the branch's weekly closed day; existing bookings are still listed */
  closed?: boolean;
  /** e.g. "Sunday" when closed */
  closedDay?: string | null;
}

export interface BlockedEntry {
  locationId: string;
  date: string;
  slotTime: string | null;
  wholeDay: boolean;
  reason: string;
  /** A slot held by a booking reception does not see (QR table tent): not a real block, so it cannot be unblocked */
  taken?: boolean;
}

export interface BookingListData {
  date: string;
  dateLabel: string;
  bookings: AdminBooking[];
  summary: LocationSummary[];
  blocked: BlockedEntry[];
}

export interface LoginData {
  token: string;
  expiresAt: string;
}

export interface BookingEditFields {
  name?: string;
  phone?: string;
  age?: string;
  reason?: string;
  notes?: string;
}

export interface BookingChange {
  booking: AdminBooking;
  /** Waitlisted booking moved up into the freed slot, or null */
  promoted: AdminBooking | null;
}

export interface WalkInPayload {
  name: string;
  phone: string;
  locationId: string;
  date: string;
  slotTime: string;
  joinWaitlist: boolean;
  age?: string;
  reason?: string;
  notes?: string;
  source: 'WalkIn' | 'Reception';
}

export interface BlockSlotParams {
  locationId: string;
  date: string;
  /** Omit or "" to block the whole day */
  slotTime?: string;
  reason?: string;
}

export interface BlockResult {
  blocked: BlockedEntry;
  /** Confirmed / waitlisted patients already booked in the blocked range */
  affectedBookings: AdminBooking[];
}

// ---------------------------------------------------------------------------
// Campaigns (website banner / pop-up), edited by the clinic in the Campaigns tab
// ---------------------------------------------------------------------------

export interface Campaign {
  id: string;
  type: 'banner' | 'popup';
  startDate: string;
  endDate: string;
  /** First day website bookings get the offer (null when the campaign has no offer) */
  offerStart: string | null;
  offerStartLabel: string | null;
  offerEndLabel: string | null;
  /** True while website bookings are being tagged with the offer */
  offerActive: boolean;
  titleHi: string;
  titleEn: string;
  /** One list item per line; a blank line separates the closing note */
  bodyHi: string;
  bodyEn: string;
  imageUrl: string | null;
  ctaLabelHi: string;
  ctaLabelEn: string;
  /** Optional Hinglish columns (TitleHinglish, BodyHinglish, CtaLabelHinglish); blank = use English */
  titleHinglish?: string;
  bodyHinglish?: string;
  ctaLabelHinglish?: string;
  offerTag: string | null;
}

export interface CampaignsData {
  campaigns: Campaign[];
}
