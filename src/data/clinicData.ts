import { ServiceItem, FaqItem } from '../types';

export interface ClinicPhoto {
  /** 800px and 1600px versions (longer side) */
  src800: string;
  src1600: string;
  /** Real pixel width of each file, for srcset */
  width800: number;
  width1600: number;
  /** Alt text: src/locales, section "photos", key = file name without "-800.webp" */
  /** Where Dr. Deepa Tewari's board is, as "x% y%" of the image (also the CSS object-position) */
  position: string;
  /** Zoom towards the board, for photos where other signs crowd it (1 = none) */
  zoom?: number;
}

/**
 * Everything about Dr. Deepa Tewari lives here so it is easy to update. Facts are taken from her
 * clinic boards; do not add numbers (years, patient counts) that are not confirmed.
 */
export const DOCTOR = {
  /** English; the public site shows DOCTOR_L10N via useClinic().doctor / useDoctor() */
  name: "Dr. Deepa Tewari",
  qualifications: ["MBBS", "DNB"],
  // Her name and former hospitals (in each language) are in DOCTOR_L10N below; her title, headline,
  // specialities, the board's services and the hero's trust chips are in src/locales ("brand",
  // "hero", "doctor").
  /** Portrait (e.g. "/doctor/deepa-tewari-800.webp"). Until set, the hero shows the selected clinic's photo. */
  photo: null as string | null,
};

// Details shared by every branch (doctor, phones). Hours and days come from the booking backend.
export const CLINIC_INFO = {
  doctor: {
    name: DOCTOR.name,
    credentials: DOCTOR.qualifications.join(", "),
  },
  /** Dr. Deepa Tewari's number: calls and WhatsApp everywhere */
  phones: [
    { number: "+91 94540 77294", raw: "+919454077294" },
  ],
  /** Second call number, shown in the contact section only (labels are in src/locales, "location") */
  secondPhone: { number: "+91 91409 05703", raw: "+919140905703" },
  whatsappNumber: "919454077294"
};

/**
 * Names and places in each language (Hinglish uses the Latin-script English names). Other text about
 * the doctor lives in src/locales (section "doctor").
 */
export const DOCTOR_L10N = {
  name: { en: "Dr. Deepa Tewari", hi: "डॉ. दीपा तिवारी" },
  formerHospitals: [
    { name: { en: "Baba Saheb Ambedkar Hospital", hi: "बाबा साहब अम्बेडकर अस्पताल" }, place: { en: "New Delhi", hi: "नई दिल्ली" } },
    { name: { en: "Kannauj Medical College", hi: "कन्नौज मेडिकल कॉलेज" }, place: { en: "Kannauj", hi: "कन्नौज" } },
    { name: { en: "Hallet Hospital", hi: "हैलट अस्पताल" }, place: { en: "Kanpur", hi: "कानपुर" } },
  ],
};

export type BranchId = 'yashoda' | 'kidwai';

/** Hindi names and addresses of each branch (merged over BRANCHES when the site is in Hindi) */
export const BRANCHES_HI = {
  yashoda: {
    name: "अनमोल आई क्लिनिक",
    area: "यशोदा नगर",
    address: {
      street: "R-26, शुक्ला बेकरी के पास, शंकराचार्य नगर",
      area: "यशोदा नगर",
      city: "कानपुर",
      state: "उत्तर प्रदेश",
      country: "भारत",
      landmark: "शुक्ला बेकरी व सेंट्रल बैंक ऑफ़ इंडिया के पास",
      full: "R-26, शुक्ला बेकरी के पास, शंकराचार्य नगर, यशोदा नगर, कानपुर, उत्तर प्रदेश 208011",
    },
    shortAddress: "R-26, शुक्ला बेकरी व सेंट्रल बैंक के पास",
    landmarkShort: "शुक्ला बेकरी के पास (R-26)",
  },
  kidwai: {
    name: "हेमलता क्लिनिक",
    area: "किदवई नगर",
    address: {
      street: "साइट नं. 1, मार्बल मार्केट, चौराहा रोड",
      area: "किदवई नगर",
      city: "कानपुर",
      state: "उत्तर प्रदेश",
      country: "भारत",
      landmark: "कोटक महिंद्रा बैंक के बगल में",
      full: "साइट नं. 1, मार्बल मार्केट, चौराहा रोड, कोटक महिंद्रा बैंक के बगल में, किदवई नगर, कानपुर, उत्तर प्रदेश 208023",
    },
    shortAddress: "साइट नं. 1, मार्बल मार्केट, कोटक महिंद्रा बैंक के बगल में",
    landmarkShort: "कोटक महिंद्रा बैंक के बगल में",
  },
} as const;

// Per-branch name and location. The header toggle switches between these.
export const BRANCHES = {
  yashoda: {
    id: 'yashoda' as BranchId,
    name: "Anmol Eye Clinic",
    area: "Yashoda Nagar",
    /** Fallback until the booking backend answers (Settings tab is the source of truth) */
    hours: "11:00 AM – 2:00 PM",
    photos: [
      { src800: "/clinics/yashoda/yashoda-1-800.webp", src1600: "/clinics/yashoda/yashoda-1-1600.webp", width800: 800, width1600: 1600, position: "50% 35%" },
      { src800: "/clinics/yashoda/yashoda-2-800.webp", src1600: "/clinics/yashoda/yashoda-2-1600.webp", width800: 800, width1600: 1600, position: "50% 50%" },
      { src800: "/clinics/yashoda/yashoda-3-800.webp", src1600: "/clinics/yashoda/yashoda-3-1600.webp", width800: 800, width1600: 1600, position: "50% 45%" },
      { src800: "/clinics/yashoda/yashoda-4-800.webp", src1600: "/clinics/yashoda/yashoda-4-1600.webp", width800: 600, width1600: 1200, position: "50% 60%" },
    ] as ClinicPhoto[],
    address: {
      street: "R-26, Near Shukla Bakery, Shankaracharya Nagar",
      area: "Yashoda Nagar",
      city: "Kanpur",
      state: "Uttar Pradesh",
      pincode: "208011",
      country: "India",
      landmark: "Near Shukla Bakery & Central Bank of India",
      full: "R-26, Near Shukla Bakery, Shankaracharya Nagar, Yashoda Nagar, Kanpur, Uttar Pradesh 208011"
    },
    shortAddress: "R-26, Nr Shukla Bakery & Central Bank",
    landmarkShort: "Near Shukla Bakery (R-26)",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Anmol+Eye+Clinic+R-26+Shankaracharya+Nagar+Yashoda+Nagar+Kanpur+208011",
    mapEmbedQuery: "Yashoda+Nagar+Kanpur+Shukla+Bakery"
  },
  kidwai: {
    id: 'kidwai' as BranchId,
    name: "Hemlata Clinic",
    area: "Kidwai Nagar",
    /** Fallback until the booking backend answers (Settings tab is the source of truth) */
    hours: "6:00 PM – 8:00 PM",
    // The building has other doctors' signs: crops are centred on Dr. Deepa Tewari's board.
    photos: [
      { src800: "/clinics/kidwai/kidwai-1-800.webp", src1600: "/clinics/kidwai/kidwai-1-1600.webp", width800: 800, width1600: 1600, position: "49% 57%", zoom: 1.8 },
      { src800: "/clinics/kidwai/kidwai-2-800.webp", src1600: "/clinics/kidwai/kidwai-2-1600.webp", width800: 800, width1600: 1600, position: "51% 58%", zoom: 1.8 },
      { src800: "/clinics/kidwai/kidwai-3-800.webp", src1600: "/clinics/kidwai/kidwai-3-1600.webp", width800: 800, width1600: 1600, position: "55% 56%", zoom: 1.8 },
    ] as ClinicPhoto[],
    address: {
      street: "Site No. 1, Marble Market, Chauraha Road",
      area: "Kidwai Nagar",
      city: "Kanpur",
      state: "Uttar Pradesh",
      pincode: "208023",
      country: "India",
      landmark: "Beside Kotak Mahindra Bank",
      full: "Site No. 1, Marble Market, Chauraha Road, beside Kotak Mahindra Bank, Kidwai Nagar, Kanpur, Uttar Pradesh 208023"
    },
    shortAddress: "Site No. 1, Marble Market, beside Kotak Mahindra Bank",
    landmarkShort: "Beside Kotak Mahindra Bank",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Hemlata+Clinic+Marble+Market+Chauraha+Road+Kidwai+Nagar+Kanpur+208023",
    mapEmbedQuery: "Marble+Market+Chauraha+Road+Kidwai+Nagar+Kanpur+208023"
  }
};

// Titles, descriptions, tags and key benefits are in src/locales (services.items.<id>.*)
export const SERVICES_DATA: ServiceItem[] = [
  { id: "cataract-consultation", category: "primary", icon: "Eye" },
  { id: "phacoemulsification-consultation", category: "primary", icon: "Activity" },
  { id: "comprehensive-eye-exams", category: "diagnostic", icon: "Search" },
  { id: "refractive-error-assessment", category: "diagnostic", icon: "Glasses" },
  { id: "dry-eye-evaluation", category: "specialty", icon: "Droplets" },
  { id: "eye-infection-consultation", category: "diagnostic", icon: "ShieldAlert" },
  { id: "retina-examination", category: "specialty", icon: "Disc" },
  { id: "contact-lens-assessment", category: "diagnostic", icon: "Target" },
  { id: "squint-evaluation", category: "specialty", icon: "Compass" },
  { id: "geriatric-eye-care", category: "primary", icon: "HeartHandshake" }
];

// Questions and answers are in src/locales (faq.items.<id>.question / .answer), filled in with the
// selected branch's {{name}}, {{area}}, {{address}}, {{days}}, {{hours}}, {{phone}} and {{doctor}}
export const FAQS_DATA: FaqItem[] = [
  { id: "faq-appointment" },
  { id: "faq-bring" },
  { id: "faq-when-to-examine" },
  { id: "faq-cataracts" },
  { id: "faq-location" },
  { id: "faq-timings" },
];
