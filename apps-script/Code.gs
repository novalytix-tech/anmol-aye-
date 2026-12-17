/**
 * Anmol Eye Clinic — appointment booking backend (Google Apps Script Web App)
 *
 * The bound Google Sheet is the database. The website calls this script with fetch():
 *   GET  <exec-url>?action=getAvailability&locationId=yashoda      (read-only public actions)
 *   POST <exec-url>  body: JSON string, header Content-Type: text/plain   (everything)
 *
 * Every response is JSON: { ok: true, ... } or { ok: false, error: "message", code?: "CODE" }.
 * All dates/times are Asia/Kolkata. Dates are "yyyy-MM-dd", times are "HH:mm" (24h).
 *
 * Run setup() once after pasting this file (and again after every code update; it is safe to repeat).
 * Run testAll() any time to self-check.
 */

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const TZ = 'Asia/Kolkata';
const ADMIN_NAME = 'Reception';
const DAY_MS = 24 * 60 * 60 * 1000;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u;
const FORMULA_START_RE = /^[=+\-@]/;
const TEST_DATE_PREFIX = '2099-';
const TEST_TMP_SHEET = '__testAll_tmp';

const SHEET = {
  SETTINGS: 'Settings',
  CONFIG: 'Config',
  BOOKINGS: 'Bookings',
  BLOCKED: 'BlockedSlots',
  SESSIONS: 'Sessions',
  CAMPAIGNS: 'Campaigns',
};

const HEADERS = {
  Settings: ['LocationID', 'LocationName', 'StartTime', 'EndTime', 'SlotMinutes', 'Active', 'ClosedDays'],
  Config: ['Key', 'Value', 'Notes'],
  Bookings: ['BookingID', 'CreatedAt', 'Name', 'Phone', 'Age', 'Reason', 'LocationID', 'Date', 'SlotTime',
    'Status', 'WaitlistPos', 'Source', 'Notes', 'UpdatedAt', 'UpdatedBy', 'Offer'],
  BlockedSlots: ['LocationID', 'Date', 'SlotTime', 'Reason'],
  Sessions: ['TokenHash', 'CreatedAt', 'ExpiresAt'],
  // Website banners / pop-ups, edited by the clinic in the Sheet. OfferStart: first day online
  // bookings get OfferTag (blank = StartDate); the offer ends with EndDate.
  // Hinglish columns: blank = the website shows the En text to Hinglish visitors.
  Campaigns: ['CampaignID', 'Type', 'Active', 'StartDate', 'EndDate', 'OfferStart', 'TitleHi', 'TitleEn', 'BodyHi',
    'BodyEn', 'ImageURL', 'CtaLabelHi', 'CtaLabelEn', 'OfferTag', 'TitleHinglish', 'BodyHinglish', 'CtaLabelHinglish'],
};

// Columns added after launch. Reading works without them (they count as blank), so the website keeps
// working between deploying new code and running setup(), which adds them.
const OPTIONAL_COLUMNS = {
  Campaigns: ['TitleHinglish', 'BodyHinglish', 'CtaLabelHinglish'],
};

// Plain-text ("@") columns, so Sheets never turns "2026-12-03", "11:00", "9876543210" or "-1.75"
// into a date, time or number.
const TEXT_COLUMNS = {
  Settings: ['LocationID', 'LocationName', 'StartTime', 'EndTime', 'ClosedDays'],
  Config: ['Key', 'Value'],
  Bookings: ['BookingID', 'Name', 'Phone', 'Age', 'Reason', 'LocationID', 'Date', 'SlotTime', 'Status', 'Source',
    'Notes', 'UpdatedBy', 'Offer'],
  BlockedSlots: ['LocationID', 'Date', 'SlotTime', 'Reason'],
  Sessions: ['TokenHash'],
  Campaigns: ['CampaignID', 'Type', 'StartDate', 'EndDate', 'OfferStart', 'TitleHi', 'TitleEn', 'BodyHi', 'BodyEn',
    'ImageURL', 'CtaLabelHi', 'CtaLabelEn', 'OfferTag', 'TitleHinglish', 'BodyHinglish', 'CtaLabelHinglish'],
};
// Whole-number columns (Sessions stores epoch milliseconds).
const NUMBER_COLUMNS = {
  Sessions: ['CreatedAt', 'ExpiresAt'],
};
// Free text typed by people. Values starting with = + - @ get a leading apostrophe when written,
// so Sheets keeps them as text, and the apostrophe is removed again when read.
const USER_TEXT_COLUMNS = {
  Bookings: ['Name', 'Reason', 'Notes'],
  BlockedSlots: ['Reason'],
};

// LocationIDs match the BranchId values in the website (src/data/clinicData.ts).
// ClosedDays: comma-separated weekday names ("Sunday", "Sun, Thu"); blank = open every day.
// SlotMinutes can be changed at any time (e.g. 15 -> 10). Bookings made on the old grid stay listed for
// reception (offGrid in listBookings) and can be moved; new bookings are only taken on the current grid.
const DEFAULT_LOCATIONS = [
  ['yashoda', 'Yashoda Nagar', '11:00', '14:00', 10, true, 'Friday'],
  ['kidwai', 'Hemlata Clinic, Kidwai Nagar', '18:00', '20:00', 10, true, 'Saturday, Sunday'],
];

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const DEFAULT_CAMPAIGNS = [
  {
    CampaignID: 'FREE_CHECKUP_DEC', Type: 'banner', Active: true, StartDate: '2026-12-02', EndDate: '2026-12-15',
    OfferStart: '2026-12-05',
    TitleHi: '5 से 15 दिसंबर तक वेबसाइट से बुक करें और पाएं मुफ्त जांच',
    TitleEn: 'Book through the website between 5 and 15 December and get a free check-up',
    BodyHi: '', BodyEn: '', ImageURL: '', CtaLabelHi: 'अभी बुक करें', CtaLabelEn: 'Book now', OfferTag: 'FREE_CHECKUP_DEC',
    TitleHinglish: '5 se 15 December tak website se book karein aur paayein muft jaanch',
    BodyHinglish: '', CtaLabelHinglish: 'Abhi book karein',
  },
  {
    CampaignID: 'CATARACT_AWARENESS', Type: 'popup', Active: true, StartDate: '2026-12-02', EndDate: '2026-12-31',
    OfferStart: '',
    TitleHi: 'मोतियाबिंद के क्या लक्षण होते हैं?',
    TitleEn: 'Signs of cataract',
    BodyHi: [
      'नज़र में धुंधलापन आ जाना', 'रात को कम दिखना', 'दोहरी नज़र/छाया', 'रंग धुंधले या बदले हुए दिखना',
      'चकाचौंध/आभामंडल बनना (तेज़ धूप या रोशनी से चकाचौंध)', 'चश्मे का नंबर बार-बार बदल जाना', '',
      'मोतियाबिंद का ऑपरेशन विश्वस्तरीय फेको मशीन द्वारा। CGHS व सभी TPA (मेडिक्लेम) सुविधाएं उपलब्ध।',
    ].join('\n'),
    BodyEn: [
      'Blurred or cloudy vision', 'Poor vision at night', 'Double vision or shadows', 'Colours look faded or changed',
      'Glare or halos around lights (bright sun or lamps)', 'Frequent changes in glasses power', '',
      'Cataract surgery with a world-class phaco machine. CGHS and all TPA (mediclaim) facilities available.',
    ].join('\n'),
    ImageURL: '', CtaLabelHi: 'जांच बुक करें', CtaLabelEn: 'Book a check-up', OfferTag: '',
    TitleHinglish: 'Motiyabind ke kya lakshan hote hain?',
    BodyHinglish: [
      'Nazar mein dhundhlapan aa jaana', 'Raat ko kam dikhna', 'Dohri nazar/chhaya', 'Rang dhundhle ya badle hue dikhna',
      'Chakachaundh/aabhamandal banna (tez dhoop ya roshni se chakachaundh)', 'Chashme ka number baar-baar badal jaana', '',
      'Motiyabind ka operation world-class phaco machine dwara. CGHS aur sabhi TPA (mediclaim) suvidhayein uplabdh.',
    ].join('\n'),
    CtaLabelHinglish: 'Jaanch book karein',
  },
];

const DEFAULT_CONFIG = [
  ['DaysAhead', 7, 'Bookable open days, counting today (7 = today + the next 6 open days)'],
  ['BookingCutoffMinutes', 30, 'Online booking closes this many minutes before a slot starts'],
  ['WaitlistCapPerSlot', 3, 'Maximum waitlisted patients per slot'],
  ['SessionHours', 12, 'How long a reception login stays valid'],
  ['ClinicWhatsApp', '919454077294', 'Clinic WhatsApp number with country code, no +'],
  ['QREmails', '', 'Emails told about each QR table-tent booking, comma-separated (blank = no email)'],
];

const STATUS = {
  CONFIRMED: 'Confirmed',
  WAITLISTED: 'Waitlisted',
  CANCELLED: 'Cancelled',
  ARRIVED: 'Arrived',
  COMPLETED: 'Completed',
  NOSHOW: 'NoShow',
};
const ALL_STATUSES = Object.keys(STATUS).map(k => STATUS[k]);
// Statuses that hold the single seat in a slot.
const OCCUPYING = [STATUS.CONFIRMED, STATUS.ARRIVED, STATUS.COMPLETED, STATUS.NOSHOW];
// Statuses counted by the duplicate-patient and per-phone daily limit rules.
const ACTIVE = [STATUS.CONFIRMED, STATUS.WAITLISTED];
// Statuses reception can set with setStatus. "Confirmed" is only an undo for Arrived/Completed/NoShow.
const SETTABLE_STATUSES = [STATUS.ARRIVED, STATUS.COMPLETED, STATUS.NOSHOW, STATUS.CANCELLED, STATUS.CONFIRMED];
const SOURCES = ['Online', 'WalkIn', 'Reception', 'QR'];
// QR table-tent bookings (website opened with ?src=qr): they hold their slot like any booking, but reception
// never sees them (isQr_). The clinic hears about them by email instead (emailQrBooking_).
const QR_SOURCE = 'QR';

const REASON_MAX = 500;            // reason for visit (online form sends its notes here)
const PHONE_DAILY_LIMIT = 3;       // active bookings per phone per date, both clinics together
const BLOCK_DAYS_AHEAD = 30;       // reception can block slots/days up to this many days after today
const RATE_LIMIT_MAX = 8;          // public book() attempts per phone per hour
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;

// ---------------------------------------------------------------------------
// Web app entry points and router
// ---------------------------------------------------------------------------

const ACTIONS = {
  ping: { fn: apiPing_, get: true },
  getLocations: { fn: apiGetLocations_, get: true },
  getAvailability: { fn: apiGetAvailability_, get: true },
  getCampaigns: { fn: apiGetCampaigns_, get: true },
  book: { fn: apiBook_ },
  login: { fn: apiLogin_ },
  logout: { fn: apiLogout_ },
  listBookings: { fn: apiListBookings_, admin: true },
  updateBooking: { fn: apiUpdateBooking_, admin: true },
  setStatus: { fn: apiSetStatus_, admin: true },
  reschedule: { fn: apiReschedule_, admin: true },
  addWalkIn: { fn: apiAddWalkIn_, admin: true },
  blockSlot: { fn: apiBlockSlot_, admin: true },
  unblockSlot: { fn: apiUnblockSlot_, admin: true },
};

function doGet(e) {
  const params = (e && e.parameter) || {};
  return json_(route_(params.action || 'ping', params, true));
}

function doPost(e) {
  let params;
  try {
    params = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false, error: 'Invalid request.', code: 'BAD_REQUEST' });
  }
  if (!params || typeof params !== 'object' || Array.isArray(params)) {
    return json_({ ok: false, error: 'Invalid request.', code: 'BAD_REQUEST' });
  }
  return json_(route_(params.action, params, false));
}

function route_(action, params, viaGet) {
  try {
    const def = Object.prototype.hasOwnProperty.call(ACTIONS, action) ? ACTIONS[action] : null;
    if (!def) fail_('Unknown action.', 'BAD_REQUEST');
    if (viaGet && !def.get) fail_('This action must be sent as a POST request.', 'BAD_REQUEST');
    const ctx = makeCtx_();
    if (def.admin) requireSession_(params, ctx);
    return Object.assign({ ok: true }, def.fn(params, ctx));
  } catch (err) {
    if (err && err.userFacing) {
      const out = { ok: false, error: err.message };
      if (err.code) out.code = err.code;
      if (err.field) out.field = err.field;
      return out;
    }
    console.error('Action "' + action + '" failed: ' + (err && err.stack ? err.stack : err));
    return { ok: false, error: 'Something went wrong on our side. Please try again, or call the clinic.', code: 'SERVER' };
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Throws an error whose message is safe to show to patients. `field` names the request parameter
 * at fault (name, phone, age, reason, notes, date, slotTime, locationId) so the UI can show it there.
 */
function fail_(message, code, field) {
  const err = new Error(message);
  err.userFacing = true;
  if (code) err.code = code;
  if (field) err.field = field;
  throw err;
}

/** Per-request context: the current time plus Config and Settings, each read once. */
function makeCtx_(now) {
  now = now || new Date();
  return {
    now: now,
    today: fmt_(now, 'yyyy-MM-dd'),
    nowMin: toMin_(fmt_(now, 'HH:mm')),
    cfg: readConfig_(),
    locations: readLocations_(),
    test: false,
  };
}

// ---------------------------------------------------------------------------
// Public actions
// ---------------------------------------------------------------------------

function apiPing_(p, ctx) {
  return { service: 'Anmol Eye Clinic booking API', time: isoTime_(ctx.now) };
}

function apiGetLocations_(p, ctx) {
  return {
    locations: ctx.locations.filter(l => l.active).map(l => ({
      id: l.id,
      name: l.name,
      startTime: l.start,
      endTime: l.end,
      startLabel: timeLabel_(l.start),
      endLabel: timeLabel_(l.end),
      slotMinutes: l.slotMinutes,
      slotsPerDay: generateSlots_(l).length,
      closedDays: l.closedDays.map(i => WEEKDAYS[i]),
    })),
    daysAhead: ctx.cfg.DaysAhead,
    bookingCutoffMinutes: ctx.cfg.BookingCutoffMinutes,
    waitlistCap: ctx.cfg.WaitlistCapPerSlot,
    clinicWhatsApp: ctx.cfg.ClinicWhatsApp,
  };
}

function apiGetAvailability_(p, ctx) {
  const loc = findLocation_(ctx, p.locationId, true);
  const bookingIdx = indexBookings_(loadTable_(SHEET.BOOKINGS).rows);
  const blockIdx = indexBlocked_(loadTable_(SHEET.BLOCKED).rows);
  const cap = ctx.cfg.WaitlistCapPerSlot;
  const slots = generateSlots_(loc);

  const days = windowDates_(ctx, loc).map(date => ({
    date: date,
    label: dateLabel_(date),
    isToday: date === ctx.today,
    slots: slots.map(time => {
      const entry = slotEntry_(bookingIdx, loc.id, date, time);
      let status = 'available';
      if (isPast_(ctx, date, time, false)) status = 'past';
      else if (findBlock_(blockIdx, loc.id, date, time)) status = 'blocked';
      else if (entry.occupants.length) status = 'full';
      const full = status === 'full';
      return {
        time: time,
        label: timeLabel_(time),
        status: status,
        waitlistCount: full ? entry.waitlist.length : 0,
        waitlistOpen: full && entry.waitlist.length < cap,
      };
    }),
  }));

  return {
    locationId: loc.id,
    locationName: loc.name,
    slotMinutes: loc.slotMinutes,
    waitlistCap: cap,
    bookingCutoffMinutes: ctx.cfg.BookingCutoffMinutes,
    generatedAt: isoTime_(ctx.now),
    days: days,
  };
}

/** Active campaigns whose StartDate..EndDate includes today (India time). Edit them in the Campaigns tab. */
function apiGetCampaigns_(p, ctx) {
  return {
    campaigns: liveCampaigns_(ctx).map(c => ({
      id: c.CampaignID,
      type: c.Type === 'popup' ? 'popup' : 'banner',
      startDate: c.StartDate,
      endDate: c.EndDate,
      offerStart: c.OfferTag ? c.OfferStart || c.StartDate : null,
      offerStartLabel: c.OfferTag ? dateLabel_(c.OfferStart || c.StartDate) : null,
      offerEndLabel: c.OfferTag ? dateLabel_(c.EndDate) : null,
      // true while online bookings get the offer tag
      offerActive: !!c.OfferTag && ctx.today >= (c.OfferStart || c.StartDate) && ctx.today <= c.EndDate,
      titleHi: str_(c.TitleHi), titleEn: str_(c.TitleEn),
      bodyHi: str_(c.BodyHi), bodyEn: str_(c.BodyEn),
      imageUrl: str_(c.ImageURL) || null,
      ctaLabelHi: str_(c.CtaLabelHi), ctaLabelEn: str_(c.CtaLabelEn),
      // Blank (or a tab without these columns yet) = the website uses the En text for Hinglish
      titleHinglish: str_(c.TitleHinglish), bodyHinglish: str_(c.BodyHinglish), ctaLabelHinglish: str_(c.CtaLabelHinglish),
      offerTag: c.OfferTag || null,
    })),
  };
}

function liveCampaigns_(ctx) {
  return loadTable_(SHEET.CAMPAIGNS).rows.filter(c =>
    c.CampaignID && (c.Active === true || /^(true|yes|1)$/i.test(str_(c.Active))) &&
    DATE_RE.test(c.StartDate) && DATE_RE.test(c.EndDate) && ctx.today >= c.StartDate && ctx.today <= c.EndDate);
}

/** Offer tag for an online booking created today, or '' (period: OfferStart or StartDate, to EndDate). */
function currentOfferTag_(ctx) {
  const c = liveCampaigns_(ctx).find(x => x.OfferTag && ctx.today >= (x.OfferStart || x.StartDate));
  return c ? c.OfferTag : '';
}

function apiBook_(p, ctx) {
  // Honeypot: real visitors never see or fill the "website" field.
  if (str_(p.website) !== '') fail_('We could not process this request. Please call the clinic.', 'REJECTED');
  const phone = normalizePhone_(p.phone);
  if (!ctx.test) checkRateLimit_(phone, ctx); // counts every attempt, successful or not
  const source = str_(p.src).toLowerCase() === 'qr' ? QR_SOURCE : 'Online';
  const res = createBooking_(p, ctx, { source: source, adminMode: false, bypassPhoneLimit: false, tagOffer: true });
  if (source === QR_SOURCE) emailQrBooking_(res, p, ctx); // after the lock is released; never throws
  return res;
}

/** One email per QR booking to Config QREmails. Any failure is only logged: the booking is already saved. */
function emailQrBooking_(res, p, ctx) {
  try {
    const to = str_(ctx.cfg.QREmails).split(/[,;\s]+/).filter(Boolean).join(',');
    if (ctx.test || !to) return; // testAll never emails
    const name = validateName_(p.name);
    const phone = normalizePhone_(p.phone);
    const reason = cleanText_(p.reason, REASON_MAX, 'Reason for visit', false, 'reason');
    const lines = [
      ['Booking ID', res.bookingId],
      ['Name', name],
      ['Phone', phone],
      reason ? ['Reason', reason] : null,
      ['Clinic', res.locationName],
      ['Date', res.dateLabel],
      ['Slot', res.slotLabel + (res.status === STATUS.WAITLISTED ? ' (waitlist #' + res.waitlistPos + ')' : '')],
      ['Booked at', fmt_(ctx.now, 'd MMM yyyy, h:mm a')],
    ].filter(Boolean);
    const html = lines.map(l => '<b>' + l[0] + ':</b> ' +
      (l[0] === 'Phone' ? '<a href="tel:+91' + esc_(l[1]) + '">' + esc_(l[1]) + '</a>' : esc_(l[1]))).join('<br>');
    MailApp.sendEmail({
      to: to,
      subject: 'New QR booking – ' + res.locationName + ' – ' + res.dateLabel + ' ' + res.slotLabel,
      body: lines.map(l => l[0] + ': ' + l[1]).join('\n'),
      htmlBody: html,
    });
  } catch (err) {
    console.error('QR booking email failed for ' + (res && res.bookingId) + ': ' + (err && err.stack ? err.stack : err));
  }
}

function esc_(v) {
  return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** The one rule for hiding QR bookings from reception; every dashboard path that reads bookings uses it. */
function isQr_(r) {
  return r.Source === QR_SOURCE;
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

function apiLogin_(p, ctx) {
  const expected = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD');
  if (!expected) fail_('Reception login has not been set up yet.', 'NOT_CONFIGURED');
  const given = typeof p.password === 'string' ? p.password : '';
  // Compare hashes so the comparison time does not depend on the password text.
  if (!given || sha256Hex_(given) !== sha256Hex_(expected)) {
    Utilities.sleep(1000);
    fail_('Incorrect password.', 'BAD_PASSWORD');
  }

  const token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  const nowMs = ctx.now.getTime();
  const expiresMs = nowMs + ctx.cfg.SessionHours * 60 * 60 * 1000;
  withLock_(() => {
    const sessions = loadTable_(SHEET.SESSIONS);
    const keep = sessions.rows.filter(r => epochMs_(r.ExpiresAt) > nowMs); // drop expired sessions
    keep.push({ TokenHash: sha256Hex_(token), CreatedAt: nowMs, ExpiresAt: expiresMs });
    rewriteTable_(sessions, keep);
  });
  return { token: token, expiresAt: isoTime_(new Date(expiresMs)) };
}

function apiLogout_(p, ctx) {
  const token = typeof p.token === 'string' ? p.token : '';
  if (token) {
    const hash = sha256Hex_(token);
    withLock_(() => {
      const sessions = loadTable_(SHEET.SESSIONS);
      rewriteTable_(sessions, sessions.rows.filter(r => r.TokenHash !== hash));
    });
  }
  return {};
}

function requireSession_(p, ctx) {
  const token = typeof p.token === 'string' ? p.token : '';
  if (!token) fail_('Please log in to continue.', 'AUTH');
  const hash = sha256Hex_(token);
  const session = loadTable_(SHEET.SESSIONS).rows.find(r => r.TokenHash === hash);
  if (!session || !(epochMs_(session.ExpiresAt) > ctx.now.getTime())) {
    fail_('Your session has expired. Please log in again.', 'AUTH');
  }
}

// ---------------------------------------------------------------------------
// Admin actions
// ---------------------------------------------------------------------------

function apiListBookings_(p, ctx) {
  const date = p.date ? readDate_(p.date) : ctx.today;
  if (!DATE_RE.test(date)) fail_('Please choose a valid date.', 'VALIDATION');
  const locFilter = p.locationId ? findLocation_(ctx, p.locationId, false).id : '';
  const statusFilter = p.status ? str_(p.status) : '';
  if (statusFilter && ALL_STATUSES.indexOf(statusFilter) === -1) fail_('Unknown status filter.', 'VALIDATION');

  const allDayRows = loadTable_(SHEET.BOOKINGS).rows
    .filter(r => r.Date === date && (!locFilter || r.LocationID === locFilter));
  const dayRows = allDayRows.filter(r => !isQr_(r));
  // A QR patient's seat reaches the dashboard only as an unavailable slot: no name, no counts, no actions.
  const qrTaken = allDayRows.filter(r => isQr_(r) && OCCUPYING.indexOf(r.Status) !== -1)
    .map(r => ({ LocationID: r.LocationID, Date: r.Date, SlotTime: r.SlotTime, Reason: '', qr: true }));
  const blockedRows = loadTable_(SHEET.BLOCKED).rows
    .filter(r => r.Date === date && (!locFilter || r.LocationID === locFilter))
    .concat(qrTaken); // real blocks first, so a real block on the same slot stays the one the dashboard shows
  const blockIdx = indexBlocked_(blockedRows);

  // offGrid: the booking's time is not on its clinic's current slot grid (SlotMinutes was changed after it
  // was made, e.g. 11:15 after a switch to 10 minutes). It is still listed and can be moved as usual.
  const grids = {};
  ctx.locations.forEach(l => { grids[l.id] = generateSlots_(l); });
  const bookings = dayRows
    .filter(r => !statusFilter || r.Status === statusFilter)
    .sort(compareBookings_)
    .map(r => Object.assign(publicBooking_(r), {
      offGrid: !!grids[r.LocationID] && grids[r.LocationID].indexOf(r.SlotTime) === -1,
    }));

  const locs = ctx.locations.filter(l => (locFilter ? l.id === locFilter : l.active));
  const summary = locs.map(loc => summarizeLocation_(loc, date, dayRows, blockIdx, ctx));

  return {
    date: date,
    dateLabel: dateLabel_(date),
    bookings: bookings,
    summary: summary,
    blocked: blockedRows.map(r => ({
      locationId: r.LocationID,
      date: r.Date,
      slotTime: r.SlotTime || null,
      wholeDay: !r.SlotTime,
      reason: r.Reason,
      ...(r.qr ? { taken: true } : {}),
    })),
  };
}

function apiUpdateBooking_(p, ctx) {
  const fields = p.fields;
  if (!fields || typeof fields !== 'object') fail_('Nothing to update.', 'VALIDATION');
  const has = key => Object.prototype.hasOwnProperty.call(fields, key);

  return withLock_(() => {
    const bookings = loadTable_(SHEET.BOOKINGS);
    const b = findBooking_(bookings, p.bookingId);

    const name = has('name') ? validateName_(fields.name) : b.Name;
    const phone = has('phone') ? normalizePhone_(fields.phone) : b.Phone;
    const nameChanged = nameKey_(name) !== nameKey_(b.Name);
    const phoneChanged = phone !== b.Phone;
    if ((nameChanged || phoneChanged) && ACTIVE.indexOf(b.Status) !== -1) {
      assertFamilyRules_(ctx, bookings.rows, {
        name: name, phone: phone, date: b.Date, excludeId: b.BookingID, checkPhoneLimit: phoneChanged,
      });
    }

    b.Name = name;
    b.Phone = phone;
    if (has('age')) b.Age = validateAge_(fields.age);
    if (has('reason')) b.Reason = cleanText_(fields.reason, REASON_MAX, 'Reason for visit', false, 'reason');
    if (has('notes')) b.Notes = cleanText_(fields.notes, 500, 'Notes', true, 'notes');

    touch_(b, ctx);
    saveRow_(bookings, b);
    return { booking: publicBooking_(b) };
  });
}

function apiSetStatus_(p, ctx) {
  const status = str_(p.status);
  if (SETTABLE_STATUSES.indexOf(status) === -1) {
    fail_('Status must be one of: ' + SETTABLE_STATUSES.join(', ') + '.', 'VALIDATION');
  }

  return withLock_(() => {
    const bookings = loadTable_(SHEET.BOOKINGS);
    const b = findBooking_(bookings, p.bookingId);
    const prev = b.Status;
    if (prev === status) return { booking: publicBooking_(b), promoted: null };
    if (prev === STATUS.CANCELLED) fail_('This booking is cancelled and cannot be changed. Please create a new booking.', 'VALIDATION');
    if (status === STATUS.CONFIRMED && prev === STATUS.WAITLISTED) {
      fail_('To confirm a waitlisted patient, reschedule them into a free slot.', 'VALIDATION');
    }

    b.Status = status;
    if (prev === STATUS.WAITLISTED) b.WaitlistPos = '';
    touch_(b, ctx);
    saveRow_(bookings, b);

    let promoted = null;
    const freedSeat = status === STATUS.CANCELLED && OCCUPYING.indexOf(prev) !== -1;
    if (freedSeat || prev === STATUS.WAITLISTED) {
      promoted = settleSlot_(bookings, b.LocationID, b.Date, b.SlotTime, ctx);
    }
    return { booking: publicBooking_(b), promoted: promoted };
  });
}

function apiReschedule_(p, ctx) {
  return withLock_(() => {
    const bookings = loadTable_(SHEET.BOOKINGS);
    const b = findBooking_(bookings, p.bookingId);
    if (ACTIVE.indexOf(b.Status) === -1) {
      fail_('Only confirmed or waitlisted bookings can be rescheduled.', 'VALIDATION');
    }

    const loc = findLocation_(ctx, p.locationId || b.LocationID, true);
    const date = readDate_(p.date);
    const slot = readTime_(p.slotTime);
    if (loc.id === b.LocationID && date === b.Date && slot === b.SlotTime && b.Status === STATUS.CONFIRMED) {
      fail_('The booking is already in this slot.', 'VALIDATION');
    }

    const blockIdx = indexBlocked_(loadTable_(SHEET.BLOCKED).rows);
    assertSlotBookable_(ctx, loc, date, slot, blockIdx, true);

    const entry = slotEntry_(indexBookings_(bookings.rows), loc.id, date, slot);
    if (entry.occupants.some(r => r.BookingID !== b.BookingID)) {
      fail_('That slot is already taken. Please choose an available slot.', 'SLOT_FULL');
    }
    if (date !== b.Date) {
      assertFamilyRules_(ctx, bookings.rows, {
        name: b.Name, phone: b.Phone, date: date, excludeId: b.BookingID, checkPhoneLimit: true,
      });
    }

    const old = { loc: b.LocationID, date: b.Date, slot: b.SlotTime };
    b.LocationID = loc.id;
    b.Date = date;
    b.SlotTime = slot;
    b.Status = STATUS.CONFIRMED;
    b.WaitlistPos = '';
    touch_(b, ctx);
    saveRow_(bookings, b);

    // Free the old seat (promotes the first waitlisted patient) or close the gap in the old waitlist.
    const promoted = settleSlot_(bookings, old.loc, old.date, old.slot, ctx);
    return { booking: publicBooking_(b), promoted: promoted };
  });
}

function apiAddWalkIn_(p, ctx) {
  const source = str_(p.source) === 'Reception' ? 'Reception' : 'WalkIn';
  const params = Object.assign({}, p, { date: p.date ? p.date : ctx.today });
  return createBooking_(params, ctx, {
    source: source,
    adminMode: true,
    bypassPhoneLimit: true, // reception may book a 4th+ family member; DUPLICATE_PATIENT still applies
    notes: cleanText_(p.notes, 500, 'Notes', true, 'notes'),
  });
}

function apiBlockSlot_(p, ctx) {
  const loc = findLocation_(ctx, p.locationId, false);
  const date = readDate_(p.date);
  if (!isRealDate_(date)) fail_('Please choose a valid date.', 'VALIDATION');
  if (date < ctx.today) fail_('You cannot block a date in the past.', 'VALIDATION', 'date');
  if (date > addDays_(ctx, BLOCK_DAYS_AHEAD)) {
    fail_('Slots can be blocked up to ' + BLOCK_DAYS_AHEAD + ' days ahead. Please choose an earlier date.', 'VALIDATION', 'date');
  }
  const slot = str_(p.slotTime) ? readTime_(p.slotTime) : '';
  if (slot && generateSlots_(loc).indexOf(slot) === -1) {
    fail_(slot + ' is not an appointment time at ' + loc.name + '.', 'VALIDATION');
  }
  const reason = cleanText_(p.reason, 100, 'Reason', false, 'reason');

  return withLock_(() => {
    const blocked = loadTable_(SHEET.BLOCKED);
    const exists = blocked.rows.some(r => r.LocationID === loc.id && r.Date === date && r.SlotTime === slot);
    if (exists) fail_(slot ? 'This slot is already blocked.' : 'This day is already blocked.', 'VALIDATION');
    appendRow_(blocked, { LocationID: loc.id, Date: date, SlotTime: slot, Reason: reason });

    // Patients already booked in the blocked range, so reception can contact them.
    const affected = loadTable_(SHEET.BOOKINGS).rows
      .filter(r => r.LocationID === loc.id && r.Date === date && (!slot || r.SlotTime === slot) && ACTIVE.indexOf(r.Status) !== -1 && !isQr_(r))
      .sort(compareBookings_)
      .map(publicBooking_);

    return {
      blocked: { locationId: loc.id, date: date, slotTime: slot || null, wholeDay: !slot, reason: reason },
      affectedBookings: affected,
    };
  });
}

function apiUnblockSlot_(p, ctx) {
  const loc = findLocation_(ctx, p.locationId, false);
  const date = readDate_(p.date);
  if (!DATE_RE.test(date)) fail_('Please choose a valid date.', 'VALIDATION');
  const slot = str_(p.slotTime) ? readTime_(p.slotTime) : '';

  return withLock_(() => {
    const blocked = loadTable_(SHEET.BLOCKED);
    const matches = blocked.rows.filter(r => r.LocationID === loc.id && r.Date === date && r.SlotTime === slot);
    if (!matches.length) fail_(slot ? 'This slot is not blocked.' : 'This day is not blocked.', 'NOT_FOUND');
    deleteRows_(blocked, matches);

    // A freed slot with no confirmed patient but a waitlist: promote #1, like a cancel does.
    const remaining = blocked.rows.filter(r => matches.indexOf(r) === -1);
    const blockIdx = indexBlocked_(remaining);
    const bookings = loadTable_(SHEET.BOOKINGS);
    const promoted = (slot ? [slot] : generateSlots_(loc))
      .map(s => settleSlot_(bookings, loc.id, date, s, ctx, blockIdx))
      .filter(Boolean);
    return { removed: matches.length, promoted: promoted };
  });
}

// ---------------------------------------------------------------------------
// Booking core
// ---------------------------------------------------------------------------

/**
 * Validates and saves a new booking (online or walk-in) under the script lock.
 * opts: { source, adminMode, bypassPhoneLimit, notes }
 */
function createBooking_(p, ctx, opts) {
  const name = validateName_(p.name);
  const phone = normalizePhone_(p.phone);
  // Age is not part of booking. Online bookings ignore it completely (the Age cell stays blank), so the
  // website can never get an age error. Reception may note one on a walk-in: optional, checked when given.
  const age = opts.adminMode ? validateAge_(p.age) : '';
  const reason = cleanText_(p.reason, REASON_MAX, 'Reason for visit', false, 'reason');
  const loc = findLocation_(ctx, p.locationId, true);
  const date = readDate_(p.date);
  const slot = readTime_(p.slotTime);
  const joinWaitlist = p.joinWaitlist === true || p.joinWaitlist === 'true';
  const cap = ctx.cfg.WaitlistCapPerSlot;

  return withLock_(() => {
    const bookings = loadTable_(SHEET.BOOKINGS);
    const blockIdx = indexBlocked_(loadTable_(SHEET.BLOCKED).rows);
    assertSlotBookable_(ctx, loc, date, slot, blockIdx, opts.adminMode);
    assertFamilyRules_(ctx, bookings.rows, {
      name: name, phone: phone, date: date, excludeId: null, checkPhoneLimit: !opts.bypassPhoneLimit,
    });

    const entry = slotEntry_(indexBookings_(bookings.rows), loc.id, date, slot);
    let status = STATUS.CONFIRMED;
    let waitlistPos = '';
    if (entry.occupants.length) {
      const waitlistOpen = entry.waitlist.length < cap;
      if (!waitlistOpen) fail_('Sorry, this slot and its waitlist are full. Please choose another time.', 'WAITLIST_FULL');
      if (!joinWaitlist) fail_('Sorry, this slot is already booked. You can join the waitlist or choose another time.', 'SLOT_FULL');
      status = STATUS.WAITLISTED;
      waitlistPos = entry.waitlist.length + 1;
    }

    const row = {
      BookingID: newBookingId_(ctx.now, bookings.rows), // under the lock, so two requests can't pick the same ID
      CreatedAt: ctx.now,
      Name: name,
      Phone: phone,
      Age: age,
      Reason: reason,
      LocationID: loc.id,
      Date: date,
      SlotTime: slot,
      Status: status,
      WaitlistPos: waitlistPos,
      Source: opts.source,
      Notes: opts.notes || '',
      UpdatedAt: opts.adminMode ? ctx.now : '',
      UpdatedBy: opts.adminMode ? ADMIN_NAME : '',
      // Website bookings only, by creation time (walk-ins and phone bookings are never tagged)
      Offer: opts.tagOffer ? currentOfferTag_(ctx) : '',
    };
    appendRow_(bookings, row);

    return {
      bookingId: row.BookingID,
      status: status,
      waitlistPos: waitlistPos === '' ? null : waitlistPos,
      locationId: loc.id,
      locationName: loc.name,
      date: date,
      dateLabel: dateLabel_(date),
      slotTime: slot,
      slotLabel: timeLabel_(slot),
      source: opts.source,
      offer: row.Offer || null,
    };
  });
}

/**
 * Throws a patient-friendly error unless the date/slot can be booked right now.
 * Both use the same window: the next DaysAhead OPEN days (weekly closed days skipped).
 * Public: also not within the cutoff (OUT_OF_WINDOW outside the window).
 * Reception (adminMode): any of today's slots, even one that has started; OUTSIDE_WINDOW outside
 * the window, PAST_DATE for an earlier day.
 * Both: never on the branch's weekly closed days (CLOSED_DAY).
 */
function assertSlotBookable_(ctx, loc, date, slot, blockIdx, adminMode) {
  if (!isRealDate_(date)) fail_('Please choose a valid date.', 'VALIDATION', 'date');
  if (adminMode && date < ctx.today) {
    fail_('That date has already passed. Please choose today or a later date.', 'PAST_DATE', 'date');
  }
  if (isClosedDay_(loc, date)) {
    fail_('The clinic is closed on ' + closedDayName_(loc, date) + 's. Please choose another date.', 'CLOSED_DAY', 'date');
  }
  if (windowDates_(ctx, loc).indexOf(date) === -1) {
    if (adminMode) {
      fail_('Bookings can only be made for the next ' + ctx.cfg.DaysAhead + ' open days. Please choose one of those dates.', 'OUTSIDE_WINDOW', 'date');
    }
    fail_('Appointments can only be booked for the next ' + ctx.cfg.DaysAhead + ' open days. Please choose another date.', 'OUT_OF_WINDOW', 'date');
  }
  if (generateSlots_(loc).indexOf(slot) === -1) {
    fail_((slot || 'That time') + ' is not an appointment time at ' + loc.name + '. Please choose a time from the list.', 'VALIDATION', 'slotTime');
  }
  if (isPast_(ctx, date, slot, adminMode)) {
    fail_('Online booking for this time has closed. Please choose a later slot, or call the clinic.', 'CLOSED', 'slotTime');
  }
  // Reception may use today's running slot, but not one whose end time has passed.
  if (adminMode && isSlotEnded_(ctx, loc, date, slot)) {
    fail_('This time slot is already over.', 'SLOT_ENDED', 'slotTime');
  }
  const block = findBlock_(blockIdx, loc.id, date, slot);
  if (block) {
    fail_('This time is not available' + (block.Reason ? ' (' + block.Reason + ')' : '') + '. Please choose another slot.', 'BLOCKED', 'slotTime');
  }
}

/**
 * Family-friendly duplicate rules, counted across both clinics for one date:
 *  - the same phone + same patient name may hold only one active booking (DUPLICATE_PATIENT);
 *  - one phone may hold at most PHONE_DAILY_LIMIT active bookings (PHONE_DAILY_LIMIT), unless checkPhoneLimit is false.
 * o: { name, phone, date, excludeId, checkPhoneLimit }
 */
function assertFamilyRules_(ctx, rows, o) {
  const samePhone = rows.filter(r => r.Phone === o.phone && r.Date === o.date &&
    ACTIVE.indexOf(r.Status) !== -1 && r.BookingID !== o.excludeId);
  const key = nameKey_(o.name);
  const dup = samePhone.find(r => nameKey_(r.Name) === key);
  if (dup) fail_(duplicatePatientMessage_(ctx, dup), 'DUPLICATE_PATIENT');
  if (o.checkPhoneLimit && samePhone.length >= PHONE_DAILY_LIMIT) {
    fail_('This mobile number already has ' + PHONE_DAILY_LIMIT + ' appointments on ' + dateLabel_(o.date) +
      '. To book for more family members, please call the clinic on ' + clinicPhoneLabel_(ctx) + '.', 'PHONE_DAILY_LIMIT');
  }
}

function duplicatePatientMessage_(ctx, dup) {
  const loc = ctx.locations.find(l => l.id === dup.LocationID);
  const where = loc ? loc.name : dup.LocationID;
  const what = dup.Status === STATUS.WAITLISTED
    ? ' is already on the waitlist for ' + timeLabel_(dup.SlotTime)
    : ' already has an appointment at ' + timeLabel_(dup.SlotTime);
  return dup.Name + what + ' at ' + where + ' on ' + dateLabel_(dup.Date) + ' (Booking ID ' + dup.BookingID +
    '). Please call the clinic if you need to change it.';
}

/** Case-insensitive, trimmed, repeated spaces collapsed. */
function nameKey_(name) {
  return str_(name).replace(/\s+/g, ' ').toLowerCase();
}

function clinicPhoneLabel_(ctx) {
  const d = str_(ctx.cfg.ClinicWhatsApp).replace(/\D/g, '').slice(-10);
  return d.length === 10 ? '+91 ' + d.slice(0, 5) + ' ' + d.slice(5) : str_(ctx.cfg.ClinicWhatsApp);
}

/**
 * After a seat is freed or a waitlisted booking leaves a slot: promote waitlist #1 if the seat is
 * empty and the slot is not blocked, then renumber the remaining waitlist 1..n.
 * Returns the promoted booking or null. Pass blockIdx when settling many slots at once.
 */
function settleSlot_(bookings, locId, date, slot, ctx, blockIdx) {
  const entry = slotEntry_(indexBookings_(bookings.rows), locId, date, slot);
  const waitlist = entry.waitlist.slice();
  let promoted = null;
  // Never confirm anyone into a blocked slot (e.g. moving patients out after blocking it).
  const blocked = entry.occupants.length || !waitlist.length
    ? false
    : !!findBlock_(blockIdx || indexBlocked_(loadTable_(SHEET.BLOCKED).rows), locId, date, slot);
  if (!entry.occupants.length && waitlist.length && !blocked) {
    const first = waitlist.shift();
    first.Status = STATUS.CONFIRMED;
    first.WaitlistPos = '';
    touch_(first, ctx);
    saveRow_(bookings, first);
    promoted = isQr_(first) ? null : publicBooking_(first);
  }
  waitlist.forEach((r, i) => {
    if (Number(r.WaitlistPos) !== i + 1) {
      r.WaitlistPos = i + 1;
      touch_(r, ctx);
      saveRow_(bookings, r);
    }
  });
  return promoted;
}

function findBooking_(table, bookingId) {
  const id = str_(bookingId).toUpperCase();
  // Only reception actions look bookings up by ID, so a QR booking is "not found" for them.
  const b = id ? table.rows.find(r => r.BookingID === id && !isQr_(r)) : null;
  if (!b) fail_('Booking not found. Please check the Booking ID.', 'NOT_FOUND');
  return b;
}

/**
 * "AEC-yyMMdd-XXXX": the date the booking was created (Asia/Kolkata) plus four characters without
 * 0/O/1/I, so it is easy to read out on the phone. Call only under the script lock.
 */
function newBookingId_(createdAt, rows) {
  const prefix = 'AEC-' + fmt_(createdAt, 'yyMMdd') + '-';
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const taken = {};
  rows.forEach(r => { taken[r.BookingID] = true; });
  let id;
  do {
    let suffix = '';
    for (let i = 0; i < 4; i++) suffix += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
    id = prefix + suffix;
  } while (taken[id]);
  return id;
}

function touch_(row, ctx) {
  row.UpdatedAt = ctx.now;
  row.UpdatedBy = ADMIN_NAME;
}

function checkRateLimit_(phone, ctx) {
  const cache = CacheService.getScriptCache();
  const key = 'rl_book_' + phone;
  const nowMs = ctx.now.getTime();
  let hits = [];
  try { hits = JSON.parse(cache.get(key) || '[]'); } catch (e) { hits = []; }
  hits = hits.filter(t => nowMs - t < RATE_LIMIT_WINDOW_MS);
  if (hits.length >= RATE_LIMIT_MAX) {
    fail_('Too many booking attempts for this mobile number. Please try again in an hour, or call the clinic.', 'RATE_LIMIT');
  }
  hits.push(nowMs);
  cache.put(key, JSON.stringify(hits), RATE_LIMIT_WINDOW_MS / 1000);
}

// ---------------------------------------------------------------------------
// Slots, availability and summaries
// ---------------------------------------------------------------------------

/** All slot start times for a location, generated from Settings (StartTime inclusive, EndTime exclusive). */
function generateSlots_(loc) {
  const out = [];
  const start = toMin_(loc.start);
  const end = toMin_(loc.end);
  const step = loc.slotMinutes;
  if (isNaN(start) || isNaN(end) || !(step > 0)) return out;
  for (let m = start; m + step <= end; m += step) out.push(fromMin_(m));
  return out;
}

/** Public booking window: the next DaysAhead OPEN days for this branch, starting today. */
function windowDates_(ctx, loc) {
  const out = [];
  for (let i = 0; out.length < ctx.cfg.DaysAhead && i < 60; i++) {
    const date = addDays_(ctx, i);
    if (!isClosedDay_(loc, date)) out.push(date);
  }
  return out;
}

/** "Sun, sunday , THU" -> [0, 4]. Unknown words are ignored. */
function parseClosedDays_(v) {
  const out = [];
  str_(v).split(/[,;\/\s]+/).forEach(part => {
    const word = part.trim().toLowerCase().replace(/\.$/, '');
    if (word.length < 3) return;
    const i = WEEKDAYS.findIndex(d => d.toLowerCase().indexOf(word) === 0);
    if (i !== -1 && out.indexOf(i) === -1) out.push(i);
  });
  return out.sort();
}

/** Weekday of a "yyyy-MM-dd" calendar date, 0 = Sunday */
function weekdayOf_(date) {
  return new Date(date + 'T00:00:00Z').getUTCDay();
}

function isClosedDay_(loc, date) {
  return !!loc.closedDays && loc.closedDays.indexOf(weekdayOf_(date)) !== -1;
}

function closedDayName_(loc, date) {
  return WEEKDAYS[weekdayOf_(date)];
}

function addDays_(ctx, n) {
  return fmt_(new Date(ctx.now.getTime() + n * DAY_MS), 'yyyy-MM-dd');
}

/** Online: a slot is past once it starts within the cutoff. Reception: see isSlotEnded_. */
function isPast_(ctx, date, slot, adminMode) {
  if (date < ctx.today) return true;
  if (date > ctx.today) return false;
  if (adminMode) return false;
  return toMin_(slot) < ctx.nowMin + ctx.cfg.BookingCutoffMinutes;
}

/** Today's slot whose END (start + SlotMinutes) is now or earlier, India time. The running slot is not ended. */
function isSlotEnded_(ctx, loc, date, slot) {
  return date === ctx.today && toMin_(slot) + loc.slotMinutes <= ctx.nowMin;
}

function slotKey_(locId, date, slot) {
  return locId + '|' + date + '|' + (slot || '');
}

function indexBookings_(rows) {
  const idx = {};
  rows.forEach(r => {
    const key = slotKey_(r.LocationID, r.Date, r.SlotTime);
    const entry = idx[key] || (idx[key] = { occupants: [], waitlist: [] });
    if (OCCUPYING.indexOf(r.Status) !== -1) entry.occupants.push(r);
    else if (r.Status === STATUS.WAITLISTED) entry.waitlist.push(r);
  });
  Object.keys(idx).forEach(k => idx[k].waitlist.sort(byWaitlist_));
  return idx;
}

function slotEntry_(idx, locId, date, slot) {
  return idx[slotKey_(locId, date, slot)] || { occupants: [], waitlist: [] };
}

function byWaitlist_(a, b) {
  return (Number(a.WaitlistPos) || 999) - (Number(b.WaitlistPos) || 999) ||
    epochMs_(a.CreatedAt) - epochMs_(b.CreatedAt);
}

function indexBlocked_(rows) {
  const idx = {};
  rows.forEach(r => { idx[slotKey_(r.LocationID, r.Date, r.SlotTime)] = r; });
  return idx;
}

/** A whole-day block (blank SlotTime) or a block on this exact slot. */
function findBlock_(idx, locId, date, slot) {
  return idx[slotKey_(locId, date, '')] || idx[slotKey_(locId, date, slot)] || null;
}

function compareBookings_(a, b) {
  const rank = r => (OCCUPYING.indexOf(r.Status) !== -1 ? 0 : r.Status === STATUS.WAITLISTED ? 1 : 2);
  return a.LocationID.localeCompare(b.LocationID) ||
    a.SlotTime.localeCompare(b.SlotTime) ||
    rank(a) - rank(b) ||
    byWaitlist_(a, b);
}

function summarizeLocation_(loc, date, dayRows, blockIdx, ctx) {
  const slots = generateSlots_(loc);
  const closed = isClosedDay_(loc, date);
  const counts = {};
  ALL_STATUSES.forEach(s => { counts[s] = 0; });
  const occupied = {};
  dayRows.filter(r => r.LocationID === loc.id).forEach(r => {
    if (counts[r.Status] !== undefined) counts[r.Status]++;
    if (OCCUPYING.indexOf(r.Status) !== -1) occupied[r.SlotTime] = true;
  });
  const blocked = slots.filter(s => findBlock_(blockIdx, loc.id, date, s));
  const free = slots.filter(s => !occupied[s] && !findBlock_(blockIdx, loc.id, date, s));
  return {
    locationId: loc.id,
    locationName: loc.name,
    slotMinutes: loc.slotMinutes,
    totalSlots: slots.length,
    // On-grid slots only: an old-grid booking (offGrid) does not take a current slot.
    bookedSlots: slots.filter(s => occupied[s]).length,
    blockedSlots: blocked.length,
    freeSlots: closed ? 0 : free.length,
    counts: counts,
    // Weekly closed day: no new bookings, but any existing ones are still listed above.
    closed: closed,
    closedDay: closed ? closedDayName_(loc, date) : null,
    // Every slot of the day, so the dashboard can show free rows (Settings-generated, with labels).
    // ended: today's slots whose end time has passed (India time), so the dashboard need not work it out.
    slots: slots.map(t => ({ time: t, label: timeLabel_(t), ended: isSlotEnded_(ctx, loc, date, t) })),
  };
}

function publicBooking_(r) {
  return {
    bookingId: r.BookingID,
    createdAt: isoTime_(r.CreatedAt),
    name: r.Name,
    phone: r.Phone,
    age: r.Age === '' || r.Age === null || r.Age === undefined ? null : Number(r.Age),
    reason: r.Reason,
    locationId: r.LocationID,
    date: r.Date,
    dateLabel: dateLabel_(r.Date),
    slotTime: r.SlotTime,
    slotLabel: timeLabel_(r.SlotTime),
    status: r.Status,
    waitlistPos: r.WaitlistPos === '' || r.WaitlistPos === null ? null : Number(r.WaitlistPos),
    source: str_(r.Source),
    notes: r.Notes,
    updatedAt: isoTime_(r.UpdatedAt),
    updatedBy: str_(r.UpdatedBy),
    offer: str_(r.Offer) || null,
  };
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

function validateName_(v) {
  const s = str_(v).replace(/\s+/g, ' ');
  if (s.length < 2 || s.length > 60) fail_("Please enter the patient's name (2 to 60 characters).", 'VALIDATION', 'name');
  if (!NAME_RE.test(s)) fail_('Please use only letters, spaces, dots, hyphens or apostrophes in the name.', 'VALIDATION', 'name');
  return s;
}

/** Returns a 10-digit Indian mobile number. Accepts +91, 91, 0 prefixes, spaces and dashes. */
function normalizePhone_(v) {
  let d = str_(v).replace(/[\s\-().]/g, '');
  if (d.indexOf('+91') === 0) d = d.slice(3);
  if (!/^\d+$/.test(d)) fail_('Please enter a valid 10-digit Indian mobile number.', 'VALIDATION', 'phone');
  d = stripPhonePrefix_(d);
  if (!/^[6-9]\d{9}$/.test(d)) fail_('Please enter a valid 10-digit Indian mobile number.', 'VALIDATION', 'phone');
  return d;
}

function stripPhonePrefix_(d) {
  if (d.length === 12 && d.indexOf('91') === 0) return d.slice(2);
  if (d.length === 11 && d.charAt(0) === '0') return d.slice(1);
  return d;
}

/**
 * Optional age (reception only) as a whole number 0–120, returned as a string (the Age column is plain
 * text). Blank is always allowed and stays blank.
 */
function validateAge_(v) {
  const s = str_(v);
  if (s === '') return '';
  const n = /^\d{1,3}$/.test(s) ? Number(s) : NaN;
  if (!(n >= 0 && n <= 120)) fail_('Please enter the age as a whole number from 0 to 120.', 'VALIDATION', 'age');
  return String(n);
}

/**
 * Keeps text exactly as typed apart from trimming and removing control characters (line breaks are
 * kept when multiline). Leading = + - @ are kept; encodeText_ protects them when written to the Sheet.
 */
function cleanText_(v, max, label, multiline, field) {
  let s = v === null || v === undefined ? '' : String(v);
  s = s.replace(/\r\n?/g, '\n');
  s = multiline
    ? s.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ')
    : s.replace(/[\u0000-\u001F\u007F]/g, ' ');
  s = s.trim();
  if (s.length > max) fail_(label + ' is too long (maximum ' + max + ' characters).', 'VALIDATION', field);
  return s;
}

// ---------------------------------------------------------------------------
// Config and Settings
// ---------------------------------------------------------------------------

function readConfig_() {
  const cfg = {};
  DEFAULT_CONFIG.forEach(row => { cfg[row[0]] = row[1]; });
  loadTable_(SHEET.CONFIG).rows.forEach(r => {
    const key = str_(r.Key);
    if (!key || str_(r.Value) === '') return;
    if (typeof cfg[key] === 'number') {
      const n = Number(r.Value);
      if (Number.isFinite(n) && n >= 0) cfg[key] = n;
    } else {
      cfg[key] = str_(r.Value);
    }
  });
  cfg.DaysAhead = Math.min(Math.max(Math.floor(cfg.DaysAhead), 1), 30);
  cfg.WaitlistCapPerSlot = Math.max(Math.floor(cfg.WaitlistCapPerSlot), 0);
  cfg.SessionHours = cfg.SessionHours > 0 ? cfg.SessionHours : 12;
  return cfg;
}

function readLocations_() {
  return locationsFromRows_(loadTable_(SHEET.SETTINGS).rows);
}

function locationsFromRows_(rows) {
  return rows
    .filter(r => r.LocationID)
    .map(r => ({
      id: r.LocationID,
      name: str_(r.LocationName) || r.LocationID,
      start: r.StartTime,
      end: r.EndTime,
      slotMinutes: Number(r.SlotMinutes) > 0 ? Math.round(Number(r.SlotMinutes)) : 10,
      active: r.Active === true || /^(true|yes|1)$/i.test(str_(r.Active)),
      closedDays: parseClosedDays_(r.ClosedDays),
    }));
}

function findLocation_(ctx, id, requireActive) {
  const key = lowerId_(id);
  const loc = key ? ctx.locations.find(l => l.id === key) : null;
  if (!loc) fail_('Please choose a valid clinic location.', 'VALIDATION', 'locationId');
  if (requireActive && !loc.active) fail_('Booking is currently closed at ' + loc.name + '. Please call the clinic.', 'CLOSED', 'locationId');
  return loc;
}

// ---------------------------------------------------------------------------
// Reading Sheet values. Cells may hold strings, numbers or Date objects (Sheets converts typed
// dates/times unless the column is plain text), so every date, time and phone read goes through these.
// ---------------------------------------------------------------------------

let sheetTzCache_ = null;

/** The spreadsheet's own time zone: Sheets builds Date objects for date/time cells in this zone. */
function sheetTz_() {
  if (!sheetTzCache_) {
    try { sheetTzCache_ = SpreadsheetApp.getActive().getSpreadsheetTimeZone() || TZ; } catch (e) { sheetTzCache_ = TZ; }
  }
  return sheetTzCache_;
}

/** String, Date or Sheets serial number -> "yyyy-MM-dd". Also accepts dd/MM/yyyy. Unrecognised text is returned trimmed. */
function readDate_(v) {
  if (isDate_(v)) {
    if (isNaN(v.getTime())) return '';
    const s = Utilities.formatDate(v, sheetTz_(), 'yyyy-MM-dd');
    return s < '1900' ? '' : s; // a time-only cell (Sheets base day 1899-12-30) is not a date
  }
  if (typeof v === 'number') {
    if (!(v >= 1)) return '';
    // Sheets serial day number: days since 1899-12-30.
    return Utilities.formatDate(new Date(Date.UTC(1899, 11, 30) + Math.floor(v) * DAY_MS), 'UTC', 'yyyy-MM-dd');
  }
  const s = str_(v);
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
  if (m) return m[1] + '-' + pad2_(m[2]) + '-' + pad2_(m[3]);
  m = /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/.exec(s); // Indian order: day/month/year
  if (m) return m[3] + '-' + pad2_(m[2]) + '-' + pad2_(m[1]);
  return s;
}

/** String ("18:00", "6:00 PM", "18:00:00"), Date or Sheets serial fraction -> "HH:mm". Unrecognised text is returned trimmed. */
function readTime_(v) {
  if (isDate_(v)) {
    if (isNaN(v.getTime())) return '';
    // Time-only cells are Dates on Google's base day 1899-12-30, built in the spreadsheet's zone.
    // Format in that same zone and round to the nearest minute: dates that old can carry a few
    // seconds of historical (local mean time) offset.
    const p = Utilities.formatDate(v, sheetTz_(), 'HH:mm:ss').split(':').map(Number);
    return fromMin_((p[0] * 60 + p[1] + (p[2] >= 30 ? 1 : 0)) % 1440);
  }
  if (typeof v === 'number') {
    if (!(v >= 0)) return '';
    return fromMin_(Math.round((v % 1) * 1440) % 1440); // Sheets serial: fraction of a day
  }
  const s = str_(v);
  let m = /^(\d{1,2})[:.](\d{2})(?::\d{2})?\s*([AaPp])\.?[Mm]\.?$/.exec(s) || /^(\d{1,2})()\s*([AaPp])\.?[Mm]\.?$/.exec(s);
  if (m) {
    let h = Number(m[1]);
    const min = Number(m[2] || 0);
    if (h < 1 || h > 12 || min > 59) return s;
    if (h === 12) h = 0;
    if (/[Pp]/.test(m[3])) h += 12;
    return fromMin_(h * 60 + min);
  }
  m = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(s);
  if (m && Number(m[1]) < 24 && Number(m[2]) < 60) return pad2_(m[1]) + ':' + m[2];
  return s;
}

/** Number or string -> 10-digit mobile when it looks like one; otherwise the trimmed text. */
function readPhone_(v) {
  if (v === null || v === undefined || v === '') return '';
  const raw = typeof v === 'number' ? String(Math.round(v)) : str_(v);
  const d = stripPhonePrefix_(raw.replace(/\D/g, ''));
  return /^\d{10}$/.test(d) ? d : raw;
}

/** Text written to the Sheet: a leading = + - @ gets an apostrophe so Sheets stores it as text, not a formula. */
function encodeText_(v) {
  const s = v === null || v === undefined ? '' : String(v);
  return FORMULA_START_RE.test(s) ? "'" + s : s;
}

/** Reverses encodeText_ in case the stored value kept the apostrophe. */
function decodeText_(v) {
  const s = v === null || v === undefined ? '' : String(v);
  return /^'[=+\-@]/.test(s) ? s.slice(1) : s;
}

/** True for Date objects, including ones created in another JavaScript context. */
function isDate_(v) {
  return Object.prototype.toString.call(v) === '[object Date]';
}

function epochMs_(v) {
  if (isDate_(v)) return v.getTime();
  if (v === '' || v === null || v === undefined) return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : new Date(v).getTime() || 0;
}

// ---------------------------------------------------------------------------
// Sheet access: one getValues() per sheet per request, rows as objects keyed by header
// ---------------------------------------------------------------------------

const NORMALIZE = {
  Settings: { LocationID: lowerId_, StartTime: readTime_, EndTime: readTime_, ClosedDays: str_ },
  Config: {},
  Bookings: {
    BookingID: v => str_(v).toUpperCase(), Name: decodeText_, Phone: readPhone_, Age: v => str_(v),
    Reason: decodeText_, LocationID: lowerId_, Date: readDate_, SlotTime: readTime_, Status: str_, Source: str_,
    Notes: decodeText_,
    Offer: v => str_(v).toUpperCase(),
  },
  BlockedSlots: { LocationID: lowerId_, Date: readDate_, SlotTime: readTime_, Reason: decodeText_ },
  Sessions: { TokenHash: str_ },
  Campaigns: {
    CampaignID: v => str_(v).toUpperCase(), Type: lowerId_, StartDate: readDate_, EndDate: readDate_, OfferStart: readDate_,
    OfferTag: v => str_(v).toUpperCase(),
  },
};

function getSheet_(name) {
  const sheet = SpreadsheetApp.getActive().getSheetByName(name);
  if (!sheet) throw new Error('Missing sheet "' + name + '". Run setup() first.');
  return sheet;
}

function loadTable_(name) {
  const sheet = getSheet_(name);
  const parsed = rowsFromValues_(name, sheet.getDataRange().getValues());
  return { name: name, sheet: sheet, headers: parsed.headers, rows: parsed.rows };
}

/** values[0] is the header row. Returns row objects with normalised dates, times, phones and text. */
function rowsFromValues_(name, values) {
  const headers = (values[0] || []).map(h => str_(h));
  const optional = OPTIONAL_COLUMNS[name] || [];
  const missing = HEADERS[name].filter(h => headers.indexOf(h) === -1 && optional.indexOf(h) === -1);
  if (missing.length) throw new Error('Sheet "' + name + '" is missing columns: ' + missing.join(', ') + '. Run setup().');

  const norm = NORMALIZE[name] || {};
  const rows = [];
  for (let i = 1; i < values.length; i++) {
    if (values[i].every(v => v === '' || v === null)) continue;
    const obj = { _row: i + 1 };
    headers.forEach((h, c) => {
      if (h) obj[h] = norm[h] ? norm[h](values[i][c]) : values[i][c];
    });
    rows.push(obj);
  }
  return { headers: headers, rows: rows };
}

function rowValues_(table, obj) {
  const userText = USER_TEXT_COLUMNS[table.name] || [];
  return table.headers.map(h => {
    const v = obj[h];
    if (v === undefined || v === null) return '';
    return userText.indexOf(h) !== -1 ? encodeText_(v) : v;
  });
}

function saveRow_(table, obj) {
  table.sheet.getRange(obj._row, 1, 1, table.headers.length).setValues([rowValues_(table, obj)]);
}

function appendRow_(table, obj) {
  const sheet = table.sheet;
  const r = sheet.getLastRow() + 1;
  if (r > sheet.getMaxRows()) {
    const added = 200;
    sheet.insertRowsAfter(sheet.getMaxRows(), added);
    applyColumnFormats_(sheet, table.name, table.headers, r, added); // before writing, so values stay text
  }
  sheet.getRange(r, 1, 1, table.headers.length).setValues([rowValues_(table, obj)]);
  obj._row = r;
  table.rows.push(obj);
}

/** Replaces all data rows (used for the small Sessions sheet). */
function rewriteTable_(table, rows) {
  const sheet = table.sheet;
  const last = sheet.getLastRow();
  if (last > 1) sheet.getRange(2, 1, last - 1, table.headers.length).clearContent();
  if (rows.length) sheet.getRange(2, 1, rows.length, table.headers.length).setValues(rows.map(r => rowValues_(table, r)));
}

function deleteRows_(table, rows) {
  rows.map(r => r._row).sort((a, b) => b - a).forEach(n => table.sheet.deleteRow(n));
}

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) fail_('The booking system is busy. Please try again in a moment.', 'BUSY');
  try {
    return fn();
  } finally {
    SpreadsheetApp.flush();
    lock.releaseLock();
  }
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

function str_(v) {
  return v === null || v === undefined ? '' : String(v).trim();
}

function lowerId_(v) {
  return str_(v).toLowerCase();
}

function fmt_(date, pattern) {
  return Utilities.formatDate(date, TZ, pattern);
}

function toMin_(t) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(str_(t));
  return m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
}

function fromMin_(m) {
  return pad2_(Math.floor(m / 60)) + ':' + pad2_(m % 60);
}

function pad2_(n) {
  return ('0' + n).slice(-2);
}

function isRealDate_(s) {
  if (!DATE_RE.test(s)) return false;
  const d = new Date(s + 'T12:00:00+05:30');
  return !isNaN(d.getTime()) && fmt_(d, 'yyyy-MM-dd') === s;
}

/** "2026-12-01" -> "Tue, 1 Dec" */
function dateLabel_(s) {
  return DATE_RE.test(s) ? fmt_(new Date(s + 'T12:00:00+05:30'), 'EEE, d MMM') : s;
}

/** "13:45" -> "1:45 PM" */
function timeLabel_(t) {
  const m = toMin_(t);
  if (isNaN(m)) return str_(t);
  const h = Math.floor(m / 60);
  return ((h % 12) || 12) + ':' + pad2_(m % 60) + (h < 12 ? ' AM' : ' PM');
}

/** Date or epoch ms -> "2026-12-01T11:15:00+05:30" (empty string for blanks). */
function isoTime_(v) {
  if (v === '' || v === null || v === undefined) return '';
  const d = isDate_(v) ? v : new Date(typeof v === 'number' ? v : String(v));
  return isNaN(d.getTime()) ? str_(v) : fmt_(d, "yyyy-MM-dd'T'HH:mm:ssXXX");
}

function sha256Hex_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)
    .map(b => ('0' + ((b + 256) % 256).toString(16)).slice(-2))
    .join('');
}

// ---------------------------------------------------------------------------
// Setup (safe to run again: it never deletes data, and it repairs auto-converted cells)
// ---------------------------------------------------------------------------

function setup() {
  const ss = SpreadsheetApp.getActive();
  ss.setSpreadsheetTimeZone(TZ);
  sheetTzCache_ = TZ;
  const addedColumns = {}; // columns this run added to an existing sheet, by sheet name

  Object.keys(HEADERS).forEach(name => {
    const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
    const lastCol = sheet.getLastColumn();
    const current = lastCol ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(h => str_(h)) : [];
    if (!current.some(h => h)) {
      sheet.getRange(1, 1, 1, HEADERS[name].length).setValues([HEADERS[name]]);
    } else {
      // Add any missing columns at the end, keeping existing ones where they are.
      const missing = HEADERS[name].filter(h => current.indexOf(h) === -1);
      if (missing.length) sheet.getRange(1, lastCol + 1, 1, missing.length).setValues([missing]);
      addedColumns[name] = missing;
    }
    sheet.getRange(1, 1, 1, sheet.getLastColumn()).setFontWeight('bold');
    sheet.setFrozenRows(1);

    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(h => str_(h));
    const dataRows = sheet.getMaxRows() - 1;
    if (dataRows > 0) {
      // Formats first (rows 2..max), so nothing written afterwards is auto-converted.
      applyColumnFormats_(sheet, name, headers, 2, dataRows);
      if (name === SHEET.BOOKINGS) {
        setListValidation_(sheet, headers.indexOf('Status') + 1, dataRows, ALL_STATUSES);
        setListValidation_(sheet, headers.indexOf('Source') + 1, dataRows, SOURCES);
      }
    }
    repairConvertedCells_(sheet, name, headers);
  });

  seedSettings_(addedColumns[SHEET.SETTINGS] || []);
  seedConfig_();
  seedCampaigns_(addedColumns[SHEET.CAMPAIGNS] || []);

  // Remove the empty default tab that new spreadsheets start with.
  const blank = ss.getSheetByName('Sheet1');
  if (blank && blank.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(blank);

  console.log('Setup complete. Next: set the ADMIN_PASSWORD script property, then run testAll().');
}

/** Plain-text and whole-number formats for one block of rows. */
function applyColumnFormats_(sheet, name, headers, startRow, numRows) {
  (TEXT_COLUMNS[name] || []).forEach(h => {
    const c = headers.indexOf(h) + 1;
    if (c > 0) sheet.getRange(startRow, c, numRows, 1).setNumberFormat('@');
  });
  (NUMBER_COLUMNS[name] || []).forEach(h => {
    const c = headers.indexOf(h) + 1;
    if (c > 0) sheet.getRange(startRow, c, numRows, 1).setNumberFormat('0');
  });
}

/**
 * Cells written before the text formats existed may already hold Date objects or numbers.
 * Rewrite date/time/phone/age columns as plain text (one write per changed column).
 */
function repairConvertedCells_(sheet, name, headers) {
  const readers = {
    Settings: { StartTime: readTime_, EndTime: readTime_ },
    Bookings: { Date: readDate_, SlotTime: readTime_, Phone: readPhone_, Age: v => str_(v) },
    BlockedSlots: { Date: readDate_, SlotTime: readTime_ },
  }[name];
  const lastRow = sheet.getLastRow();
  if (!readers || lastRow < 2) return;
  Object.keys(readers).forEach(h => {
    const c = headers.indexOf(h) + 1;
    if (c < 1) return;
    const range = sheet.getRange(2, c, lastRow - 1, 1);
    const values = range.getValues();
    let changed = false;
    const fixed = values.map(row => {
      if (isDate_(row[0]) || typeof row[0] === 'number') {
        changed = true;
        return [readers[h](row[0])];
      }
      return [row[0]];
    });
    if (changed) range.setValues(fixed);
  });
}

function setListValidation_(sheet, col, rows, values) {
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(values, true).setAllowInvalid(false).build();
  sheet.getRange(2, col, rows, 1).setDataValidation(rule);
}

/**
 * Adds missing default locations. When setup() has just added a column to an existing Settings tab
 * (e.g. ClosedDays), fills that column with the default for the default locations. Values the clinic
 * changed later are never overwritten, because a column is only "new" on the run that adds it.
 */
function seedSettings_(newColumns) {
  const table = loadTable_(SHEET.SETTINGS);
  DEFAULT_LOCATIONS.forEach(row => {
    const defaults = {};
    HEADERS.Settings.forEach((h, i) => { defaults[h] = row[i]; });
    const existing = table.rows.find(r => r.LocationID === row[0]);
    if (!existing) {
      appendRow_(table, defaults);
      return;
    }
    const fill = newColumns.filter(h => str_(existing[h]) === '' && defaults[h] !== undefined);
    if (!fill.length) return;
    fill.forEach(h => { existing[h] = defaults[h]; });
    saveRow_(table, existing);
  });
}

/**
 * Adds the default campaigns that are missing (by CampaignID). When setup() has just added columns to
 * an existing Campaigns tab (e.g. the Hinglish ones), fills those columns for the default campaigns,
 * only in empty cells. Nothing else in existing rows changes, and a column is only "new" on the run
 * that adds it, so text the clinic edits or clears later is left alone.
 */
function seedCampaigns_(newColumns, defaults) {
  const table = loadTable_(SHEET.CAMPAIGNS);
  (defaults || DEFAULT_CAMPAIGNS).forEach(c => {
    const existing = table.rows.find(r => r.CampaignID === c.CampaignID);
    if (!existing) {
      appendRow_(table, Object.assign({}, c));
      return;
    }
    // Only the empty cells being filled are written; the rest of the row is not rewritten.
    (newColumns || []).forEach(h => {
      const col = table.headers.indexOf(h) + 1;
      if (col < 1 || str_(existing[h]) !== '' || str_(c[h]) === '') return;
      table.sheet.getRange(existing._row, col).setValues([[c[h]]]);
      existing[h] = c[h];
    });
  });
}

function seedConfig_() {
  const table = loadTable_(SHEET.CONFIG);
  const existing = table.rows.map(r => str_(r.Key));
  DEFAULT_CONFIG.forEach(row => {
    if (existing.indexOf(row[0]) !== -1) return;
    appendRow_(table, { Key: row[0], Value: String(row[1]), Notes: row[2] });
  });
}

// ---------------------------------------------------------------------------
// Manual clean-up of trial bookings. Run from the Apps Script editor only: it is deliberately not
// in ACTIONS, so doGet/doPost can never reach it.
// ---------------------------------------------------------------------------

/**
 * A trial booking's patient name: exactly "TEST", or "TEST" followed by a space, digit, hyphen or
 * underscore ("TEST Ravi", "TEST1", "TEST-family", "TEST_2"). Uppercase only; a leading apostrophe
 * is ignored. Real names such as "Testa", "Tester" or "test ravi" never match.
 */
function isTestName_(name) {
  return /^TEST(?:$|[\s\d_-])/.test(str_(name).replace(/^'+/, ''));
}

/**
 * Deletes every Bookings row with a trial name (see isTestName_) and every BlockedSlots row whose
 * Reason starts with uppercase "TEST" (so a real reason such as "Testing new machine" is kept).
 * Rows are removed bottom-up under the script lock.
 */
function deleteTestBookings() {
  const result = withLock_(() => {
    const bookings = loadTable_(SHEET.BOOKINGS);
    const testBookings = bookings.rows.filter(r => isTestName_(r.Name));
    deleteRows_(bookings, testBookings);

    const blocked = loadTable_(SHEET.BLOCKED);
    const testBlocks = blocked.rows.filter(r => str_(r.Reason).replace(/^'+/, '').indexOf('TEST') === 0);
    deleteRows_(blocked, testBlocks);

    return { bookings: testBookings.length, blockedSlots: testBlocks.length };
  });
  console.log('deleteTestBookings: removed ' + result.bookings + ' row(s) from Bookings and ' +
    result.blockedSlots + ' row(s) from BlockedSlots.');
  return result;
}

// ---------------------------------------------------------------------------
// Self-test: runs against a fake "now" in 2099 and deletes everything it created, even on failure
// ---------------------------------------------------------------------------

function testAll() {
  const ctx = makeCtx_(new Date('2099-01-05T07:00:00+05:30'));
  ctx.test = true; // skips the per-phone rate limit
  // The tests assume both clinics close on Sunday and a 3-open-day booking window, whatever the Settings
  // and Config tabs currently say (the window checks below name exact dates for 3 days).
  const sundayClosed = c => {
    c.locations.forEach(l => { l.closedDays = [0]; });
    c.cfg.DaysAhead = 3;
  };
  sundayClosed(ctx);
  const active = ctx.locations.filter(l => l.active);
  const loc = active[0];
  if (!loc) throw new Error('testAll needs at least one active location in Settings.');
  const loc2 = active[1] || null;
  const slots = generateSlots_(loc);
  if (slots.length < 9) throw new Error('testAll needs a location with at least 9 slots.');

  const date = ctx.today;              // 2099-01-05
  const tomorrow = addDays_(ctx, 1);   // 2099-01-06
  const patient = (name, phone, slotTime, extra) => Object.assign(
    { locationId: loc.id, date: date, age: 40, reason: 'Test', name: name, phone: phone, slotTime: slotTime }, extra || {});
  const results = [];
  const check = (name, ok, info) => results.push((ok ? 'PASS  ' : 'FAIL  ') + name + (ok ? '' : '  -> ' + JSON.stringify(info)));
  const expectError = (name, fn, code) => {
    try {
      fn();
      check(name, false, 'no error was thrown');
    } catch (e) {
      check(name, !!e.userFacing && (!code || e.code === code), (e.code || 'internal') + ': ' + e.message);
    }
  };
  const attempt = (name, fn) => {
    try { return fn(); } catch (e) { check(name, false, (e.code || 'internal') + ': ' + e.message); return null; }
  };
  const ss = SpreadsheetApp.getActive();

  try {
    // --- Real Sheets type handling -------------------------------------------------------------
    const old = ss.getSheetByName(TEST_TMP_SHEET);
    if (old) ss.deleteSheet(old);
    const tmp = ss.insertSheet(TEST_TMP_SHEET);
    // A fresh sheet has no text formats, so Sheets converts these just as if typed by hand.
    tmp.getRange(1, 1, 1, 4).setValues([['2099-01-06', '18:00', '9876543210', '20:00']]);
    SpreadsheetApp.flush();
    const raw = tmp.getRange(1, 1, 1, 4).getValues()[0];
    check('sheet types: Sheets converted the typed date to a Date object', isDate_(raw[0]), typeof raw[0]);
    check('sheet types: Date cell reads as yyyy-MM-dd', readDate_(raw[0]) === '2099-01-06', String(raw[0]));
    check('sheet types: time cell reads as HH:mm', readTime_(raw[1]) === '18:00' && readTime_(raw[3]) === '20:00', String(raw[1]));
    check('sheet types: numeric phone reads as 10 digits', readPhone_(raw[2]) === '9876543210', raw[2]);

    const settingsRows = rowsFromValues_(SHEET.SETTINGS,
      [HEADERS.Settings, ['TestLoc', 'Test', raw[1], raw[3], 15, true]]).rows;
    const testLoc = locationsFromRows_(settingsRows)[0];
    const testSlots = generateSlots_(testLoc);
    check('sheet types: Settings with time cells generates 8 slots from 18:00',
      testSlots.length === 8 && testSlots[0] === '18:00' && testSlots[7] === '19:45', testSlots);

    const bookingRow = HEADERS.Bookings.map(h => ({ Date: raw[0], SlotTime: raw[1], Phone: raw[2] }[h] || ''));
    const parsed = rowsFromValues_(SHEET.BOOKINGS, [HEADERS.Bookings, bookingRow]).rows[0];
    check('sheet types: Bookings row with Date/time/number cells is normalised',
      parsed.Date === '2099-01-06' && parsed.SlotTime === '18:00' && parsed.Phone === '9876543210', parsed);

    // --- Booking, waitlist, booking ID ----------------------------------------------------------
    const a = apiBook_(patient('Test Patient A', '+91 99999-00001', slots[0]), ctx);
    check('book: first patient is Confirmed', a.status === 'Confirmed', a);

    const early = apiBook_(patient('Test Early Bird', '9999900006', slots[0], { date: tomorrow }), ctx);
    check('booking ID: uses the creation date (990105), not the appointment date (990106)',
      /^AEC-990105-[A-Z2-9]{4}$/.test(early.bookingId), early.bookingId);

    expectError('full: a taken slot without joinWaitlist is rejected',
      () => apiBook_(patient('Test Patient B', '9999900002', slots[0]), ctx), 'SLOT_FULL');
    const b = apiBook_(patient('Test Patient B', '9999900002', slots[0], { joinWaitlist: true, reason: '+2.5 reading' }), ctx);
    check('waitlist: B is Waitlisted #1', b.status === 'Waitlisted' && b.waitlistPos === 1, b);
    const c = apiBook_(patient('Test Patient C', '9999900003', slots[0], { joinWaitlist: true }), ctx);
    check('waitlist: C is Waitlisted #2', c.status === 'Waitlisted' && c.waitlistPos === 2, c);

    const avail = apiGetAvailability_({ locationId: loc.id }, ctx);
    const s0 = avail.days[0].slots.find(s => s.time === slots[0]);
    check('availability: slot shows full with 2 waiting', s0.status === 'full' && s0.waitlistCount === 2 && s0.waitlistOpen, s0);
    check('availability: window has DaysAhead days', avail.days.length === ctx.cfg.DaysAhead, avail.days.length);

    // --- Duplicate and family rules -------------------------------------------------------------
    expectError('duplicate: same name + phone twice on one date is rejected (case and spaces ignored)',
      () => apiBook_(patient('  test   patient a ', '09999900001', slots[1]), ctx), 'DUPLICATE_PATIENT');
    if (loc2) {
      const slots2 = generateSlots_(loc2);
      expectError('duplicate: same person at the other clinic on the same date is rejected',
        () => apiBook_(patient('Test Patient A', '9999900001', slots2[0], { locationId: loc2.id }), ctx), 'DUPLICATE_PATIENT');
    } else {
      results.push('SKIP  duplicate across clinics (only one active location)');
    }

    const fam = '9999900011';
    const famBooked = ['Family One', 'Family Two', 'Family Three'].map((n, i) =>
      attempt('family: ' + n + ' can book', () => apiBook_(patient(n, fam, slots[i + 1], { date: tomorrow }), ctx)));
    check('family: 3 different names on one phone all succeed', famBooked.every(x => x && x.status === 'Confirmed'), famBooked);
    expectError('family: a 4th booking on the same phone and date is rejected',
      () => apiBook_(patient('Family Four', fam, slots[4], { date: tomorrow }), ctx), 'PHONE_DAILY_LIMIT');
    const fam4 = attempt('family: reception walk-in can add a 4th family member',
      () => apiAddWalkIn_(patient('Family Four', fam, slots[4], { date: tomorrow }), ctx));
    check('family: reception walk-in bypasses the phone limit', fam4 && fam4.status === 'Confirmed', fam4);
    expectError('family: reception walk-in cannot duplicate the same patient',
      () => apiAddWalkIn_(patient('family one', fam, slots[0], { date: tomorrow, joinWaitlist: true }), ctx), 'DUPLICATE_PATIENT');
    if (famBooked[1]) {
      expectError('update: renaming to an existing family member on the same date is rejected',
        () => apiUpdateBooking_({ bookingId: famBooked[1].bookingId, fields: { name: 'Family One' } }, ctx), 'DUPLICATE_PATIENT');
    }

    // --- Validation -----------------------------------------------------------------------------
    expectError('honeypot: filled "website" field is rejected',
      () => apiBook_(patient('Bot', '9999900009', slots[1], { website: 'spam' }), ctx), 'REJECTED');
    expectError('validation: bad phone is rejected',
      () => apiBook_(patient('Test Patient X', '12345', slots[1]), ctx), 'VALIDATION');
    try {
      apiBook_(patient('Test Patient X', '12345', slots[1]), ctx);
      check('validation: error names the field', false, 'no error was thrown');
    } catch (e) {
      check('validation: error names the field (phone)', e.field === 'phone', e.field);
    }
    const longReason = attempt('validation: a 200-character reason is accepted',
      () => apiBook_(patient('Test Long Reason', '9999900012', slots[0], { date: addDays_(ctx, 2), reason: 'r'.repeat(200) }), ctx));
    check('validation: a 200-character reason is accepted', longReason && longReason.status === 'Confirmed', longReason);
    expectError('validation: slot not in Settings is rejected',
      () => apiBook_(patient('Test Patient X', '9999900008', '03:07'), ctx), 'VALIDATION');

    // --- Cancel and reschedule with promotion ---------------------------------------------------
    const cancelled = apiSetStatus_({ bookingId: a.bookingId, status: 'Cancelled' }, ctx);
    check('cancel: B is promoted to Confirmed',
      cancelled.promoted && cancelled.promoted.bookingId === b.bookingId && cancelled.promoted.status === 'Confirmed', cancelled.promoted);
    const listed = apiListBookings_({ date: date, locationId: loc.id }, ctx);
    check('listBookings: summary lists every slot with a label',
      listed.summary[0].slots.length === slots.length && listed.summary[0].slots[0].time === slots[0] && !!listed.summary[0].slots[0].label,
      listed.summary[0].slots && listed.summary[0].slots[0]);
    const afterCancel = listed.bookings;
    const cRow = afterCancel.find(x => x.bookingId === c.bookingId);
    check('cancel: C is renumbered to waitlist #1', cRow && cRow.status === 'Waitlisted' && cRow.waitlistPos === 1, cRow);

    const moved = apiReschedule_({ bookingId: b.bookingId, date: date, slotTime: slots[2] }, ctx);
    check('reschedule: B moved to the new slot, ID unchanged',
      moved.booking.slotTime === slots[2] && moved.booking.status === 'Confirmed' && moved.booking.bookingId === b.bookingId, moved.booking);
    check('reschedule: C promoted into the freed slot',
      moved.promoted && moved.promoted.bookingId === c.bookingId && moved.promoted.status === 'Confirmed', moved.promoted);
    expectError('reschedule: cannot move into a taken slot',
      () => apiReschedule_({ bookingId: c.bookingId, date: date, slotTime: slots[2] }, ctx), 'SLOT_FULL');
    expectError('reschedule: reception cannot move a booking into a past day',
      () => apiReschedule_({ bookingId: c.bookingId, date: addDays_(ctx, -1), slotTime: slots[3] }, ctx), 'PAST_DATE');
    expectError('walk-in: reception cannot book a past day',
      () => apiAddWalkIn_(patient('Test Past', '9999900007', slots[1], { date: addDays_(ctx, -1) }), ctx), 'PAST_DATE');
    // Reception uses the same window as the public site: the next DaysAhead open days.
    const lastOpen = addDays_(ctx, 2); // Mon window = Mon, Tue, Wed
    const edge = attempt('walk-in: reception can book on the last day of the window',
      () => apiAddWalkIn_(patient('Test Edge', '9999900007', slots[6], { date: lastOpen }), ctx));
    check('walk-in: reception can book on the last open day of the window', edge && edge.status === 'Confirmed', edge);
    expectError('walk-in: reception cannot book beyond the window (10 days ahead)',
      () => apiAddWalkIn_(patient('Test Later', '9999900021', slots[1], { date: addDays_(ctx, 10) }), ctx), 'OUTSIDE_WINDOW');
    expectError('walk-in: reception cannot book the day after the window',
      () => apiAddWalkIn_(patient('Test Later', '9999900021', slots[1], { date: addDays_(ctx, 3) }), ctx), 'OUTSIDE_WINDOW');
    expectError('reschedule: reception cannot move a booking beyond the window',
      () => apiReschedule_({ bookingId: c.bookingId, date: addDays_(ctx, 5), slotTime: slots[3] }, ctx), 'OUTSIDE_WINDOW');
    const ctxLate = makeCtx_(new Date('2099-01-05T13:50:00+05:30')); // Monday, all morning slots started
    ctxLate.test = true;
    sundayClosed(ctxLate);
    // 13:50: a slot that ended (12:45–13:00) is refused; the running one (start <= 13:50 < end) is allowed.
    const step = loc.slotMinutes;
    const running = slots.find(t => toMin_(t) <= toMin_('13:50') && toMin_(t) + step > toMin_('13:50'));
    expectError('walk-in: reception cannot book a slot that has already ended today',
      () => apiAddWalkIn_(patient('Test Ended', '9999900022', slots[7]), ctxLate), 'SLOT_ENDED');
    expectError('reschedule: reception cannot move a booking into a slot that has ended today',
      () => apiReschedule_({ bookingId: c.bookingId, date: ctxLate.today, slotTime: slots[8] }, ctxLate), 'SLOT_ENDED');
    const started = attempt('walk-in: reception can book the slot that is running now',
      () => apiAddWalkIn_(patient('Test Running', '9999900022', running), ctxLate));
    check('walk-in: reception can book the slot that is running now (' + running + ')', started && started.status === 'Confirmed', started);
    const lateSlots = apiListBookings_({ date: ctxLate.today, locationId: loc.id }, ctxLate).summary[0].slots;
    check('listBookings: ended is true for finished slots today and false for the running one',
      lateSlots[0].ended === true && lateSlots.find(x => x.time === running).ended === false &&
        apiListBookings_({ date: addDays_(ctx, 1), locationId: loc.id }, ctxLate).summary[0].slots.every(x => x.ended === false),
      lateSlots.map(x => x.time + ':' + x.ended).join(' '));
    expectError('block: reception cannot block more than 30 days ahead',
      () => apiBlockSlot_({ locationId: loc.id, date: addDays_(ctx, BLOCK_DAYS_AHEAD + 1), reason: 'Test far block' }, ctx), 'VALIDATION');

    // Age: never required. Online bookings ignore it (blank Age); a walk-in age is optional, checked when given.
    const ageError = (name, fn) => {
      try {
        fn();
        check(name, false, 'no error was thrown');
      } catch (e) {
        check(name, e.code === 'VALIDATION' && e.field === 'age', (e.code || 'internal') + '/' + e.field + ': ' + e.message);
      }
    };
    const noAge = attempt('age: online booking without an age is accepted',
      () => apiBook_(patient('Test No Age', '9999900024', slots[8], { age: undefined }), ctx));
    const noAgeListed = noAge && apiListBookings_({ date: date, locationId: loc.id }, ctx).bookings.find(x => x.bookingId === noAge.bookingId);
    check('age: online booking without an age is accepted and listed with age null',
      !!noAgeListed && noAgeListed.age === null && noAgeListed.status === 'Confirmed', noAgeListed);
    if (noAge) apiSetStatus_({ bookingId: noAge.bookingId, status: 'Cancelled' }, ctx);
    const strayAge = attempt('age: an online booking with an invalid age is still accepted',
      () => apiBook_(patient('Test Stray Age', '9999900025', slots[8], { age: 121 }), ctx));
    const strayListed = strayAge && apiListBookings_({ date: date, locationId: loc.id }, ctx).bookings.find(x => x.bookingId === strayAge.bookingId);
    check('age: an online booking ignores any age sent (stored blank, listed with age null)',
      !!strayListed && strayListed.age === null, strayListed);
    if (strayAge) apiSetStatus_({ bookingId: strayAge.bookingId, status: 'Cancelled' }, ctx);
    const walkNoAge = attempt('age: walk-in without an age is accepted',
      () => apiAddWalkIn_(patient('Test Walk No Age', '9999900026', slots[8], { age: null }), ctx));
    if (walkNoAge) apiSetStatus_({ bookingId: walkNoAge.bookingId, status: 'Cancelled' }, ctx);
    ageError('age: walk-in age 121 is rejected', () => apiAddWalkIn_(patient('Test Old', '9999900023', slots[8], { age: 121 }), ctx));
    ageError('age: walk-in age 4.5 is rejected', () => apiAddWalkIn_(patient('Test Half', '9999900023', slots[8], { age: '4.5' }), ctx));

    // --- Blocking -------------------------------------------------------------------------------
    apiBlockSlot_({ locationId: loc.id, date: date, slotTime: slots[3], reason: 'Test block' }, ctx);
    expectError('block: a blocked slot cannot be booked',
      () => apiBook_(patient('Test Patient D', '9999900004', slots[3]), ctx), 'BLOCKED');
    apiUnblockSlot_({ locationId: loc.id, date: date, slotTime: slots[3] }, ctx);

    // Blocking a booked slot, then moving its patient out, must not promote the waitlist into it.
    const e1 = apiBook_(patient('Test Block One', '9999900013', slots[4]), ctx);
    const e2 = apiBook_(patient('Test Block Two', '9999900014', slots[4], { joinWaitlist: true }), ctx);
    const blockedRes = apiBlockSlot_({ locationId: loc.id, date: date, slotTime: slots[4], reason: 'Test block' }, ctx);
    check('block: returns the patients already booked there', blockedRes.affectedBookings.length === 2, blockedRes.affectedBookings.length);
    const movedOut = apiReschedule_({ bookingId: e1.bookingId, date: addDays_(ctx, 1), slotTime: slots[5] }, ctx);
    const e2Row = apiListBookings_({ date: date, locationId: loc.id }, ctx).bookings.find(x => x.bookingId === e2.bookingId);
    check('block: moving a patient out of a blocked slot does not promote the waitlist into it',
      movedOut.promoted === null && e2Row.status === 'Waitlisted' && e2Row.waitlistPos === 1, { promoted: movedOut.promoted, e2: e2Row });
    const unblocked = apiUnblockSlot_({ locationId: loc.id, date: date, slotTime: slots[4] }, ctx);
    check('unblock: a freed slot promotes waitlist #1 to Confirmed',
      unblocked.promoted.length === 1 && unblocked.promoted[0].bookingId === e2.bookingId && unblocked.promoted[0].status === 'Confirmed',
      unblocked.promoted);
    const d = apiBook_(patient('Test Patient D', '9999900004', slots[3]), ctx);
    check('unblock: the slot can be booked again', d.status === 'Confirmed', d);

    // Whole-day unblock promotes in every slot of the day (Wednesday 2099-01-07).
    const day3 = addDays_(ctx, 2); // Wednesday, last day of the window
    const walk = (n, ph, s, extra) => apiAddWalkIn_(patient(n, ph, s, Object.assign({ date: day3 }, extra || {})), ctx);
    const z1 = walk('Test Day One', '9999900015', slots[2]);
    const z2 = walk('Test Day Two', '9999900016', slots[2], { joinWaitlist: true });
    const z3 = walk('Test Day Three', '9999900017', slots[3]);
    const z4 = walk('Test Day Four', '9999900018', slots[3], { joinWaitlist: true });
    const z5 = walk('Test Day Five', '9999900019', slots[3], { joinWaitlist: true });
    apiBlockSlot_({ locationId: loc.id, date: day3, reason: 'Test day block' }, ctx);
    const c1 = apiSetStatus_({ bookingId: z1.bookingId, status: 'Cancelled' }, ctx);
    const c3 = apiSetStatus_({ bookingId: z3.bookingId, status: 'Cancelled' }, ctx);
    check('block: cancelling inside a blocked day promotes nobody', c1.promoted === null && c3.promoted === null, [c1.promoted, c3.promoted]);
    const dayUnblock = apiUnblockSlot_({ locationId: loc.id, date: day3 }, ctx);
    const promotedIds = dayUnblock.promoted.map(p => p.bookingId).sort();
    check('unblock: whole-day unblock promotes waitlist #1 in every slot',
      promotedIds.length === 2 && promotedIds.join() === [z2.bookingId, z4.bookingId].sort().join(), promotedIds);
    const z5Row = apiListBookings_({ date: day3, locationId: loc.id }, ctx).bookings.find(x => x.bookingId === z5.bookingId);
    check('unblock: the rest of the waitlist is renumbered', z5Row.status === 'Waitlisted' && z5Row.waitlistPos === 1, z5Row);

    // --- Weekly closed days (Sunday) ----------------------------------------------------------
    const sunday = '2099-01-11';
    // deleteTestBookings() name rule (checked on the rule only, so real TEST rows are left alone here)
    const testNames = ['TEST', 'TEST Ravi', 'TEST1', 'TEST-family', 'TEST_2', "'TEST Ravi"];
    const realNames = ['Testa', 'Tester', 'test ravi', 'Test Ravi', 'TESTA', 'Ravi TEST', ' '];
    check('deleteTestBookings: matches TEST, "TEST …", TEST1, TEST-family, TEST_2 and a leading apostrophe',
      testNames.every(isTestName_), testNames.filter(n => !isTestName_(n)));
    check('deleteTestBookings: never matches Testa, Tester, test ravi, TESTA or Ravi TEST',
      !realNames.some(isTestName_), realNames.filter(isTestName_));
    check('closed days: "Sun, SUNDAY , thu." parses to Sunday and Thursday',
      parseClosedDays_(' Sun, SUNDAY , thu. ').join() === '0,4', parseClosedDays_(' Sun, SUNDAY , thu. '));
    check('closed days: getLocations lists Sunday as closed',
      apiGetLocations_({}, ctx).locations.every(l => l.closedDays.indexOf('Sunday') !== -1), apiGetLocations_({}, ctx).locations);
    const ctxSat = makeCtx_(new Date('2099-01-10T07:00:00+05:30')); // Saturday morning
    ctxSat.test = true;
    sundayClosed(ctxSat);
    const satDays = apiGetAvailability_({ locationId: loc.id }, ctxSat).days.map(x => x.date);
    check('closed days: a window spanning Sunday still has DaysAhead open days (Sat, Mon, Tue…)',
      satDays.length === ctx.cfg.DaysAhead && satDays[0] === '2099-01-10' && satDays[1] === '2099-01-12', satDays);
    check('closed days: Sunday never appears in availability',
      satDays.concat(avail.days.map(x => x.date)).every(x => weekdayOf_(x) !== 0), satDays);
    expectError('closed days: online booking on a Sunday is rejected',
      () => apiBook_(patient('Test Sunday', '9999900020', slots[0], { date: sunday }), ctxSat), 'CLOSED_DAY');
    expectError('closed days: walk-in on a Sunday is rejected',
      () => apiAddWalkIn_(patient('Test Sunday', '9999900020', slots[0], { date: sunday }), ctx), 'CLOSED_DAY');
    expectError('closed days: reschedule onto a Sunday is rejected',
      () => apiReschedule_({ bookingId: d.bookingId, date: sunday, slotTime: slots[0] }, ctx), 'CLOSED_DAY');
    const sunSummary = apiListBookings_({ date: sunday, locationId: loc.id }, ctx).summary[0];
    check('closed days: listBookings marks Sunday closed', sunSummary.closed === true && sunSummary.closedDay === 'Sunday' && sunSummary.freeSlots === 0, sunSummary);

    // --- Text round-trip: leading - + = are kept exactly and never become formulas ---------------
    const walkIn = apiAddWalkIn_(patient('Test Walk In', '9999900005', slots[1], { notes: '-1.75' }), ctx);
    check('walk-in: saved with Source=WalkIn', walkIn.status === 'Confirmed' && walkIn.source === 'WalkIn', walkIn);
    apiUpdateBooking_({ bookingId: d.bookingId, fields: { notes: '=SUM(1)' } }, ctx);

    const fresh = loadTable_(SHEET.BOOKINGS); // re-read from the Sheet
    const pub = id => publicBooking_(fresh.rows.find(r => r.BookingID === id));
    check('text: "-1.75" round-trips exactly', pub(walkIn.bookingId).notes === '-1.75', pub(walkIn.bookingId).notes);
    check('text: "+2.5 reading" round-trips exactly', pub(b.bookingId).reason === '+2.5 reading', pub(b.bookingId).reason);
    check('text: "=SUM(1)" round-trips exactly', pub(d.bookingId).notes === '=SUM(1)', pub(d.bookingId).notes);
    const dRow = fresh.rows.find(r => r.BookingID === d.bookingId)._row;
    const formula = fresh.sheet.getRange(dRow, fresh.headers.indexOf('Notes') + 1).getFormula();
    check('text: "=SUM(1)" is stored as text, not a formula', formula === '', formula);
    check('update: UpdatedBy is Reception', pub(d.bookingId).updatedBy === 'Reception', pub(d.bookingId));

    // --- Campaigns and the website offer tag ----------------------------------------------------
    const camps = loadTable_(SHEET.CAMPAIGNS);
    appendRow_(camps, { CampaignID: 'TEST_OFFER', Type: 'banner', Active: true, StartDate: '2099-01-04', EndDate: '2099-01-06',
      OfferStart: '2099-01-05', TitleHi: 'TEST', TitleEn: 'TEST', OfferTag: 'TEST_OFFER' });
    appendRow_(camps, { CampaignID: 'TEST_OFF', Type: 'popup', Active: false, StartDate: '2099-01-01', EndDate: '2099-01-31',
      TitleHi: 'TEST', TitleEn: 'TEST' });
    const ids = c2 => apiGetCampaigns_({}, c2).campaigns.map(x => x.id);
    check('campaigns: an active campaign is returned inside its dates', ids(ctx).indexOf('TEST_OFFER') !== -1, ids(ctx));
    check('campaigns: an inactive campaign is never returned', ids(ctx).indexOf('TEST_OFF') === -1, ids(ctx));
    const ctxAfter = makeCtx_(new Date('2099-01-07T07:00:00+05:30')); // Wednesday, after EndDate
    ctxAfter.test = true;
    sundayClosed(ctxAfter);
    check('campaigns: a campaign outside its dates is not returned', ids(ctxAfter).indexOf('TEST_OFFER') === -1, ids(ctxAfter));
    const offerNow = apiGetCampaigns_({}, ctx).campaigns.find(x => x.id === 'TEST_OFFER');
    check('campaigns: offerActive is true during the offer period', offerNow && offerNow.offerActive === true, offerNow);

    // Hinglish columns: returned by getCampaigns, blank when empty (the website then uses En)
    appendRow_(camps, { CampaignID: 'TEST_HINGLISH', Type: 'popup', Active: true, StartDate: '2099-01-01', EndDate: '2099-01-31',
      TitleHi: 'TEST', TitleEn: 'TEST en', BodyEn: 'Body en', CtaLabelEn: 'Go',
      TitleHinglish: 'TEST hinglish', BodyHinglish: 'Line ek\nLine do', CtaLabelHinglish: '' });
    const hgl = apiGetCampaigns_({}, ctx).campaigns.find(x => x.id === 'TEST_HINGLISH');
    check('campaigns: getCampaigns returns the Hinglish title and body',
      hgl && hgl.titleHinglish === 'TEST hinglish' && hgl.bodyHinglish === 'Line ek\nLine do', hgl);
    check('campaigns: an empty Hinglish cell is returned blank (the website falls back to En)',
      hgl && hgl.ctaLabelHinglish === '' && hgl.ctaLabelEn === 'Go' && offerNow.titleHinglish === '', hgl);
    check('campaigns: every default campaign has Hinglish text', DEFAULT_CAMPAIGNS.every(c =>
      str_(c.TitleHinglish) && str_(c.CtaLabelHinglish) && (!str_(c.BodyEn) || str_(c.BodyHinglish))),
      DEFAULT_CAMPAIGNS.map(c => c.CampaignID + ': ' + c.TitleHinglish));
    const oldTab = rowsFromValues_(SHEET.CAMPAIGNS, [HEADERS.Campaigns.filter(h => OPTIONAL_COLUMNS.Campaigns.indexOf(h) === -1),
      HEADERS.Campaigns.filter(h => OPTIONAL_COLUMNS.Campaigns.indexOf(h) === -1).map(h => h === 'CampaignID' ? 'TEST_OLD' : '')]);
    check('campaigns: a Campaigns tab without the Hinglish columns can still be read',
      oldTab.rows.length === 1 && str_(oldTab.rows[0].TitleHinglish) === '', oldTab.rows);

    // setup() filling newly added Hinglish columns: empty cells only, and only on the run that adds them
    appendRow_(camps, { CampaignID: 'TEST_SEED', Type: 'banner', Active: false, StartDate: '2099-01-01', EndDate: '2099-01-31',
      TitleHi: 'TEST', TitleEn: 'Clinic text', BodyHinglish: 'Clinic hinglish' });
    const seedDefault = [{ CampaignID: 'TEST_SEED', TitleEn: 'Default en', TitleHinglish: 'Default title',
      BodyHinglish: 'Default body', CtaLabelHinglish: 'Default cta' }];
    seedCampaigns_(OPTIONAL_COLUMNS.Campaigns, seedDefault);
    const seeded = () => loadTable_(SHEET.CAMPAIGNS).rows.filter(r => r.CampaignID === 'TEST_SEED');
    const s1 = seeded();
    check('setup: new Hinglish columns are filled for an existing default campaign',
      s1.length === 1 && s1[0].TitleHinglish === 'Default title' && s1[0].CtaLabelHinglish === 'Default cta', s1);
    check('setup: filling Hinglish columns keeps the clinic\'s existing text',
      s1[0].BodyHinglish === 'Clinic hinglish' && s1[0].TitleEn === 'Clinic text', s1);
    const seedRow = loadTable_(SHEET.CAMPAIGNS);
    seedRow.sheet.getRange(s1[0]._row, seedRow.headers.indexOf('TitleHinglish') + 1).setValues([['']]);
    seedCampaigns_([], seedDefault);
    const s2 = seeded();
    check('setup: a later run neither duplicates the campaign nor refills a cleared Hinglish cell',
      s2.length === 1 && str_(s2[0].TitleHinglish) === '', s2);

    // --- Changing SlotMinutes (15 -> 10) ---------------------------------------------------------
    const tenRows = rowsFromValues_(SHEET.SETTINGS,
      [HEADERS.Settings].concat(DEFAULT_LOCATIONS.map(r => r.slice(0, 4).concat([10], r.slice(5))))).rows;
    const tenLocs = locationsFromRows_(tenRows);
    const tenCount = id => { const l = tenLocs.find(x => x.id === id); return l ? generateSlots_(l).length : -1; };
    check('10-minute slots: Yashoda 11:00-14:00 gives 18 slots and Kidwai 18:00-20:00 gives 12',
      tenCount('yashoda') === 18 && tenCount('kidwai') === 12, { yashoda: tenCount('yashoda'), kidwai: tenCount('kidwai') });
    const stepCtx = minutes => {
      const c = makeCtx_(new Date('2099-02-02T07:00:00+05:30')); // a Monday with no other test bookings
      c.test = true;
      sundayClosed(c);
      c.locations.forEach(l => { l.slotMinutes = minutes; });
      return c;
    };
    const ctx15 = stepCtx(15);
    const ctx10 = stepCtx(10);
    const loc15 = ctx15.locations.find(l => l.id === loc.id);
    const loc10 = ctx10.locations.find(l => l.id === loc.id);
    const grid10 = generateSlots_(loc10);
    const oldTime = generateSlots_(loc15).find(t => grid10.indexOf(t) === -1);          // 11:15 at Yashoda
    const newTime = grid10.find(t => toMin_(t) > toMin_(oldTime) && generateSlots_(loc15).indexOf(t) === -1); // 11:20
    const stepDate = addDays_(ctx15, 1);
    const oldBooking = attempt('10-minute slots: book ' + oldTime + ' on the 15-minute grid',
      () => apiBook_(patient('Test Old Grid', '9999900040', oldTime, { date: stepDate, reason: '' }), ctx15));
    check('10-minute slots: a booking without a reason is accepted (' + oldTime + ', 15-minute grid)',
      oldBooking && oldBooking.status === 'Confirmed', oldBooking);
    const list10 = apiListBookings_({ date: stepDate, locationId: loc.id }, ctx10);
    const oldListed = oldBooking && list10.bookings.find(x => x.bookingId === oldBooking.bookingId);
    check('10-minute slots: the ' + oldTime + ' booking is still listed after the switch, marked offGrid',
      !!oldListed && oldListed.offGrid === true && oldListed.slotTime === oldTime, oldListed);
    check('10-minute slots: offGrid is set exactly for times not on the 10-minute grid',
      list10.bookings.every(x => x.offGrid === (grid10.indexOf(x.slotTime) === -1)), list10.bookings.map(x => x.slotTime + ':' + x.offGrid));
    check('10-minute slots: summary has slotMinutes 10 and only grid slots',
      list10.summary[0].slotMinutes === 10 && list10.summary[0].slots.length === grid10.length &&
        !list10.summary[0].slots.some(x => x.time === oldTime), list10.summary[0].slotMinutes);
    expectError('10-minute slots: a new booking at ' + oldTime + ' is rejected after the switch',
      () => apiBook_(patient('Test Off Grid', '9999900041', oldTime, { date: stepDate }), ctx10), 'VALIDATION');
    expectError('10-minute slots: a walk-in at ' + oldTime + ' is rejected after the switch',
      () => apiAddWalkIn_(patient('Test Off Grid', '9999900041', oldTime, { date: stepDate }), ctx10), 'VALIDATION');
    const onGrid = attempt('10-minute slots: book ' + newTime,
      () => apiBook_(patient('Test New Grid', '9999900042', newTime, { date: stepDate }), ctx10));
    check('10-minute slots: booking ' + newTime + ' works after the switch', onGrid && onGrid.status === 'Confirmed', onGrid);
    if (oldBooking) {
      const movedOld = attempt('10-minute slots: move the old-grid booking',
        () => apiReschedule_({ bookingId: oldBooking.bookingId, date: stepDate, slotTime: grid10[grid10.length - 1] }, ctx10));
      check('10-minute slots: reception can move the ' + oldTime + ' booking onto the new grid',
        movedOld && movedOld.booking.slotTime === grid10[grid10.length - 1], movedOld && movedOld.booking);
    }

    const tagged = apiBook_(patient('Test Offer In', '9999900030', slots[9]), ctx);
    check('offer: an online booking created during the offer period is tagged', tagged.offer === 'TEST_OFFER', tagged);
    const listedOffer = apiListBookings_({ date: date, locationId: loc.id }, ctx).bookings.find(x => x.bookingId === tagged.bookingId);
    check('offer: listBookings includes the offer tag', listedOffer && listedOffer.offer === 'TEST_OFFER', listedOffer);
    const walkOffer = apiAddWalkIn_(patient('Test Offer Walk', '9999900031', slots[10]), ctx);
    check('offer: a walk-in is never tagged', walkOffer.offer === null, walkOffer);
    const ctxBefore = makeCtx_(new Date('2099-01-04T07:00:00+05:30')); // Sunday: campaign live, offer not started
    ctxBefore.test = true;
    sundayClosed(ctxBefore);
    check('campaigns: before the offer starts the banner is live but offerActive is false',
      apiGetCampaigns_({}, ctxBefore).campaigns.some(x => x.id === 'TEST_OFFER' && x.offerActive === false), apiGetCampaigns_({}, ctxBefore).campaigns);
    const before = apiBook_(patient('Test Offer Before', '9999900032', slots[11], { date: addDays_(ctx, 1) }), ctxBefore);
    check('offer: a booking created before the offer period is not tagged', before.offer === null, before);
    const after = apiBook_(patient('Test Offer After', '9999900033', slots[4], { date: addDays_(ctxAfter, 0) }), ctxAfter);
    check('offer: a booking created after the offer period is not tagged', after.offer === null, after);

    // --- QR table-tent bookings -----------------------------------------------------------------
    // Earlier checks fill many slots, so take whichever slot is still free (never a fixed date/time).
    const freeDay = apiGetAvailability_({ locationId: loc.id }, ctx).days.find(x => x.slots.some(y => y.status === 'available'));
    if (!freeDay) throw new Error('qr: no free slot left in the test window');
    const qrDate = freeDay.date;
    const qrSlot = freeDay.slots.find(y => y.status === 'available').time;
    // ctx.test is true, so emailQrBooking_ returns before sending anything.
    const qr = apiBook_(patient('Test QR Guest', '9999900050', qrSlot, { date: qrDate, src: 'qr' }), ctx);
    check('qr: src=qr saves Source QR', qr.source === 'QR', qr);
    const qrList = apiListBookings_({ date: qrDate, locationId: loc.id }, ctx);
    check('qr: listBookings never lists the QR booking', !qrList.bookings.some(x => x.source === 'QR'), qrList.bookings);
    check('qr: the dashboard sees its slot as taken, without patient details',
      qrList.blocked.some(x => x.slotTime === qrSlot && x.taken === true && x.reason === ''), qrList.blocked);
    check('qr: getAvailability shows the slot as unavailable', apiGetAvailability_({ locationId: loc.id }, ctx).days
      .find(x => x.date === qrDate).slots.find(x => x.time === qrSlot).status !== 'available');
    expectError('qr: nobody else can take the slot',
      () => apiAddWalkIn_(patient('Test QR Clash', '9999900051', qrSlot, { date: qrDate }), ctx), 'SLOT_FULL');
    expectError('qr: reception actions cannot find it by ID',
      () => apiSetStatus_({ bookingId: qr.bookingId, status: 'Arrived' }, ctx), 'NOT_FOUND');
  } catch (e) {
    check('testAll stopped early', false, (e.code || 'internal') + ': ' + e.message);
  } finally {
    cleanupTestData_();
  }

  console.log(results.join('\n'));
  const failed = results.filter(r => r.indexOf('FAIL') === 0);
  if (failed.length) throw new Error(failed.length + ' of ' + results.length + ' checks failed:\n' + failed.join('\n'));
  console.log('All ' + results.length + ' checks passed. Test rows removed.');
  return results;
}

/** Removes every row on a 2099 date, test campaigns and the temporary sheet. Runs even when a check fails. */
function cleanupTestData_() {
  try {
    const camps = loadTable_(SHEET.CAMPAIGNS);
    deleteRows_(camps, camps.rows.filter(r => r.CampaignID.indexOf('TEST_') === 0));
  } catch (e) {
    console.error('cleanup of Campaigns failed: ' + e.message);
  }
  [SHEET.BOOKINGS, SHEET.BLOCKED].forEach(name => {
    try {
      const table = loadTable_(name);
      deleteRows_(table, table.rows.filter(r => String(r.Date).indexOf(TEST_DATE_PREFIX) === 0));
    } catch (e) {
      console.error('cleanup of ' + name + ' failed: ' + e.message);
    }
  });
  const ss = SpreadsheetApp.getActive();
  const tmp = ss.getSheetByName(TEST_TMP_SHEET);
  if (tmp) ss.deleteSheet(tmp);
}
