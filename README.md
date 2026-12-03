# Anmol Eye Clinic — Premium Web Experience

> **Award-Winning, Editorial-Style Healthcare Website Concept for Anmol Eye Clinic, Yashoda Nagar, Kanpur**  
> Designed and architected for **Dr. Deepa Tewari (MBBS, DNB)**, Consultant Ophthalmologist & Eye Surgeon.

---

## 1. Project Overview & Clinical Trust

This production-grade frontend website was built by a professional software development agency to present a bespoke, highly credible digital presence for **Anmol Eye Clinic**. 

Unlike generic medical website templates or standard component grids, this platform balances **editorial sophistication**, **fluid motion**, **disciplined glassmorphism**, and **high-contrast legibility** tailored specifically for patients and families in Kanpur, Uttar Pradesh.

---

## 2. Accurate Business Information (Fact-Checked)

| Fact Parameter | Verified Clinic Detail |
| :--- | :--- |
| **Clinic Name** | **Anmol Eye Clinic** |
| **Consultant Doctor** | **Dr. Deepa Tewari** |
| **Medical Credentials** | **MBBS, DNB** |
| **Specialties** | Ophthalmology, Cataract Care & Phacoemulsification |
| **Clinic Address** | R-26, Near Shukla Bakery, Shankaracharya Nagar, Yashoda Nagar, Kanpur, Uttar Pradesh 208011, India |
| **Primary Contact** | `+91 94540 77294` (Direct Call & WhatsApp) |
| **Secondary Contact** | `+91 9054763969` (Direct Call) |
| **Listed Timings** | Monday – Saturday (Sunday closed). Yashoda Nagar 11:00 AM – 2:00 PM; Hemlata Clinic, Kidwai Nagar 6:00 PM – 8:00 PM *(Subject to clinic confirmation prior to consultation)* |
| **Landmark References** | Near Shukla Bakery and Central Bank of India, Yashoda Nagar |

*Note: All unverified public directory entries are clearly marked with a verification note for review before live deployment.*

---

## 3. Brand Identity & Design System

The visual design system combines authority, warmth, and medical precision:

- **Midnight Navy (`#142B46`):** Communicates authority, used for strong headings, navigation, doctor introduction, and footer anchors.
- **Rich Dark Teal (`#126B68` / `#0D5553`):** Action & clinical identity, primary buttons, accents, and conversion panel.
- **Warm Ivory (`#FAF8F3`):** Editorial background tone that prevents the cold, clinical feel of stark white.
- **Restrained Champagne Gold (`#C49A52`):** Subtle metallic highlights, lens calibration markers, and fine dividers.
- **Pale Blue-Grey Surface (`#E9EFF2`):** Patient information and FAQ backdrops to establish visual rhythm.
- **Disciplined Glassmorphism (`.glass-panel`, `.glass-dark`):** Translucent frosted-glass panels with `backdrop-filter: blur(16px)` and 1px crisp borders, backed by solid color fallbacks.
- **Typography:** **Manrope** for editorial headings and **Inter** for comfortable body readability across all age groups.

---

## 4. Key Sections & Functional Features

1. **Top Concept Preview Banner:** Non-intrusive notification indicating the website is an agency concept prepared for doctor review.
2. **Precision Navigation Bar:** Custom vector eye mark (precision optical lens design), smooth anchor navigation, phone quick-call, and responsive mobile drawer.
3. **Asymmetrical Editorial Hero:** 2-column layout, verified Yashoda Nagar context, authentic clinical biomicroscopy imagery, and floating consultation badge.
4. **Clinic Trust Strip:** Understated horizontal bar with thin dividers highlighting verified clinical offerings.
5. **Doctor Profile (Dr. Deepa Tewari):** Deep navy editorial section introducing Dr. Tewari's qualifications (MBBS, DNB), cataract focus, and patient-first philosophy.
6. **Comprehensive 10-Service Directory:**
   - *Featured Hero Card:* Cataract Consultation and Phacoemulsification counseling with clinical imagery and key evaluation points.
   - *Structured Diagnostic Grid:* Comprehensive Eye Exams, Refractive Error Assessment, Dry Eye Evaluation, Eye Infection Consultation.
   - *Editorial Specialty List:* Retina Examination, Contact Lens Assessment, Squint Evaluation, Geriatric Eye Care.
7. **Patient Guide & Red Emergency Notice:** What to bring, when to seek a check-up, questions to ask, and a prominent emergency notice warning against waiting during sudden vision loss or severe acute pain.
8. **Interactive Vision Symptom Checklist:** Interactive pre-visit tool enabling patients or family members to check off symptoms (night glare, cloudy vision, screen strain) and copy or pre-fill their appointment request.
9. **Direct Appointment Request Form:** Validates Indian phone numbers (10 digits starting with 6, 7, 8, or 9), prevents past dates, shows live slots for each branch (Monday to Saturday), and produces an honest confirmation state with a 1-click prefilled WhatsApp booking link.
10. **Interactive Location & Maps:** Address, turn-by-turn guidance, phone numbers, WhatsApp link, and embedded Google Map.
11. **Accessible FAQ Accordion:** Keyboard accessible (`Enter`/`Space`), ARIA attributes, answering all 6 core clinic questions.
12. **Navy Dark Footer:** Dynamic copyright (`2026`), clinic review note, and navigation links.
13. **Floating Quick-Contact Action Pill:** Mobile-friendly quick dial and WhatsApp floating action button that appears after scrolling.

---

## 5. Technology Stack

- **Framework:** React 18 + TypeScript
- **Bundler:** Vite 5
- **Styling:** Tailwind CSS 3.4
- **Icons:** Lucide React
- **Typography:** Google Fonts (Inter + Manrope; Noto Sans Devanagari 400/600/700 for Hindi)
- **Languages:** i18next + react-i18next (Hindi default, Hinglish, English)
- **Accessibility:** WCAG AA compliant contrast, ARIA landmarks, `prefers-reduced-motion` support.

---

## 6. How to Run & Build

### Development Server
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) or [http://localhost:3001](http://localhost:3001) in your browser.

### Production Build
```bash
npm run build
```
Creates an optimized production bundle in `/dist` (tested: gzip ~71 KB JavaScript, ~7 KB CSS).

---

## 7. Languages (Hindi, Hinglish, English)

The public site is in **Hindi by default**, with **Hinglish** (Hindi in Latin script) and **English**. The reception dashboard stays English.

- **Text:** `src/locales/hi.json`, `hinglish.json`, `en.json`, grouped by section (`nav`, `hero`, `doctor`, `services`, `guide`, `checklist`, `booking`, `errors`, `confirmation`, `location`, `faq`, `footer`, `offer`, `popup`, `schedule`...). All three files must have the same keys: `npm run build` runs `scripts/check-locales.mjs` first and **fails if a key is missing** in any file, a text is empty, or the `{{placeholders}}` / `<tags>` differ (`npm run check:locales` runs just the check).
- **Names and addresses** of the doctor and both clinics in Hindi: `DOCTOR_L10N` and `BRANCHES_HI` in `src/data/clinicData.ts`. Hinglish uses the English (Latin-script) names.
- **Choice:** switcher in the header, at the top of the mobile menu, and in the offer banner until the visitor chooses. Saved in `localStorage` (`aec-lang`); `<html lang>` is `hi`, `hi-Latn` or `en`.
- **Backend errors** are shown by error code (`errors.codes.*`, and `errors.fields.*` for form fields), never by the backend's English message (`src/lib/apiErrors.ts`).
- **Campaigns** (banner and pop-up) use the Sheet's `…Hi` columns for Hindi and `…En` for English. Hinglish uses the optional `TitleHinglish` / `BodyHinglish` / `CtaLabelHinglish` columns, or English when they are blank.
- **WhatsApp** messages to the clinic are in the patient's language. The reason for visit sent to the booking Sheet stays English so reception can read it.
- Only Hindi is in the main bundle; Hinglish and English load when chosen.

### Medical Hindi text to review before launch

Keys are listed in `src/locales/medical-keys.json`; after changing medical text run `npm run medical-review` to refresh this list. Campaign text (banner and pop-up) is in the Sheet's Campaigns tab and should be reviewed there.

<!-- MEDICAL-REVIEW:START (generated by scripts/medical-review.mjs; edit src/locales, then run npm run medical-review) -->
155 Hindi strings with medical content. Tick each one once a doctor has checked it; correct the text in `src/locales/hi.json` (and the same key in `hinglish.json` / `en.json`).

#### `brand` (1)

| ✓ | Key | Hindi | English |
|---|---|---|---|
| ☐ | `title` | नेत्र सर्जन | Eye Surgeon |

#### `hero` (2)

| ✓ | Key | Hindi | English |
|---|---|---|---|
| ☐ | `headline` | नेत्र सर्जन · फेको (मोतियाबिंद) व रिफ्रैक्टिव विशेषज्ञ | Eye Surgeon · Phaco (Cataract) & Refractive Specialist |
| ☐ | `chips.phaco` | वर्ल्ड-क्लास फेको मशीन | World-class phaco machine |

#### `trust` (5)

| ✓ | Key | Hindi | English |
|---|---|---|---|
| ☐ | `consult.title` | नेत्र विशेषज्ञ से सलाह | Ophthalmology Consultation |
| ☐ | `cataract.title` | मोतियाबिंद व फेको इलाज | Cataract & Phaco Care |
| ☐ | `cataract.subtitle` | मोतियाबिंद की जांच व सलाह | Clinical grading & counselling |
| ☐ | `vision.title` | आँखों की पूरी जांच | Comprehensive Vision Check |
| ☐ | `vision.subtitle` | चश्मे का नंबर व आँख के प्रेशर की जांच | Refraction & eye pressure check |

#### `doctor` (11)

| ✓ | Key | Hindi | English |
|---|---|---|---|
| ☐ | `description` | नेत्र सर्जन ({{credentials}}), फेको (मोतियाबिंद) ऑपरेशन और रिफ्रैक्टिव इलाज (चश्मे का नंबर) में विशेषज्ञ। वे कानपुर के दोनों क्लिनिक में मरीज़ देखती हैं। | Eye Surgeon ({{credentials}}), specialising in phaco (cataract) surgery and refractive care. She sees patients at both clinics in Kanpur. |
| ☐ | `specialities.phaco.title` | फेको (मोतियाबिंद) ऑपरेशन | Phaco (cataract) surgery |
| ☐ | `specialities.phaco.detail` | वर्ल्ड-क्लास फेको मशीन से मोतियाबिंद का ऑपरेशन। | Cataract surgery with a world-class phaco machine. |
| ☐ | `specialities.refractive.title` | रिफ्रैक्टिव इलाज (चश्मे का नंबर) | Refractive care |
| ☐ | `specialities.refractive.detail` | चश्मे व कॉन्टैक्ट लेंस के लिए कम्प्यूटराइज़्ड जांच। | Computerised eye testing for glasses and contact lenses. |
| ☐ | `services.phaco` | फेको मशीन द्वारा मोतियाबिंद ऑपरेशन | Phaco cataract surgery |
| ☐ | `services.testing` | चश्मे व कॉन्टैक्ट लेंस के लिए कम्प्यूटराइज़्ड जांच | Computerised eye testing for glasses and contact lenses |
| ☐ | `services.glaucoma` | सबलबाई (ग्लूकोमा) का इलाज व ऑपरेशन | Glaucoma treatment and surgery |
| ☐ | `services.retina` | आँखों के पर्दे (रेटिना) की जांच | Retina examination |
| ☐ | `services.squint` | तिरछापन का इलाज | Squint treatment |
| ☐ | `services.nasoor` | नासूर, नाखूना व परवाल का इलाज व ऑपरेशन | Treatment and surgery for nasoor (tear-duct infection), nakhuna (pterygium) and parwal (in-turned eyelashes) |

#### `location` (1)

| ✓ | Key | Hindi | English |
|---|---|---|---|
| ☐ | `verificationNotice` | ऑपरेशन या इमरजेंसी के कारण समय कभी-कभी बदल सकता है। कृपया आने से पहले कॉल करें। | Timings can occasionally change for surgeries or emergencies. Please call before visiting. |

#### `faq` (6)

| ✓ | Key | Hindi | English |
|---|---|---|---|
| ☐ | `items.faq-bring.answer` | अभी जो चश्मा या कॉन्टैक्ट लेंस इस्तेमाल करते हैं, आँखों के पुराने पर्चे, ज़रूरी मेडिकल रिकॉर्ड (खासकर अगर आपको डायबिटीज़ या ब्लड प्रेशर है, या आप लंबे समय से कोई दवा ले रहे हैं), और जो आई ड्रॉप्स अभी डाल रहे हैं उनकी सूची साथ लाएं। | Please bring any glasses or contact lenses you currently use, previous eye prescriptions, relevant medical records (especially if you have diabetes, high blood pressure, or take long-term medicines), and a list of any eye drops you are currently using. |
| ☐ | `items.faq-when-to-examine.question` | आँखों की जांच कब करानी चाहिए? | When should I get my eyes examined? |
| ☐ | `items.faq-when-to-examine.answer` | बड़ों को आम तौर पर हर 1 से 2 साल में आँखों की जांच करानी चाहिए। अगर धुंधला दिखे, सिरदर्द हो, आँखों पर ज़ोर पड़े या रात में गाड़ी चलाने में दिक्कत हो, तो पहले ही जांच कराएं। 40 साल से ऊपर के लोग, डायबिटीज़ के मरीज़, या जिनके परिवार में काला मोतिया (ग्लूकोमा) या मोतियाबिंद रहा हो, उन्हें हर साल जांच करानी चाहिए। | Adults should generally have an eye exam every 1 to 2 years, or sooner if they have blurred vision, headaches, eye strain, or difficulty driving at night. People over 40, diabetics, or those with a family history of glaucoma or cataract should be checked every year. |
| ☐ | `items.faq-cataracts.question` | क्या मोतियाबिंद के लिए क्लिनिक में दिखा सकते हैं? | Can I consult the clinic about cataracts? |
| ☐ | `items.faq-cataracts.answer` | हाँ, मोतियाबिंद की जांच और फेको ऑपरेशन की सलाह {{doctor}} का मुख्य काम है। जांच में हम देखते हैं कि आँख का लेंस कितना साफ़ है, मोतियाबिंद से आपके रोज़ के कामों पर कितना असर पड़ रहा है, और ऑपरेशन के आधुनिक तरीके व आँख में लगने वाले लेंस (IOL) के बारे में बताते हैं। | Yes, cataract consultation and phaco (phacoemulsification) assessment are key areas of focus for {{doctor}}. During your consultation, we examine lens clarity, discuss how much the cataract is affecting your daily activities, and explain modern surgical options and intraocular lenses (IOL). |
| ☐ | `items.faq-timings.answer` | {{area}} में {{name}} {{days}}, {{hours}} खुला रहता है। ऑपरेशन या इमरजेंसी के कारण समय कभी-कभी बदल सकता है, इसलिए आने से पहले {{phone}} पर कॉल करके पक्का कर लें कि उस दिन डॉक्टर उपलब्ध हैं। | {{name}} in {{area}} is open {{days}}, {{hours}}. Because timings can occasionally change due to surgeries or emergencies, we recommend calling {{phone}} before visiting to confirm the doctor is available that day. |

#### `footer` (1)

| ✓ | Key | Hindi | English |
|---|---|---|---|
| ☐ | `about` | <b>{{doctor}} ({{credentials}})</b> द्वारा {{clinic}}, {{area}}, {{city}} में फेको (मोतियाबिंद) ऑपरेशन, रिफ्रैक्टिव इलाज और आँखों की पूरी जांच। | Phaco (cataract) surgery, refractive care and complete eye check-ups by <b>{{doctor}} ({{credentials}})</b> at {{clinic}}, {{area}}, {{city}}. |

#### `services` (82)

| ✓ | Key | Hindi | English |
|---|---|---|---|
| ☐ | `description` | नज़र की नियमित जांच से लेकर मोतियाबिंद की ग्रेडिंग और फेको ऑपरेशन की सलाह तक — {{clinic}}, {{area}}, कानपुर में मरीज़ों का पूरा ध्यान रखते हुए आँखों की देखभाल। | From routine vision check-ups to specialized cataract grading and phacoemulsification counseling, {{clinic}} offers patient-focused eye care in {{area}}, Kanpur. |
| ☐ | `feature.badge` | ख़ास विशेषज्ञता · {{doctor}} | Specialty Focus · {{doctor}} |
| ☐ | `feature.title` | मोतियाबिंद (कैटरेक्ट) की जांच और फेको ऑपरेशन की सलाह | Cataract Consultation & Phacoemulsification Guidance |
| ☐ | `feature.body` | समय के साथ आँख का कुदरती लेंस धुंधला होने लगता है, इसी को मोतियाबिंद कहते हैं। इससे रोशनी में चौंध लगती है, रंग फीके दिखते हैं और नज़र धुंधली हो जाती है। हम स्लिट-लैंप से पूरी जांच करते हैं, मोतियाबिंद कितना घना है इसकी ग्रेडिंग करते हैं, और आधुनिक छोटे चीरे वाले फेको (फेकोइमल्सीफिकेशन) ऑपरेशन व आँख में लगने वाले लेंस (IOL) के विकल्पों पर साफ़ सलाह देते हैं। | Cataracts develop naturally as the eye's natural lens becomes cloudy over time, causing glare, dim colors, and blurred vision. We provide comprehensive slit-lamp evaluation, cataract density grading, and clear counseling regarding modern micro-incision phacoemulsification surgery and intraocular lens (IOL) choices. |
| ☐ | `feature.grading.title` | लेंस की ग्रेडिंग | Clinical Lens Grading |
| ☐ | `feature.grading.desc` | बायोमाइक्रोस्कोप से सटीक जांच, कि लेंस कितना धुंधला है और नज़र पर कितना असर पड़ रहा है। | Precise biomicroscopy to determine lens opacity level and visual interference. |
| ☐ | `feature.counseling.title` | ऑपरेशन की सलाह | Surgical Counseling |
| ☐ | `feature.counseling.desc` | फेको ऑपरेशन और मोनोफोकल व टोरिक लेंस के विकल्पों की पूरी जानकारी। | Detailed explanation of phacoemulsification, monofocal and toric lens options. |
| ☐ | `feature.ctaNote` | * जांच और ऑपरेशन से पहले की सलाह | * Clinical assessment & pre-operative guidance |
| ☐ | `feature.imageLabel` | आँखों की सटीक जांच | Optical Diagnostics |
| ☐ | `feature.imageDesc` | आँख की जांच के लिए सटीक बायोमाइक्रोस्कोप | Precision biomicroscope for eye assessment |
| ☐ | `specialty.subtitle` | रेटिना, सूखी आँख, तिरछापन और बुज़ुर्गों की देखभाल | Retina, Dry Eye, Squint & Senior Care |
| ☐ | `note` | * किसी भी ऑपरेशन या इलाज पर बात क्लिनिक में पूरी जांच के बाद ही की जाती है। हम जांच में जो ज़रूरी लगे, वही सलाह देते हैं और मरीज़ को हर बात साफ़-साफ़ समझाते हैं। | * All surgical procedures or interventions are discussed following a complete in-person clinical examination. We prioritize clinical indications and transparent patient education. |
| ☐ | `images.hero.caption` | हर उम्र के लिए आराम से और पूरी नज़र की जांच | Gentle, thorough vision testing for every age |
| ☐ | `images.doctor.caption` | स्लिट-लैंप से आँख की विस्तार से जांच | Detailed slit-lamp examination of the eye |
| ☐ | `images.cataractFeature.caption` | मोतियाबिंद और फेको ऑपरेशन के लिए सटीक जांच | High-precision optical assessment for cataract & phacoemulsification |
| ☐ | `images.refraction.alt` | चश्मे के नंबर की जांच के दौरान ट्रायल फ्रेम पहने मरीज़ | Patient wearing an optical trial frame during refraction testing |
| ☐ | `images.refraction.caption` | चश्मे के नंबर और नज़र की जांच | Refraction & vision assessment |
| ☐ | `images.retina.caption` | रेटिना और आँख के पिछले हिस्से की जांच | Retinal & posterior segment evaluation |
| ☐ | `images.geriatric.caption` | बुज़ुर्गों के लिए धीरज से आँखों की देखभाल | Patient-paced geriatric vision care |
| ☐ | `items.cataract-consultation.title` | मोतियाबिंद (कैटरेक्ट) की जांच और देखभाल | Cataract Consultation and Care |
| ☐ | `items.cataract-consultation.shortDesc` | लेंस के धुंधलेपन की विस्तार से जांच, नज़र पर इसके असर का आकलन, और आपके हिसाब से ऑपरेशन की सलाह। | Detailed clinical evaluation of lens opacity, vision impact grading, and personalized surgical guidance. |
| ☐ | `items.cataract-consultation.detailedDesc` | धुंधला दिखना, रात में रोशनी से चौंध, या रंग फीके दिखना — ऐसी शिकायत वाले मरीज़ों की पूरी जांच। हम लेंस कितना घना है और आँख का प्रेशर जांचते हैं, और धुंधले लेंस की जगह साफ़ लेंस लगाने के सही समय और विकल्पों पर बात करते हैं। | A complete diagnostic evaluation for patients experiencing cloudy vision, glare at night, or fading color contrast. We assess lens density, evaluate intraocular pressure, and discuss appropriate timing and options for clear lens restoration. |
| ☐ | `items.cataract-consultation.tag` | मुख्य विशेषज्ञता | Core Specialty |
| ☐ | `items.cataract-consultation.keyBenefits.0` | स्लिट-लैंप माइक्रोस्कोप से लेंस की ग्रेडिंग | Slit-lamp biomicroscopic lens grading |
| ☐ | `items.cataract-consultation.keyBenefits.1` | रोज़ के कामों में नज़र की दिक्कत का आकलन | Assessment of daily visual interference |
| ☐ | `items.cataract-consultation.keyBenefits.2` | ऑपरेशन कब ज़रूरी है और कब नहीं, इस पर साफ़ सलाह | Clear guidance on non-surgical vs. surgical timing |
| ☐ | `items.phacoemulsification-consultation.title` | फेको / मोतियाबिंद ऑपरेशन के लिए सलाह | Phacoemulsification / Cataract Surgery Consultation |
| ☐ | `items.phacoemulsification-consultation.shortDesc` | आधुनिक, बहुत छोटे चीरे वाले मोतियाबिंद ऑपरेशन से पहले विस्तार से जांच और सलाह। | In-depth pre-operative consultation and counseling for modern micro-incision cataract surgery. |
| ☐ | `items.phacoemulsification-consultation.detailedDesc` | फेकोइमल्सीफिकेशन (फेको) मोतियाबिंद निकालने का आधुनिक मानक तरीका है, जिसमें बहुत छोटे चीरे से हल्की अल्ट्रासाउंड ऊर्जा का इस्तेमाल होता है। इस सलाह में आपके कॉर्निया (आँख की पारदर्शी ऊपरी परत) की सेहत, आँख की लंबाई (एक्सियल लेंथ) और आपकी ज़रूरतों के हिसाब से आँख के अंदर लगने वाले लेंस (IOL) के विकल्प देखे जाते हैं। | Phacoemulsification is the modern standard for cataract removal using gentle ultrasound energy through a microscopic incision. This consultation evaluates your corneal health, axial length, and intraocular lens (IOL) options suited to your lifestyle needs. |
| ☐ | `items.phacoemulsification-consultation.tag` | ऑपरेशन की सलाह | Surgical Guidance |
| ☐ | `items.phacoemulsification-consultation.keyBenefits.0` | बिना टांके वाले, छोटे चीरे के ऑपरेशन के लिए जांच | Evaluation for micro-incision sutureless technique |
| ☐ | `items.phacoemulsification-consultation.keyBenefits.1` | मोनोफोकल, टोरिक और मल्टीफोकल लेंस (IOL) के विकल्पों पर बात | Discussion of Monofocal, Toric & Multifocal IOL options |
| ☐ | `items.phacoemulsification-consultation.keyBenefits.2` | ऑपरेशन के बाद की देखभाल और ठीक होने के बारे में जानकारी | Post-operative care and recovery expectations |
| ☐ | `items.comprehensive-eye-exams.title` | आँखों की पूरी जांच | Comprehensive Eye Examinations |
| ☐ | `items.comprehensive-eye-exams.shortDesc` | नज़र की तेज़ी, चश्मे का नंबर, आँख का अगला हिस्सा और आँख के अंदर की सेहत — सबकी क्रम से जांच। | Systematic screening of visual acuity, refractive state, anterior segment, and intraocular health. |
| ☐ | `items.comprehensive-eye-exams.detailedDesc` | बिना लक्षण के बढ़ने वाली आँखों की बीमारियों को जल्दी पकड़ने के लिए नियमित जांच ज़रूरी है। पूरी जांच में नज़र की जांच, पुतली की प्रतिक्रिया, आँख के अगले हिस्से की जांच और आँख का प्रेशर नापना शामिल है, ताकि लंबे समय तक आपकी नज़र सुरक्षित रहे। | Routine eye examinations are essential for detecting silent eye conditions early. A thorough check-up includes visual acuity testing, pupil response, anterior segment inspection, and pressure measurement to protect your long-term sight. |
| ☐ | `items.comprehensive-eye-exams.keyBenefits.0` | चार्ट से नज़र की विस्तार से जांच | Detailed visual acuity charting |
| ☐ | `items.comprehensive-eye-exams.keyBenefits.1` | स्लिट-लैंप से आँख के अगले हिस्से की जांच | Anterior segment slit-lamp assessment |
| ☐ | `items.comprehensive-eye-exams.keyBenefits.2` | आँख के प्रेशर की शुरुआती (बेसलाइन) माप | Baseline intraocular pressure measurement |
| ☐ | `items.refractive-error-assessment.title` | चश्मे के नंबर की जांच (रिफ्रैक्शन) | Refractive Error Assessment |
| ☐ | `items.refractive-error-assessment.shortDesc` | चश्मे और आरामदायक नज़र के लिए दूर का कम दिखना (मायोपिया), पास का कम दिखना (हाइपरोपिया), सिलिंडर नंबर (एस्टिग्मैटिज़्म) और उम्र के साथ पास का कम दिखना (प्रेस्बायोपिया) — इनकी सटीक जांच। | Precise evaluation for myopia, hyperopia, astigmatism, and presbyopia for eyeglasses and visual comfort. |
| ☐ | `items.refractive-error-assessment.detailedDesc` | आपके चश्मे का सही नंबर तय करने के लिए मशीन से और आपसे पूछकर, दोनों तरह से ध्यान से जांच। कंप्यूटर पर काम करने वालों, किताबें पढ़ने वालों और विद्यार्थियों के लिए पढ़ने का आराम भी देखते हैं, ताकि सिरदर्द, आँखों पर ज़ोर और दूर या पास का धुंधलापन कम हो। | Careful objective and subjective refraction to determine your exact optical prescription. We evaluate reading comfort for computer users, book readers, and students to alleviate headaches, eye strain, and blurred distance or near vision. |
| ☐ | `items.refractive-error-assessment.keyBenefits.0` | मशीन से और आपसे पूछकर नंबर की जांच | Objective and subjective refraction testing |
| ☐ | `items.refractive-error-assessment.keyBenefits.1` | कंप्यूटर और पढ़ाई की थकान के हिसाब से चश्मे का नंबर | Prescriptions tailored for computer & reading fatigue |
| ☐ | `items.refractive-error-assessment.keyBenefits.2` | बच्चों और बड़ों, दोनों के चश्मे के नंबर की जांच | Pediatric and adult refractive assessments |
| ☐ | `items.dry-eye-evaluation.title` | सूखी आँख (ड्राई आई) की जांच और देखभाल | Dry Eye Evaluation and Care |
| ☐ | `items.dry-eye-evaluation.shortDesc` | आँसुओं की परत कितनी टिकती है, पलकों की तेल ग्रंथियाँ (मीबोमियन ग्लैंड) कैसे काम कर रही हैं, और आँख की सतह का आराम — इनकी जांच। | Diagnostic assessment of tear film stability, meibomian gland function, and ocular surface comfort. |
| ☐ | `items.dry-eye-evaluation.detailedDesc` | कानपुर का मौसम, धूल, प्रदूषण और ज़्यादा स्क्रीन देखना आँखों में किरकिरापन, जलन और लाली को बढ़ा सकते हैं। हम जांचते हैं कि आँसुओं की परत कितनी देर में टूटती है, और आपके हिसाब से आँखों को नम रखने वाली ड्रॉप्स का तरीका, रहन-सहन में बदलाव और पलकों की सफ़ाई की सलाह देते हैं। | Kanpur's climate, dust, pollution, and increased screen time can worsen gritty, burning, and red eyes. We assess your tear film breakup time and recommend targeted lubrication routines, lifestyle changes, and eyelid hygiene. |
| ☐ | `items.dry-eye-evaluation.keyBenefits.0` | आँसुओं की परत टूटने और आँख की सतह की स्टेनिंग जांच | Tear film breakup and surface staining evaluation |
| ☐ | `items.dry-eye-evaluation.keyBenefits.1` | पता लगाना कि आँसू जल्दी सूख रहे हैं या कम बन रहे हैं | Identification of evaporative vs. aqueous deficiency |
| ☐ | `items.dry-eye-evaluation.keyBenefits.2` | स्क्रीन पर काम करने वालों के लिए राहत के आसान उपाय | Practical relief routines for digital screen workers |
| ☐ | `items.eye-infection-consultation.title` | आँख के इन्फेक्शन की जांच | Eye Infection Consultation |
| ☐ | `items.eye-infection-consultation.shortDesc` | आँख आना (कंजंक्टिवाइटिस), गुहेरी (स्टाई), पलकों की सूजन (ब्लेफेराइटिस) और बैक्टीरिया या वायरस से होने वाली जलन की जल्दी पहचान और इलाज। | Prompt diagnosis and management for conjunctivitis, styes, blepharitis, and bacterial or viral irritations. |
| ☐ | `items.eye-infection-consultation.detailedDesc` | आँख के इन्फेक्शन में दर्द, कीचड़, पलकों पर पपड़ी और सूजन हो सकती है। जांच करके हम पता लगाते हैं कि वजह वायरस है, एलर्जी है या बैक्टीरिया, और सही आई ड्रॉप्स देते हैं — स्टेरॉयड दवाओं के नुकसानदायक ज़्यादा इस्तेमाल से बचते हुए। | Eye infections can cause pain, discharge, crusting, and swelling. We provide clinical diagnosis to differentiate between viral, allergic, and bacterial origins, prescribing appropriate medicated drops while avoiding harmful steroid overuse. |
| ☐ | `items.eye-infection-consultation.keyBenefits.0` | आँख आने (कंजंक्टिवाइटिस) के प्रकार की सही पहचान | Accurate differentiation of conjunctivitis types |
| ☐ | `items.eye-infection-consultation.keyBenefits.1` | स्टेरॉयड के खतरों के बिना सुरक्षित दवा की सलाह | Safe prescription guidance without steroid risks |
| ☐ | `items.eye-infection-consultation.keyBenefits.2` | घर के बाकी लोगों को इन्फेक्शन से बचाने की सलाह | Preventive advice for family members at home |
| ☐ | `items.retina-examination.title` | रेटिना (आँख के पर्दे) की जांच | Retina Examination |
| ☐ | `items.retina-examination.shortDesc` | ऑफ्थाल्मोस्कोप से आँख के पिछले हिस्से (फंडस), आँख की नस (ऑप्टिक नर्व) के सिरे और रेटिना की खून की नलियों की जांच। | Ophthalmoscopic evaluation of the fundus, optic nerve head, and retinal vascular health. |
| ☐ | `items.retina-examination.detailedDesc` | डायरेक्ट और इनडायरेक्ट ऑफ्थाल्मोस्कोपी से आँख के पिछले हिस्से की जांच। शुगर (डायबिटीज़) और हाई ब्लड प्रेशर के मरीज़ों के लिए, और जिन्हें अचानक आँखों के आगे तैरते धब्बे (फ्लोटर्स) या रोशनी की चमक दिखने लगे, उनके लिए यह बहुत ज़रूरी है, ताकि रेटिना में बदलाव जल्दी पकड़े जा सकें। | Direct and indirect ophthalmoscopy to inspect the back of the eye. Vital for diabetic and hypertensive patients, as well as individuals experiencing sudden floaters or flashes, ensuring early detection of retinal changes. |
| ☐ | `items.retina-examination.keyBenefits.0` | शुगर और ब्लड प्रेशर से रेटिना पर असर (रेटिनोपैथी) की जांच | Screening for diabetic & hypertensive retinopathy |
| ☐ | `items.retina-examination.keyBenefits.1` | काला मोतिया (ग्लूकोमा) के शक में आँख की नस (ऑप्टिक डिस्क) की जांच | Optic disc evaluation for glaucoma suspicion |
| ☐ | `items.retina-examination.keyBenefits.2` | ज़रूरत होने पर पुतली फैलाकर आँख के पिछले हिस्से की जांच | Dilated fundus assessment when clinically indicated |
| ☐ | `items.contact-lens-assessment.title` | कॉन्टैक्ट लेंस की जांच | Contact Lens Assessment |
| ☐ | `items.contact-lens-assessment.shortDesc` | सुरक्षित कॉन्टैक्ट लेंस पहनने के लिए कॉर्निया की गोलाई और आँसुओं की मात्रा की जांच, और साफ़-सफ़ाई की जानकारी। | Evaluation of corneal curvature, tear adequacy, and hygiene education for safe contact lens wear. |
| ☐ | `items.contact-lens-assessment.detailedDesc` | सही फिटिंग वाला कॉन्टैक्ट लेंस कॉर्निया पर खरोंच और गंभीर इन्फेक्शन (माइक्रोबियल केराटाइटिस) से बचाता है। हम कॉर्निया का आकार जांचते हैं, आपके लिए सही सॉफ्ट या रोज़ बदलने वाले (डेली डिस्पोज़ेबल) लेंस पर बात करते हैं, और लेंस की सही साफ़-सफ़ाई सिखाते हैं। | Proper contact lens fitting prevents corneal abrasions and serious microbial keratitis. We verify corneal shape, discuss suitable soft or daily disposable options, and educate patients on proper lens hygiene. |
| ☐ | `items.contact-lens-assessment.keyBenefits.0` | कॉर्निया की गोलाई और लेंस की फिटिंग की जांच | Corneal curvature and fit verification |
| ☐ | `items.contact-lens-assessment.keyBenefits.1` | लेंस पहनने के लिए आँसुओं की परत ठीक है या नहीं, इसकी जांच | Assessment of tear film tolerance for lens wear |
| ☐ | `items.contact-lens-assessment.keyBenefits.2` | लेंस को साफ़ तरीके से लगाना, निकालना और धोना सिखाना | Sterile insertion, removal, and cleaning instruction |
| ☐ | `items.squint-evaluation.title` | आँखों के तिरछेपन (स्क्विंट) की जांच | Squint Evaluation |
| ☐ | `items.squint-evaluation.shortDesc` | दोनों आँखें एक सीध में हैं या नहीं, दोनों आँखों से मिलकर देखना, और आँख घुमाने वाली मांसपेशियों के तालमेल की जांच। | Clinical assessment of eye alignment, binocular vision, and eye muscle coordination. |
| ☐ | `items.squint-evaluation.detailedDesc` | तिरछापन (स्ट्रैबिस्मस) तब होता है जब दोनों आँखें एक ही दिशा में नहीं देखतीं। हम आँखों की हरकत जांचते हैं, सुस्त आँख (एम्ब्लियोपिया / लेज़ी आई) की जांच करते हैं, और परिवार को चश्मे, आँखों की एक्सरसाइज़ या ऑपरेशन की सलाह के बारे में बताते हैं। | Squint (strabismus) occurs when the eyes do not align in the same direction. We assess eye movements, check for amblyopia (lazy eye), and counsel families on corrective glasses, exercises, or surgical consultation. |
| ☐ | `items.squint-evaluation.keyBenefits.0` | आँखों की हरकत और कवर-अनकवर टेस्ट | Eye movement and cover-uncover testing |
| ☐ | `items.squint-evaluation.keyBenefits.1` | बच्चों में सुस्त आँख (एम्ब्लियोपिया) की जल्दी जांच | Early screening for childhood lazy eye (amblyopia) |
| ☐ | `items.squint-evaluation.keyBenefits.2` | दोनों आँखों के तालमेल और सीध के बारे में सलाह | Binocular coordination and alignment advice |
| ☐ | `items.geriatric-eye-care.title` | बुज़ुर्गों की आँखों की देखभाल | Geriatric Eye Care |
| ☐ | `items.geriatric-eye-care.shortDesc` | बुज़ुर्ग मरीज़ों के लिए अपनेपन और धीरज से, उनकी रफ़्तार के हिसाब से आँखों की देखभाल — उम्र के साथ नज़र में आने वाले बदलावों पर ध्यान। | Compassionate, patient-paced eye care for elderly patients addressing age-related visual changes. |
| ☐ | `items.geriatric-eye-care.detailedDesc` | बड़ी उम्र में अक्सर एक साथ कई दिक्कतें होती हैं, जैसे मोतियाबिंद, काला मोतिया (ग्लूकोमा) के शक वाले बदलाव, सूखी आँखें और हल्के-गहरे का फ़र्क कम दिखना (कॉन्ट्रास्ट सेंसिटिविटी)। हम मरीज़ की रफ़्तार से, पूरे ध्यान, अपनेपन और सम्मान के साथ जांच करते हैं। | Older adults often experience several conditions at once, such as cataracts, glaucoma suspect changes, dry eyes, and reduced contrast sensitivity. We offer patient-paced, attentive examinations with warmth and respect. |
| ☐ | `items.geriatric-eye-care.keyBenefits.0` | धीरज से, बिना जल्दबाज़ी की जांच | Patient, unhurried examination pace |
| ☐ | `items.geriatric-eye-care.keyBenefits.1` | उम्र से जुड़ी नज़र की कई दिक्कतों की एक साथ जांच | Screening for combined age-related visual factors |
| ☐ | `items.geriatric-eye-care.keyBenefits.2` | मरीज़ और देखभाल करने वाले परिवार के लिए साफ़ सलाह | Clear guidance for patient and family caregivers |

#### `guide` (24)

| ✓ | Key | Hindi | English |
|---|---|---|---|
| ☐ | `emergency.title` | तुरंत इमरजेंसी इलाज कब लें | When to Seek Urgent Emergency Care |
| ☐ | `emergency.body` | अगर <b>अचानक, बिना दर्द के नज़र चली जाए</b>, जी मिचलाने के साथ आँख में तेज़ दर्द हो, अचानक तेज़ रोशनी की चमक दिखे, या आँखों के आगे अचानक बहुत सारे नए तैरते धब्बे (फ्लोटर्स) दिखें, तो सीधे आँखों के इमरजेंसी अस्पताल जाएँ। ये लक्षण ऐसी गंभीर हालत की निशानी हैं जिसमें तय अपॉइंटमेंट का इंतज़ार करने के बजाय तुरंत इमरजेंसी इलाज चाहिए। | If you experience <b>sudden painless vision loss</b>, acute severe eye pain with nausea, sudden appearance of bright light flashes, or a dense shower of new floaters, please go directly to an emergency eye hospital. These symptoms indicate urgent conditions that require immediate emergency care rather than scheduled outpatient visits. |
| ☐ | `seek.intro` | नज़र में छोटे-छोटे बदलाव अक्सर धीरे-धीरे आते हैं। अगर आपको ये दिखें, तो जांच कराएँ: | Subtle vision changes often happen gradually. Schedule a check-up if you notice: |
| ☐ | `seek.items.0.title` | नज़र का धीरे-धीरे धुंधला होना | Gradual Blurring of Vision |
| ☐ | `seek.items.0.desc` | अभी वाला चश्मा लगाकर भी सड़क के बोर्ड, अख़बार या टीवी पर लिखा पढ़ने में दिक्कत। | Difficulty reading road signs, newsprint, or television text even with existing glasses. |
| ☐ | `seek.items.1.title` | रात में चौंध और रोशनी के चारों ओर घेरे | Glare and Halos at Night |
| ☐ | `seek.items.1.desc` | सामने से आती गाड़ियों की हेडलाइट की रोशनी फैलकर परेशान करे — यह मोतियाबिंद की एक आम शुरुआती निशानी है। | Uncomfortable scattering of light from oncoming vehicle headlights, a common early cataract indicator. |
| ☐ | `seek.items.2.title` | चश्मे का नंबर बार-बार बदलना | Frequent Prescription Changes |
| ☐ | `seek.items.2.desc` | थोड़े ही समय में बार-बार नया चश्मा बनवाना पड़े, और साफ़ नज़र ज़्यादा दिन न टिके। | Needing new glasses repeatedly within a short span without sustained clarity. |
| ☐ | `seek.items.3.title` | आँखों पर लगातार ज़ोर या सिरदर्द | Persistent Eye Strain or Headaches |
| ☐ | `seek.items.3.desc` | कंप्यूटर, मोबाइल या पास के काम के बाद थकान — यह बिना ठीक किए चश्मे के नंबर या सूखी आँखों की निशानी है। | Fatigue after computer work, screen time, or close-up tasks, indicating uncorrected refractive error or dry eyes. |
| ☐ | `seek.items.4.title` | लाली, जलन या किरकिरापन | Redness, Irritation, or Gritty Sensation |
| ☐ | `seek.items.4.desc` | आँख में चुभन, कुछ पड़ा होने जैसा लगना, या लंबे समय से सुबह कीचड़ आना — इनकी क्लिनिक में जांच ज़रूरी है। | Scratchiness, foreign body sensation, or chronic morning discharge requiring clinical inspection. |
| ☐ | `seek.footer` | 40 साल से ज़्यादा उम्र वालों को हर साल आँखों की जांच कराने की सलाह दी जाती है। | Regular annual check-ups are advised for patients over 40. |
| ☐ | `bring.intro` | आँखों और सेहत से जुड़े पुराने कागज़ साथ लाने से पूरी जांच करने में मदद मिलती है: | Carrying your previous eye and medical records helps us do a complete evaluation: |
| ☐ | `bring.items.1` | आँखों के पुराने पर्चे या अस्पताल की डिस्चार्ज समरी | Old eye prescriptions or hospital discharge summaries |
| ☐ | `bring.items.2` | आप जो दवाइयाँ लेते हैं उनकी लिस्ट (ब्लड प्रेशर, शुगर, थायराइड आदि) | List of medicines you take (for blood pressure, diabetes, thyroid, etc.) |
| ☐ | `bring.items.3` | अभी जो आई ड्रॉप्स या मलहम लगा रहे हैं | Current eye drops or ointments you are applying |
| ☐ | `bring.footer` | अगर जांच में पुतली फैलाने की ड्रॉप्स डाली जाएँ, तो बाद में आराम के लिए काला (धूप का) चश्मा साथ लाएँ। | If your pupils are dilated during the exam, bring dark sunglasses for comfort afterwards. |
| ☐ | `ask.items.0` | मेरी नज़र में बदलाव चश्मे का नंबर बदलने से है, या आँख के अंदर की किसी बीमारी से? | Is my change in vision caused by a changing glasses power or an internal eye condition? |
| ☐ | `ask.items.1` | क्या मुझमें मोतियाबिंद, काला मोतिया (ग्लूकोमा) या रेटिना में बदलाव की कोई शुरुआती निशानी है? | Do I have any early signs of cataract, glaucoma, or retinal changes? |
| ☐ | `ask.items.2` | रहन-सहन या स्क्रीन देखने के समय में ऐसे कौन-से बदलाव हैं जिनसे मेरी आँखों की थकान कम हो सकती है? | Are there specific lifestyle or screen-time adjustments that can relieve my eye fatigue? |
| ☐ | `ask.items.3` | अगर मोतियाबिंद शुरुआती है, तो किस स्टेज पर ऑपरेशन के बारे में सोचना चाहिए? | If I have early cataracts, at what stage should I consider surgery? |
| ☐ | `ask.items.4` | मेरी उम्र और बीमारियों के इतिहास के हिसाब से मुझे कितने समय बाद दोबारा जांच के लिए आना चाहिए? | How often should I return for follow-up eye examinations based on my age and medical history? |

#### `checklist` (13)

| ✓ | Key | Hindi | English |
|---|---|---|---|
| ☐ | `symptoms.cloudy.label` | धुंधला या धुआँ-सा दिखना | Cloudy or Hazy Vision |
| ☐ | `symptoms.cloudy.description` | चीज़ें ऐसी दिखें जैसे धुंधले कांच या धुएँ वाली खिड़की से देख रहे हों | Objects look like you are looking through frosted glass or a smoky window |
| ☐ | `symptoms.glare.label` | रोशनी से चौंध / रोशनी के चारों ओर घेरे | Glare / Halos around Lights |
| ☐ | `symptoms.glare.description` | रात में गाड़ियों की हेडलाइट और स्ट्रीट लाइट के चारों ओर चमकती किरणें या घेरे दिखें | Headlights and street lamps have dazzling starbursts or halos at night |
| ☐ | `symptoms.reading.label` | बारीक अक्षर पढ़ने में दिक्कत | Difficulty with Small Print |
| ☐ | `symptoms.reading.description` | साफ़ देखने के लिए फ़ोन या किताब को हाथ भर दूर रखना पड़े, या ज़्यादा रोशनी चाहिए | Holding phone or books at arm's length to focus, or needing brighter light |
| ☐ | `symptoms.strain.label` | स्क्रीन पर काम के बाद सिरदर्द | Headaches After Screen Work |
| ☐ | `symptoms.strain.description` | देर तक कंप्यूटर या फ़ोन चलाने के बाद तनाव, माथे में थकान या आँखों में थकान | Tension, tired forehead, or eye fatigue after long computer or phone use |
| ☐ | `symptoms.dryness.label` | आँखों में किरकिरापन, जलन या पानी आना | Gritty, Burning or Watery Eyes |
| ☐ | `symptoms.dryness.description` | आँख में रेत जैसा लगना, बहुत ज़्यादा पानी आना, या जलन | Feeling like sand is in the eye, excessive tearing, or burning sensation |
| ☐ | `symptoms.frequent-change.label` | हाल में चश्मे का नंबर बदला | Recent Change in Glasses Number |
| ☐ | `symptoms.frequent-change.description` | नया चश्मा बनवाने के थोड़े ही समय बाद वह ठीक न लगे | New spectacles feel inaccurate within a short time of prescription |
| ☐ | `disclaimer` | यह चेकलिस्ट सिर्फ़ जानकारी और तैयारी के लिए है, यह बीमारी की पहचान (डायग्नोसिस) नहीं है। पूरी जांच क्लिनिक में आकर ही होती है। | This checklist is an educational preparation aid and is not a diagnosis. Full evaluation takes place in person at the clinic. |

#### `booking` (7)

| ✓ | Key | Hindi | English |
|---|---|---|---|
| ☐ | `intro.title` | {{doctor}} से अपनी जांच का समय तय करें। | Plan Your Consultation with {{doctor}}. |
| ☐ | `hours.title` | जांच का समय · {{clinic}} | Consultation Hours · {{clinic}} |
| ☐ | `fields.reason.label` | जांच का कारण | Reason for Consultation |
| ☐ | `fields.reason.other` | आँखों की कोई और समस्या | Other Eye Consultation |
| ☐ | `fields.notes.label` | लक्षण / नोट (ज़रूरी नहीं) | Symptoms / Notes (Optional) |
| ☐ | `fields.notes.placeholder` | आँखों की कोई खास परेशानी लिखें (जैसे रात में चकाचौंध, दूर का धुंधला दिखना, पहले हुआ आँख का ऑपरेशन)... | Mention any specific visual difficulties (e.g. night glare, blurred distance, prior eye surgery)... |
| ☐ | `offer.badge` | मुफ्त जांच | Free check-up |

#### `confirmation` (2)

| ✓ | Key | Hindi | English |
|---|---|---|---|
| ☐ | `offer.title` | आपकी जांच मुफ्त है | Your check-up is free |
| ☐ | `whatsapp.offerLine` | ऑफ़र: मुफ्त जांच (वेबसाइट से बुकिंग) | Offer: Free check-up (website booking) |
<!-- MEDICAL-REVIEW:END -->
