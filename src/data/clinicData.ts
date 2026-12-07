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
  /**
   * Hero portrait: transparent cutout, head to waist, 900×1195 (preloaded in index.html; change both together).
   * null shows the placeholder arch instead.
   */
  photo: "/doctor/dr-deepa-tewari.webp" as string | null,
  /** The portrait's alt text, in both scripts whatever the page language */
  photoAlt: "डॉ. दीपा तिवारी / Dr. Deepa Tewari",
};

// Details shared by every branch (doctor, phone). Hours and days come from the booking backend.
export const CLINIC_INFO = {
  doctor: {
    name: DOCTOR.name,
    credentials: DOCTOR.qualifications.join(", "),
  },
  /** Single official number for calls and WhatsApp across the entire site */
  phones: [
    { number: "+91 94540 77294", raw: "+919454077294" },
  ],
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
      street: "शुक्ला बेकरी, सेंट्रल बैंक के पास",
      area: "यशोदा नगर",
      city: "कानपुर",
      state: "उत्तर प्रदेश",
      country: "भारत",
      landmark: "शुक्ला बेकरी, सेंट्रल बैंक के पास",
      full: "शुक्ला बेकरी, सेंट्रल बैंक के पास, यशोदा नगर, कानपुर",
    },
    shortAddress: "शुक्ला बेकरी, सेंट्रल बैंक के पास, यशोदा नगर, कानपुर",
    landmarkShort: "शुक्ला बेकरी, सेंट्रल बैंक के पास",
  },
  kidwai: {
    name: "हेमलता क्लिनिक",
    area: "किदवई नगर",
    address: {
      street: "हेमलता क्लिनिक, साइड नं. 1",
      area: "किदवई नगर",
      city: "कानपुर",
      state: "उत्तर प्रदेश",
      country: "भारत",
      landmark: "साइड नं. 1, किदवई नगर",
      full: "हेमलता क्लिनिक, साइड नं. 1, किदवई नगर, कानपुर",
    },
    shortAddress: "हेमलता क्लिनिक, साइड नं. 1, किदवई नगर, कानपुर",
    landmarkShort: "साइड नं. 1, किदवई नगर",
  },
} as const;

// Per-branch name and location. Verified strictly against clinic boards & posters.
export const BRANCHES = {
  yashoda: {
    id: 'yashoda' as BranchId,
    name: "Anmol Eye Clinic",
    area: "Yashoda Nagar",
    /** Fallback until the booking backend answers */
    hours: "11:00 AM – 2:00 PM",
    photos: [
      { src800: "/clinics/yashoda/yashoda-1-800.webp", src1600: "/clinics/yashoda/yashoda-1-1600.webp", width800: 800, width1600: 1600, position: "50% 35%" },
      { src800: "/clinics/yashoda/yashoda-2-800.webp", src1600: "/clinics/yashoda/yashoda-2-1600.webp", width800: 800, width1600: 1600, position: "50% 50%" },
      { src800: "/clinics/yashoda/yashoda-3-800.webp", src1600: "/clinics/yashoda/yashoda-3-1600.webp", width800: 800, width1600: 1600, position: "50% 45%" },
      { src800: "/clinics/yashoda/yashoda-4-800.webp", src1600: "/clinics/yashoda/yashoda-4-1600.webp", width800: 600, width1600: 1200, position: "50% 60%" },
    ] as ClinicPhoto[],
    address: {
      street: "Shukla Bakery, near Central Bank",
      area: "Yashoda Nagar",
      city: "Kanpur",
      state: "Uttar Pradesh",
      pincode: "208011",
      country: "India",
      landmark: "Near Shukla Bakery & Central Bank",
      full: "Shukla Bakery, near Central Bank, Yashoda Nagar, Kanpur"
    },
    shortAddress: "Shukla Bakery, near Central Bank, Yashoda Nagar, Kanpur",
    landmarkShort: "Near Shukla Bakery & Central Bank",
    googleMapsUrl: "https://www.google.com/maps/place/Anmol+Eye+Clinic/@26.4135876,80.32773,17z/data=!3m1!4b1!4m6!3m5!1s0x399c4740a80ab26f:0x94992e1675f6585!8m2!3d26.4135828!4d80.3303049!16s%2Fg%2F11qg9352wc",
    /** Google Maps listing coordinates (confirmed by the clinic) */
    geo: { latitude: 26.4135828, longitude: 80.3303049 },
    mapEmbedQuery: "Anmol+Eye+Clinic+Shukla+Bakery+Yashoda+Nagar+Kanpur"
  },
  kidwai: {
    id: 'kidwai' as BranchId,
    name: "Hemlata Clinic",
    area: "Kidwai Nagar",
    /** Fallback until the booking backend answers */
    hours: "6:00 PM – 8:00 PM",
    // The building has other doctors' signs: crops are centred on Dr. Deepa Tewari's board.
    photos: [
      { src800: "/clinics/kidwai/kidwai-1-800.webp", src1600: "/clinics/kidwai/kidwai-1-1600.webp", width800: 800, width1600: 1600, position: "49% 57%", zoom: 1.8 },
      { src800: "/clinics/kidwai/kidwai-2-800.webp", src1600: "/clinics/kidwai/kidwai-2-1600.webp", width800: 800, width1600: 1600, position: "51% 58%", zoom: 1.8 },
      { src800: "/clinics/kidwai/kidwai-3-800.webp", src1600: "/clinics/kidwai/kidwai-3-1600.webp", width800: 800, width1600: 1600, position: "55% 56%", zoom: 1.8 },
    ] as ClinicPhoto[],
    address: {
      street: "Hemlata Clinic, Side No. 1",
      area: "Kidwai Nagar",
      city: "Kanpur",
      state: "Uttar Pradesh",
      pincode: "208011",
      country: "India",
      landmark: "Side No. 1, Kidwai Nagar",
      full: "Hemlata Clinic, Side No. 1, Kidwai Nagar, Kanpur"
    },
    shortAddress: "Hemlata Clinic, Side No. 1, Kidwai Nagar, Kanpur",
    landmarkShort: "Side No. 1, Kidwai Nagar",
    googleMapsUrl: "https://www.google.com/maps/place/Hemlata+Clinic/@26.4360015,80.3297048,19.34z/data=!4m10!1m2!2m1!1shemlata+Eye+Clinic!3m6!1s0x399c47001d8bcbdf:0x245cc93f7a23fd8c!8m2!3d26.435886!4d80.330418!16s%2Fg%2F11lv8yqwng",
    /** Google Maps listing coordinates (confirmed by the clinic) */
    geo: { latitude: 26.435886, longitude: 80.330418 },
    mapEmbedQuery: "Hemlata+Clinic+Side+No+1+Kidwai+Nagar+Kanpur"
  }
};

// Verified services from Anmol Eye Clinic posters & boards (src/locales: services.items.<id>.*)
export const SERVICES_DATA: ServiceItem[] = [
  { id: "cataract-consultation", category: "diagnostic", icon: "Eye" },
  { id: "refractive-error-assessment", category: "diagnostic", icon: "Glasses" },
  { id: "contact-lens-assessment", category: "diagnostic", icon: "Target" },
  { id: "retina-examination", category: "diagnostic", icon: "Disc" },
  { id: "glaucoma-treatment", category: "specialty", icon: "Activity" },
  { id: "squint-evaluation", category: "specialty", icon: "Compass" },
  { id: "nasoor-treatment", category: "specialty", icon: "ShieldAlert" },
  { id: "comprehensive-eye-exams", category: "specialty", icon: "Search" },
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
