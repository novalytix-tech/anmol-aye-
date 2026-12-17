# Anmol Eye Clinic: booking backend (Google Apps Script)

The appointment system uses a private Google Sheet as its database, plus a script attached to that Sheet. The script is published as a web app, and the website talks to it.

| File | What it is |
|---|---|
| `Code.gs` | All of the backend code |
| `appsscript.json` | Project settings: Asia/Kolkata time zone and web app access |

> **Keep the Google Sheet private.** It holds patient names, phone numbers and ages. Do not share it with "Anyone with the link". The website never reads the Sheet directly. It only goes through the script, which returns appointment times and never patient details (unless reception is logged in).

---

## First-time setup

### 1. Create the Sheet
1. Go to <https://sheets.new> while signed in to the clinic's Google account.
2. Name it, for example **Anmol Eye Clinic – Appointments**.

### 2. Add the script
1. In the Sheet, open **Extensions → Apps Script**.
2. Delete everything in the default `Code.gs` and paste in the contents of this folder's `Code.gs`.
3. Click the **gear icon (Project Settings)** and tick **"Show 'appsscript.json' manifest file in editor"**.
4. Go back to the **Editor**, open `appsscript.json`, replace its contents with this folder's `appsscript.json`, and click **Save**.

### 3. Run `setup()` once
1. Pick **`setup`** in the function dropdown at the top of the editor, then click **Run**.
2. Google asks for permission. Choose the clinic account, then **Advanced → Go to (project name) → Allow**. The script can only access this one spreadsheet.
3. The Sheet now has these tabs: **Settings, Config, Bookings, BlockedSlots, Sessions**.

`setup()` is safe to run again. It adds missing tabs, columns and default settings, and never deletes data. It also:
- Sets the date, time, phone and text columns to **plain text** so Google Sheets doesn't turn `2026-12-03`, `11:00`, `9876543210` or `-1.75` into dates or numbers.
- Repairs any cells that were already converted before the formatting existed.

### 4. Set the reception password
1. In Apps Script, open **Project Settings**, scroll to **Script Properties**, and click **Add script property**.
2. Property: `ADMIN_PASSWORD`. Value: a strong password for the reception dashboard.
3. Click **Save script properties**.

The password lives only here, never in the code or the Sheet. To change it, edit the property. Anyone already logged in stays logged in until their session expires (12 hours by default).

### 5. Run the self-test (recommended)
Pick **`testAll`** and click **Run**, then open **Execution log**. Every line should start with `PASS`. The test makes bookings on dates in the year 2099 and creates a temporary tab called `__testAll_tmp`. Both are deleted at the end, even if a check fails, so real data is not touched.

### 6. Deploy as a web app
1. Click **Deploy → New deployment**.
2. Click the gear next to "Select type" and choose **Web app**.
3. Description: `v1`. **Execute as: Me**. **Who has access: Anyone**.
4. Click **Deploy** and copy the **Web app URL**. It ends in `/exec`.
5. Check it works: open the URL in a browser. You should see `{"ok":true,"service":"Anmol Eye Clinic booking API",...}`.

The website needs this `/exec` URL. Store it as an environment variable, for example `VITE_BOOKING_API_URL`.

---

## Removing trial bookings

Name test bookings TEST…, then run deleteTestBookings() from the editor.

In detail: give every trial booking a patient name that is exactly `TEST`, or starts with `TEST` followed by a space, digit, hyphen or underscore (for example `TEST Ramesh`, `TEST1`, `TEST-family`), and every trial block a reason starting with `TEST` (uppercase). When you are done, pick **`deleteTestBookings`** in the Apps Script editor and click **Run**. It removes those Bookings and BlockedSlots rows, and the Execution log says how many. It cannot be called from the website.

> Only uppercase `TEST` counts, so real names such as "Testa", "Tester" or "test ravi" are never removed. Block reasons must start with uppercase `TEST`, so a real reason like "Testing new machine" is kept.

---

## Updating the code later

Changes reach the live site only after you deploy a new version, and you must **edit the existing deployment**. Creating a new deployment would give you a different URL.

1. Paste the updated `Code.gs` and click **Save**.
2. Run **`setup()`** once more. This applies any new column formats or columns, and is safe to repeat.
3. Run **`testAll()`** and check that every line says `PASS`.
4. Click **Deploy → Manage deployments**.
5. Select the existing web app deployment and click the **pencil (Edit)**.
6. Under **Version**, choose **New version**, then click **Deploy**.

The `/exec` URL stays the same, so the website needs no change.

---

## Day-to-day settings (in the Sheet; no redeploy needed)

**Settings tab:** one row per clinic. Appointment times are always generated from this tab.

| LocationID | LocationName | StartTime | EndTime | SlotMinutes | Active | ClosedDays |
|---|---|---|---|---|---|---|
| yashoda | Yashoda Nagar | 11:00 | 14:00 | 10 | TRUE | Sunday |
| kidwai | Hemlata Clinic, Kidwai Nagar | 18:00 | 20:00 | 10 | TRUE | Sunday |

- Type times as `18:00` (24-hour) or `6:00 PM`. Either works, even if Sheets turns the cell into a time value. EndTime is when the last appointment *finishes*, so 11:00–14:00 in 10-minute steps gives 18 slots (the last one at 13:50) and 18:00–20:00 gives 12 (the last one at 19:50). With 15 minutes it is 12 and 8.
- **SlotMinutes** can be changed at any time (for example from 15 to 10); the website and dashboard follow it on their next refresh. Bookings already made on the old grid (such as 11:15 after a switch to 10 minutes) are kept: the dashboard lists them in time order with an "Old time" badge, and reception can Move them as usual. No new booking or walk-in can be made at an old-grid time.
- Set **Active** to `FALSE` to stop online booking at that clinic.
- **ClosedDays** lists the weekdays the clinic is always closed, separated by commas: `Sunday`, or `Sun, Thu`. Leave it blank to open every day. Closed days never appear in online booking, and neither patients nor reception can book them. For a one-off closure such as a holiday, block the day instead.
- **Do not change LocationID.** It must match the branch ids in the website (`src/data/clinicData.ts`).

**Config tab**

| Key | Default | Meaning |
|---|---|---|
| DaysAhead | 7 | Bookable open days, counting today (the website shows a 7-day date row) |
| BookingCutoffMinutes | 30 | Online booking closes this long before a slot starts |
| WaitlistCapPerSlot | 3 | Maximum waitlisted patients per slot |
| SessionHours | 12 | How long a reception login lasts |
| ClinicWhatsApp | 919454077294 | Clinic WhatsApp number (country code, no `+`) |
| QREmails | *(blank)* | Who gets an email for each QR table-tent booking, comma-separated. Blank = no email |

**QR table-tent bookings:** the QR code opens `/book-appointment?src=qr`. Those bookings are saved with Source `QR`, hold their slot like any booking, and are **never shown in the reception dashboard** (the slot shows as "Not available", with no patient details, and no dashboard action can find them). Instead, one email goes to the `QREmails` addresses. Website, walk-in and phone bookings never send email. Sending email needs the `script.send_mail` permission in `appsscript.json`; approve it when you next run `setup()`.

**Campaigns tab:** website banners and pop-ups. Edit the text and dates here; no code change or redeploy is needed. The website shows a campaign while **Active** is `TRUE` and today (India time) is between **StartDate** and **EndDate** (`yyyy-MM-dd`, inclusive).

| Column | Meaning |
|---|---|
| CampaignID | Unique name, e.g. `FREE_CHECKUP_DEC` |
| Type | `banner` (strip at the top of the site) or `popup` (shown once per visit) |
| Active | `TRUE` / `FALSE`. Set to `FALSE` to end a campaign early |
| StartDate, EndDate | When it is shown |
| OfferStart | First day website bookings get the offer (blank = StartDate). The offer ends with EndDate |
| TitleHi, TitleEn | Title in Hindi and English |
| BodyHi, BodyEn | Pop-up text: one point per line; after a blank line, a closing note |
| ImageURL | Optional pop-up image (replaces the list), e.g. `/clinics/cataract-campaign-poster.jpg` |
| CtaLabelHi, CtaLabelEn | Button text |
| TitleHinglish, BodyHinglish, CtaLabelHinglish | Text for Hinglish visitors (Hindi in Latin letters). A blank cell shows the En text instead. `setup()` adds these columns at the end of the header row |
| OfferTag | For offers: website bookings made between OfferStart and EndDate get this tag in the Bookings **Offer** column, and reception sees a green badge. Walk-ins and phone bookings are never tagged |

`setup()` adds two campaigns: `FREE_CHECKUP_DEC` (banner, shown from 2 Dec, offer for website bookings made 5–15 Dec) and `CATARACT_AWARENESS` (pop-up, 2–31 Dec). It never changes rows that already exist, with one exception: on the run that adds new columns (such as the Hinglish ones), it fills those columns for these two campaigns, in empty cells only.

**Upgrading a Sheet made before the Hinglish columns:** deploy the new Code.gs, then run `setup()` once. Until then the website keeps working and Hinglish visitors see the En text. The pop-up's Hinglish text is medical, so have the doctor check it like the website's Hindi text.

**BlockedSlots tab:** reception normally blocks times from the dashboard. You can also add a row here by hand. Type the date as `2026-12-25` or `25/12/2026` (day first). Leave SlotTime blank to block the whole day.

**Bookings tab:** you can read it at any time. Prefer the dashboard for changes, because it handles waitlist promotion. If you edit by hand, Status must be one of `Confirmed, Waitlisted, Cancelled, Arrived, Completed, NoShow`.

- **Leading apostrophes:** a name, reason or note that starts with `=`, `+`, `-` or `@` (for example `-1.75 both eyes`) is saved with a leading apostrophe (`'-1.75 both eyes`). That stops Sheets treating it as a formula or number. The apostrophe is removed automatically when the dashboard reads the booking, so it shows exactly what was typed.
- **Sessions tab:** login sessions are stored there, with CreatedAt and ExpiresAt as millisecond timestamps.

Every request reads the whole Bookings tab. At this clinic's volume that is fine for years. If it ever gets slow, move old rows to an archive tab once a year.

---

## API reference (for the website)

- **Read-only public actions** can be called with GET: `<exec-url>?action=getAvailability&locationId=yashoda`.
- **All other actions** use POST to `<exec-url>`. Send header `Content-Type: text/plain;charset=utf-8` and a JSON string body such as `{"action":"book", ...}`. Using `text/plain` avoids a CORS preflight request, which Apps Script cannot answer.
- **Responses** are always JSON with HTTP 200:
  - Success: `{ "ok": true, ... }`
  - Failure: `{ "ok": false, "error": "patient-friendly message", "code": "CODE", "field": "phone" }`. `field` is present only when one input is at fault. It is one of `name`, `phone`, `age`, `reason`, `notes`, `date`, `slotTime` or `locationId`.
- **Formats:** dates are `yyyy-MM-dd`, times `HH:mm` (24-hour), timestamps ISO with `+05:30`.

Error codes: `VALIDATION`, `DUPLICATE_PATIENT`, `PHONE_DAILY_LIMIT`, `SLOT_FULL`, `WAITLIST_FULL`, `BLOCKED`, `CLOSED`, `CLOSED_DAY` (weekly closed day), `OUT_OF_WINDOW` (online booking outside the window), `OUTSIDE_WINDOW` (reception booking or reschedule outside the window), `SLOT_ENDED` (reception: today's slot is already over), `PAST_DATE`, `RATE_LIMIT`, `REJECTED`, `NOT_FOUND`, `AUTH` (log in again), `BAD_PASSWORD`, `NOT_CONFIGURED`, `BUSY`, `BAD_REQUEST`, `SERVER`.

### Public

| Action | Params | Returns |
|---|---|---|
| `ping` | none | `{service, time}` |
| `getLocations` | none | `{locations:[{id, name, startTime, endTime, startLabel, endLabel, slotMinutes, slotsPerDay, closedDays:["Sunday"]}], daysAhead, bookingCutoffMinutes, waitlistCap, clinicWhatsApp}` |
| `getCampaigns` | none | `{campaigns:[{id, type, startDate, endDate, offerStart, offerStartLabel, offerEndLabel, offerActive, titleHi, titleEn, bodyHi, bodyEn, imageUrl, ctaLabelHi, ctaLabelEn, offerTag}]}`: active campaigns for today |
| `getAvailability` | `locationId` | `{locationId, locationName, slotMinutes, waitlistCap, bookingCutoffMinutes, generatedAt, days:[{date, label, isToday, slots:[{time, label, status, waitlistCount, waitlistOpen}]}]}`. `status` is `available`, `full`, `blocked` or `past` |
| `book` | `name, phone, locationId, date, slotTime`; optional `reason, joinWaitlist, website` (honeypot, leave empty). No age: any `age` sent is ignored and the Age cell stays blank | `{bookingId, status, waitlistPos, locationId, locationName, date, dateLabel, slotTime, slotLabel, source, offer}`. `offer` is the campaign's OfferTag when the booking was made during an offer, else `null` |
| `login` | `password` | `{token, expiresAt}` |
| `logout` | `token` | `{}` |

### Reception (every call needs `token`)

`booking` below means `{bookingId, createdAt, name, phone, age, reason, locationId, date, dateLabel, slotTime, slotLabel, status, waitlistPos, source, notes, updatedAt, updatedBy, offer}`.

| Action | Params | Returns |
|---|---|---|
| `listBookings` | optional `date` (default today), `locationId`, `status` | `{date, dateLabel, bookings:[booking], summary:[{locationId, locationName, totalSlots, bookedSlots, blockedSlots, freeSlots, counts:{Confirmed, Waitlisted, Cancelled, Arrived, Completed, NoShow}, slots:[{time, label, ended}], closed, closedDay}], blocked:[{locationId, date, slotTime, wholeDay, reason}]}` |
| `updateBooking` | `bookingId, fields:{name?, phone?, age?, reason?, notes?}` | `{booking}` |
| `setStatus` | `bookingId, status` (`Arrived`, `Completed`, `NoShow`, `Cancelled`, or `Confirmed` to undo the first three) | `{booking, promoted}` |
| `reschedule` | `bookingId, date, slotTime`; optional `locationId`. `date` must be in the booking window (next 3 open days); today's slots only until they end (`SLOT_ENDED`) | `{booking, promoted}` |
| `addWalkIn` | same as `book`, plus optional `age` (whole number 0–120 when given); `date` defaults to today and must be in the booking window (next 3 open days); today's slots only until they end (`SLOT_ENDED`); optional `notes`, `source` (`WalkIn` default, or `Reception` for phone bookings) | same as `book` |
| `blockSlot` | `locationId, date` (today up to 30 days ahead); optional `slotTime` (blank blocks the whole day), `reason` | `{blocked, affectedBookings:[booking]}` |
| `unblockSlot` | `locationId, date`; optional `slotTime` | `{removed, promoted:[booking]}`. A freed slot with no confirmed patient promotes waitlist #1 (every slot of the day for a whole-day unblock) |

`promoted` is the waitlisted `booking` that moved up into a freed slot, or `null`. Show it in the dashboard so reception can tell that patient.

### Rules the backend enforces
- One patient per slot. When a slot is taken, up to `WaitlistCapPerSlot` more can join its waitlist if they ask to (`joinWaitlist: true`).
- **Family-friendly duplicate rules.** "Active" means Confirmed or Waitlisted, and both rules count the two clinics together for one date:
  - **Same patient:** the same mobile number with the same patient name can hold only one active booking per date (`DUPLICATE_PATIENT`). Names are compared ignoring capital letters and extra spaces.
  - **Family limit:** one mobile number can hold at most 3 active bookings per date, for example family members (`PHONE_DAILY_LIMIT`).
  - **Where the rules apply:** both rules also apply when reception changes a booking's name or phone, or moves it to another date.
  - **Reception exception:** reception walk-ins may go over the 3-per-phone limit, but can never double-book the same patient.
- **Weekly closed days.** On a branch's ClosedDays (Sunday by default), `book`, `addWalkIn` and `reschedule` are rejected with `CLOSED_DAY`. `listBookings` marks the day `closed: true` and still lists any existing bookings.
- **Booking window.** Online bookings are only for the next `DaysAhead` **open** days (default 7; closed days are skipped, so with 3 on a Saturday the window is Saturday, Monday and Tuesday), and close 30 minutes before the slot. The website's date row always shows today and the next six calendar days; days outside the window or closed are greyed out. Reception walk-ins and reschedules use the same window (anything later returns `OUTSIDE_WINDOW`), and on today may use any slot whose end time (start + SlotMinutes) is still in the future, including the one running now. Slots that have ended return `SLOT_ENDED`; `listBookings` marks them `ended: true`. Past days are rejected (`PAST_DATE`). Blocking works from today up to 30 days ahead. `listBookings` works for any date, so history stays viewable.
- **Age.** Not part of booking. Online bookings (`book`) ignore any age, so the Age cell stays blank and the dashboard shows no age; the website can never get an age error. Reception may note an age on a walk-in (`addWalkIn`) or an edit (`updateBooking`): optional, and when given it must be a whole number from 0 to 120 (`VALIDATION`, field `age`). The Age column stays in the sheet (same position), so older bookings keep their ages and no other column moves.
- **Abuse protection.** No more than 8 online booking attempts per mobile number per hour, counting successful and failed ones, so a family booking 3 people has room for mistakes. Bots that fill the hidden `website` field are rejected.
- **Blocking.** Blocking a slot or day does not cancel existing bookings (`blockSlot` returns them as `affectedBookings`). When a confirmed patient is moved out of or cancelled from a blocked slot, nobody is promoted into it from the waitlist; the waitlist is only renumbered.
- **No double booking.** Every booking is checked and saved under a script lock, so two people can never get the same slot or the same Booking ID.
- **Booking IDs** look like `AEC-261201-PF9G`: the date the booking was *made* (Asia/Kolkata), then four characters that avoid 0/O/1/I. A rescheduled booking keeps its original ID.
- **Text is saved as typed.** Notes like `-1.75 both eyes` or `+2.5 reading` are saved and returned exactly as typed.
