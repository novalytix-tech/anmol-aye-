import { ServiceItem, FaqItem } from '../types';

// Details shared by every branch (doctor, phones, days open). Hours differ per branch: see BRANCHES.
export const CLINIC_INFO = {
  doctor: {
    name: "Dr. Deepa Tewari",
    credentials: "MBBS, DNB",
    designation: "Consultant Ophthalmologist & Eye Surgeon",
    specialty: "Ophthalmology, Cataract Care & Phacoemulsification",
    note: "General clinical photograph shown for illustration pending clinic photo session."
  },
  phones: [
    { label: "Primary Contact", number: "+91 94540 77294", raw: "+919454077294" },
    { label: "Secondary Contact", number: "+91 9054763969", raw: "+919054763969" }
  ],
  whatsappNumber: "919454077294",
  timings: {
    days: "Monday to Saturday (Sunday closed)",
    verificationNotice: "Timings are listed as published on public directories and are subject to clinic verification prior to consultation."
  },
  justDialRefUrl: "https://www.justdial.com/Kanpur/Anmol-Eye-Clinic-Nr-Shukla-Bakery-And-Central-Bank-Yashoda-Nagar/0512PX512-X512-170821102116-S4J4_BZDET"
};

export type BranchId = 'yashoda' | 'kidwai';

// Per-branch name and location. The header toggle switches between these.
export const BRANCHES = {
  yashoda: {
    id: 'yashoda' as BranchId,
    name: "Anmol Eye Clinic",
    area: "Yashoda Nagar",
    /** Monday to Saturday; must match the backend Settings tab */
    hours: "11:00 AM – 2:00 PM",
    address: {
      street: "R-26, Near Shukla Bakery, Shankaracharya Nagar",
      area: "Yashoda Nagar",
      city: "Kanpur",
      state: "Uttar Pradesh",
      pincode: "208011",
      country: "India",
      landmark: "Near Shukla Bakery & Central Bank of India",
      full: "R-26, Near Shukla Bakery, Shankaracharya Nagar, Yashoda Nagar, Kanpur, Uttar Pradesh 208011, India"
    },
    shortAddress: "R-26, Nr Shukla Bakery & Central Bank",
    landmarkShort: "Near Shukla Bakery (R-26)",
    locationBlurb: "Find us easily in Shankaracharya Nagar, Kanpur. We are conveniently situated near Shukla Bakery and Central Bank of India.",
    directions: {
      route: "Reach Yashoda Nagar main intersection, proceed towards Shankaracharya Nagar lane near Central Bank.",
      landmark: "Look for Shukla Bakery on the approach road (R-26). Ask locally for Dr. Deepa Tewari's clinic."
    },
    nearbyNote: "Conveniently located for Yashoda Nagar & South Kanpur residents.",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Anmol+Eye+Clinic+R-26+Shankaracharya+Nagar+Yashoda+Nagar+Kanpur+208011",
    mapEmbedQuery: "Yashoda+Nagar+Kanpur+Shukla+Bakery"
  },
  kidwai: {
    id: 'kidwai' as BranchId,
    name: "Hemlata Clinic",
    area: "Kidwai Nagar",
    /** Monday to Saturday; must match the backend Settings tab */
    hours: "6:00 PM – 8:00 PM",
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
    locationBlurb: "Find us at Marble Market on Chauraha Road, Kidwai Nagar, right beside Kotak Mahindra Bank.",
    directions: {
      route: "Reach Kidwai Nagar Chauraha and take Chauraha Road towards Marble Market.",
      landmark: "Look for Kotak Mahindra Bank. The clinic is at Site No. 1, right beside it."
    },
    nearbyNote: "Conveniently located for Kidwai Nagar & South Kanpur residents.",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Hemlata+Clinic+Marble+Market+Chauraha+Road+Kidwai+Nagar+Kanpur+208023",
    mapEmbedQuery: "Marble+Market+Chauraha+Road+Kidwai+Nagar+Kanpur+208023"
  }
};

export const SERVICES_DATA: ServiceItem[] = [
  {
    id: "cataract-consultation",
    title: "Cataract Consultation and Care",
    shortDesc: "Detailed clinical evaluation of lens opacity, vision impact grading, and personalized surgical guidance.",
    detailedDesc: "A complete diagnostic evaluation for patients experiencing cloudy vision, glare at night, or fading color contrast. We assess lens density, evaluate intraocular pressure, and discuss appropriate timing and options for clear lens restoration.",
    category: "primary",
    icon: "Eye",
    tag: "Core Specialty",
    keyBenefits: [
      "Slit-lamp biomicroscopic lens grading",
      "Assessment of daily visual interference",
      "Clear guidance on non-surgical vs. surgical timing"
    ]
  },
  {
    id: "phacoemulsification-consultation",
    title: "Phacoemulsification / Cataract Surgery Consultation",
    shortDesc: "In-depth pre-operative consultation and counseling for modern micro-incision cataract surgery.",
    detailedDesc: "Phacoemulsification is the modern standard for cataract removal using gentle ultrasound energy through a microscopic incision. This consultation evaluates your corneal health, axial length, and intraocular lens (IOL) options suited to your lifestyle needs.",
    category: "primary",
    icon: "Activity",
    tag: "Surgical Guidance",
    keyBenefits: [
      "Evaluation for micro-incision sutureless technique",
      "Discussion of Monofocal, Toric & Multifocal IOL options",
      "Post-operative care and recovery expectations"
    ]
  },
  {
    id: "comprehensive-eye-exams",
    title: "Comprehensive Eye Examinations",
    shortDesc: "Systematic screening of visual acuity, refractive state, anterior segment, and intraocular health.",
    detailedDesc: "Routine eye examinations are essential for detecting silent eye conditions early. A thorough check-up includes visual acuity testing, pupil response, anterior segment inspection, and pressure measurement to protect your long-term sight.",
    category: "diagnostic",
    icon: "Search",
    keyBenefits: [
      "Detailed visual acuity charting",
      "Anterior segment slit-lamp assessment",
      "Baseline intraocular pressure measurement"
    ]
  },
  {
    id: "refractive-error-assessment",
    title: "Refractive Error Assessment",
    shortDesc: "Precise evaluation for myopia, hyperopia, astigmatism, and presbyopia for eyeglasses and visual comfort.",
    detailedDesc: "Careful objective and subjective refraction to determine your exact optical prescription. We evaluate reading comfort for computer users, book readers, and students to alleviate headaches, eye strain, and blurred distance or near vision.",
    category: "diagnostic",
    icon: "Glasses",
    keyBenefits: [
      "Objective and subjective refraction testing",
      "Prescriptions tailored for computer & reading fatigue",
      "Pediatric and adult refractive assessments"
    ]
  },
  {
    id: "dry-eye-evaluation",
    title: "Dry Eye Evaluation and Care",
    shortDesc: "Diagnostic assessment of tear film stability, meibomian gland function, and ocular surface comfort.",
    detailedDesc: "Kanpur's climate, dust, pollution, and increased screen time can exacerbate gritty, burning, and red eyes. We assess your tear film breakup time and recommend targeted lubrication regimes, lifestyle changes, and eyelid hygiene.",
    category: "specialty",
    icon: "Droplets",
    keyBenefits: [
      "Tear film breakup and surface staining evaluation",
      "Identification of evaporative vs. aqueous deficiency",
      "Practical relief protocols for digital screen workers"
    ]
  },
  {
    id: "eye-infection-consultation",
    title: "Eye Infection Consultation",
    shortDesc: "Prompt diagnosis and management for conjunctivitis, styes, blepharitis, and bacterial or viral irritations.",
    detailedDesc: "Eye infections can cause pain, discharge, crusting, and swelling. We provide clinical diagnosis to differentiate between viral, allergic, and bacterial origins, prescribing appropriate medicated drops while avoiding harmful steroid overuse.",
    category: "diagnostic",
    icon: "ShieldAlert",
    keyBenefits: [
      "Accurate differentiation of conjunctivitis types",
      "Safe prescription guidance without steroid risks",
      "Preventive advice for family members at home"
    ]
  },
  {
    id: "retina-examination",
    title: "Retina Examination",
    shortDesc: "Ophthalmoscopic evaluation of the fundus, optic nerve head, and retinal vascular health.",
    detailedDesc: "Direct and indirect ophthalmoscopy to inspect the back of the eye. Vital for diabetic and hypertensive patients, as well as individuals experiencing sudden floaters or flashes, ensuring early detection of retinal changes.",
    category: "specialty",
    icon: "Disc",
    keyBenefits: [
      "Screening for diabetic & hypertensive retinopathy",
      "Optic disc evaluation for glaucoma suspicion",
      "Dilated fundus assessment when clinically indicated"
    ]
  },
  {
    id: "contact-lens-assessment",
    title: "Contact Lens Assessment",
    shortDesc: "Evaluation of corneal curvature, tear adequacy, and hygiene education for safe contact lens wear.",
    detailedDesc: "Proper contact lens fitting prevents corneal abrasions and serious microbial keratitis. We verify corneal shape, discuss suitable soft or daily disposable options, and educate patients on proper lens hygiene.",
    category: "diagnostic",
    icon: "Target",
    keyBenefits: [
      "Corneal curvature and fit verification",
      "Assessment of tear film tolerance for lens wear",
      "Sterile insertion, removal, and cleaning instruction"
    ]
  },
  {
    id: "squint-evaluation",
    title: "Squint Evaluation",
    shortDesc: "Clinical assessment of ocular alignment, binocular vision, and extraocular muscle coordination.",
    detailedDesc: "Squint (strabismus) occurs when the eyes do not align in the same direction. We assess ocular motility, check for amblyopia (lazy eye), and counsel families on corrective glasses, exercises, or surgical consultation.",
    category: "specialty",
    icon: "Compass",
    keyBenefits: [
      "Ocular motility and cover-uncover testing",
      "Early screening for childhood lazy eye (amblyopia)",
      "Binocular coordination and alignment advice"
    ]
  },
  {
    id: "geriatric-eye-care",
    title: "Geriatric Eye Care",
    shortDesc: "Compassionate, patient-paced eye care for elderly patients addressing age-related visual changes.",
    detailedDesc: "Older adults often experience concurrent conditions such as cataracts, glaucoma suspect changes, dry eyes, and reduced contrast sensitivity. We offer patient-paced, attentive examinations tailored with warmth and respect.",
    category: "primary",
    icon: "HeartHandshake",
    tag: "Elderly Focus",
    keyBenefits: [
      "Patient, unhurried examination pace",
      "Screening for combined age-related visual factors",
      "Clear guidance for patient and family caregivers"
    ]
  }
];

// {name}, {area} and {address} are filled in with the selected branch's details
export const FAQS_DATA: FaqItem[] = [
  {
    id: "faq-appointment",
    question: "How can I request an appointment at {name}?",
    answer: "You can request an appointment using our online booking form on this website, or by calling the clinic directly at +91 94540 77294 or +91 9054763969. You can also send a direct WhatsApp message to check same-day or upcoming consultation availability."
  },
  {
    id: "faq-bring",
    question: "What should I bring to my eye consultation?",
    answer: "Please bring any current eyeglasses or contact lenses you use, previous eye prescriptions, relevant medical records (especially if you have diabetes, hypertension, or take long-term medications), and a list of any eye drops you are currently using."
  },
  {
    id: "faq-when-to-examine",
    question: "When should I get my eyes examined?",
    answer: "Adults should generally undergo an eye exam every 1 to 2 years, or sooner if experiencing blurred vision, headaches, eye strain, or difficulty driving at night. Individuals over 40, diabetics, or those with a family history of glaucoma or cataracts should be screened annually."
  },
  {
    id: "faq-cataracts",
    question: "Can I consult the clinic about cataracts?",
    answer: "Yes, cataract consultation and phacoemulsification assessment are key areas of focus for Dr. Deepa Tewari. During your consultation, we examine lens clarity, discuss how much the cataract is affecting your daily activities, and explain modern surgical options and intraocular lenses."
  },
  {
    id: "faq-location",
    question: "How do I find the clinic in {area}?",
    answer: "{name} is located at {address}. You can use the Google Maps link on this page for turn-by-turn directions."
  },
  {
    id: "faq-timings",
    question: "How can I confirm the clinic's consultation timings?",
    answer: "{name} in {area} is open Monday to Saturday, {hours}, and closed on Sundays. Because consultation schedules can occasionally vary due to surgical commitments or emergencies, we recommend calling +91 94540 77294 or +91 9054763969 before visiting to confirm the doctor's availability on that day."
  }
];

export const PATIENT_GUIDELINES = {
  whenToSeek: [
    { title: "Gradual Blurring of Vision", desc: "Difficulty reading road signs, newsprint, or television text even with existing glasses." },
    { title: "Glare and Halos at Night", desc: "Uncomfortable scattering of light from oncoming vehicle headlights, a common early cataract indicator." },
    { title: "Frequent Prescription Changes", desc: "Needing new glasses repeatedly within a short span without sustained clarity." },
    { title: "Persistent Eye Strain or Headaches", desc: "Fatigue after computer work, screen time, or close-up tasks indicating uncorrected refractive error or dry eyes." },
    { title: "Redness, Irritation, or Gritty Sensation", desc: "Scratchiness, foreign body sensation, or chronic morning discharge requiring clinical inspection." }
  ],
  questionsToAsk: [
    "Is my change in vision caused by a changing glasses power or an internal eye condition?",
    "Do I have any early signs of cataract, glaucoma, or retinal changes?",
    "Are there specific lifestyle or screen-time adjustments that can relieve my eye fatigue?",
    "If I have early cataracts, at what stage should I consider surgery?",
    "How often should I return for follow-up eye examinations based on my age and medical history?"
  ],
  whatToBring: [
    "Current eyeglasses and reading glasses",
    "Old ophthalmic prescriptions or hospital discharge summaries",
    "List of systemic medications (for blood pressure, diabetes, thyroid, etc.)",
    "Current eye drops or ointments you are applying"
  ],
  emergencyWarning: "EMERGENCY NOTICE: If you experience sudden, painless loss of vision in one or both eyes, severe acute eye pain accompanied by nausea, flashes of light, or a sudden shower of dark floating spots (like a curtain falling across your vision), please visit an emergency eye hospital immediately rather than waiting for an elective outpatient consultation."
};

