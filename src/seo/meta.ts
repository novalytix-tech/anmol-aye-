/**
 * Search metadata for every public page: title, description, canonical URL, Open Graph tags and JSON-LD.
 * scripts/prerender.mjs writes it into each page's static HTML; useRouteMeta (src/seo/useRouteMeta.ts)
 * keeps the title, description and canonical in step during in-app navigation.
 *
 * Facts (addresses, PIN codes, map coordinates, hours) come from src/data/clinicData.ts and
 * src/lib/schedule.ts only, never guessed.
 */
import { BRANCHES, CLINIC_INFO, DOCTOR, type BranchId } from '../data/clinicData';
import { SCHEDULE_FALLBACK, openRuns } from '../lib/schedule';
import { PAGE_PATHS, type PageId } from '../lib/router';
import { CATARACT_SURGERY_BRANCH, CLINIC_CONTENT, SERVICE_CONTENT, SERVICE_PAGES, type Faq, type ServicePageId } from './content';

export const SITE = 'https://www.drdeepatewari.com';
const SITE_NAME = 'Dr. Deepa Tewari';

export interface RouteMeta {
  title: string;
  description: string;
  /** Short name in the breadcrumb trail */
  crumb: string;
  /** The page's main text is English (the rest of the site defaults to Hindi) */
  english?: boolean;
  noindex?: boolean;
}

export const ROUTE_META: Record<PageId, RouteMeta> = {
  home: {
    title: 'Dr. Deepa Tewari | Eye Surgeon & Phaco Specialist in Kanpur',
    description:
      'Dr. Deepa Tewari (MBBS, DNB), eye surgeon and phaco specialist in Kanpur. Cataract, glaucoma, retina and squint care at Yashoda Nagar and Kidwai Nagar.',
    crumb: 'Home',
  },
  about: {
    title: 'Dr. Deepa Tewari (MBBS, DNB) – Eye Surgeon in Kanpur',
    description:
      'About Dr. Deepa Tewari, eye surgeon and phaco specialist in Kanpur: qualifications, former hospitals and the eye care provided at Yashoda Nagar and Kidwai Nagar.',
    crumb: 'Dr. Deepa Tewari',
  },
  services: {
    title: 'Eye Care Services in Kanpur | Dr. Deepa Tewari',
    description:
      'Phaco cataract surgery, computerized eye testing, glaucoma, retina and squint care by Dr. Deepa Tewari (MBBS, DNB) at two clinics in Kanpur.',
    crumb: 'Services',
  },
  gallery: {
    title: 'Clinic Photos | Dr. Deepa Tewari, Kanpur',
    description: 'Photos of Dr. Deepa Tewari’s eye clinics in Yashoda Nagar and Kidwai Nagar, Kanpur.',
    crumb: 'Gallery',
  },
  locations: {
    title: 'Eye Clinic Locations & Timings in Kanpur | Dr. Deepa Tewari',
    description: 'Addresses, timings and directions for Dr. Deepa Tewari’s eye clinics in Yashoda Nagar and Kidwai Nagar, Kanpur.',
    crumb: 'Locations',
  },
  faq: {
    title: 'Eye Care FAQs | Dr. Deepa Tewari, Kanpur',
    description:
      'Answers to common questions about appointments, cataract, eye check-ups and clinic timings at Dr. Deepa Tewari’s eye clinics in Kanpur.',
    crumb: 'FAQs',
  },
  contact: {
    title: 'Contact Dr. Deepa Tewari | Eye Clinics in Kanpur',
    description: `Call or WhatsApp ${CLINIC_INFO.phones[0].number} to reach Dr. Deepa Tewari’s eye clinics in Yashoda Nagar and Kidwai Nagar, Kanpur.`,
    crumb: 'Contact',
  },
  cataract: {
    title: 'Cataract Surgery in Kanpur (Phaco) | Dr. Deepa Tewari',
    description:
      'Phaco cataract surgery in Kanpur by eye surgeon Dr. Deepa Tewari (MBBS, DNB): signs of cataract, how surgery works, what to expect, FAQs and booking.',
    crumb: 'Cataract Surgery',
    english: true,
  },
  eyeTest: {
    title: 'Computerized Eye Test in Kanpur | Dr. Deepa Tewari',
    description:
      'Computerized eye test in Kanpur for spectacle power, contact lenses and children’s eye checks at Dr. Deepa Tewari’s clinics in Yashoda Nagar and Kidwai Nagar.',
    crumb: 'Eye Test',
    english: true,
  },
  glaucoma: {
    title: 'Glaucoma Treatment in Kanpur | Dr. Deepa Tewari',
    description:
      'Glaucoma check-up and treatment in Kanpur: eye pressure tests, eye drops and surgery when needed, by eye surgeon Dr. Deepa Tewari (MBBS, DNB).',
    crumb: 'Glaucoma Treatment',
    english: true,
  },
  retina: {
    title: 'Retina & Diabetic Eye Check-up in Kanpur | Dr. Deepa Tewari',
    description:
      'Retina and diabetic eye check-up in Kanpur by Dr. Deepa Tewari: who needs it, what happens during a dilated eye exam and how to prepare.',
    crumb: 'Retina & Diabetic Eye Check-up',
    english: true,
  },
  squint: {
    title: 'Squint Treatment in Kanpur | Dr. Deepa Tewari',
    description:
      'Squint (strabismus) treatment in Kanpur for children and adults: signs, glasses, patching and surgery options explained by Dr. Deepa Tewari (MBBS, DNB).',
    crumb: 'Squint Treatment',
    english: true,
  },
  yashodaClinic: {
    title: 'Eye Clinic in Yashoda Nagar, Kanpur | Anmol Eye Clinic',
    description:
      'Anmol Eye Clinic, Yashoda Nagar, Kanpur: address, timings, phone and directions for Dr. Deepa Tewari (MBBS, DNB), eye surgeon and phaco specialist.',
    crumb: 'Yashoda Nagar Clinic',
    english: true,
  },
  kidwaiClinic: {
    title: 'Eye Clinic in Kidwai Nagar, Kanpur | Hemlata Clinic',
    description:
      'Hemlata Clinic, Kidwai Nagar, Kanpur: address, evening timings, phone and directions for Dr. Deepa Tewari (MBBS, DNB), eye surgeon and phaco specialist.',
    crumb: 'Kidwai Nagar Clinic',
    english: true,
  },
  book: {
    title: 'Book an Eye Appointment in Kanpur | Dr. Deepa Tewari',
    description:
      'Book an appointment online with Dr. Deepa Tewari at Yashoda Nagar or Kidwai Nagar, Kanpur. Choose a date and time and get a Booking ID straight away.',
    crumb: 'Book Appointment',
    english: true,
  },
  notFound: {
    title: 'Page not found | Dr. Deepa Tewari',
    description: 'This page does not exist. Go to the home page or book an appointment with Dr. Deepa Tewari in Kanpur.',
    crumb: 'Page not found',
    english: true,
    noindex: true,
  },
};

/** Pages that are prerendered, indexed and listed in the sitemap (not the 404 page) */
export const PUBLIC_PAGES = (Object.keys(PAGE_PATHS) as PageId[]).filter(p => p !== 'notFound');

export const urlFor = (page: PageId) => SITE + (PAGE_PATHS[page] === '/' ? '/' : PAGE_PATHS[page]);

// ---- Opening hours (the verified schedule; the live booking backend can differ) -------------------
const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const openDays = (branch: BranchId) => WEEK.filter(d => !SCHEDULE_FALLBACK[branch].closed.includes(d));

/** "Saturday to Thursday, 11:00 AM – 2:00 PM (closed Friday)" / "Monday to Friday, 6:00 PM – 8:00 PM (closed Saturday and Sunday)" */
export const hoursText = (branch: BranchId) => {
  const fb = SCHEDULE_FALLBACK[branch];
  const runs = openRuns(fb.closed);
  const range =
    fb.closed.length === 0
      ? 'Every day'
      : runs.map(r => (r.length === 1 ? r[0] : r.length === 2 ? `${r[0]} and ${r[1]}` : `${r[0]} to ${r[r.length - 1]}`)).join(', ');
  const closed = fb.closed.length ? ` (closed ${fb.closed.join(' and ')})` : '';
  return `${range}, ${fb.startLabel} – ${fb.endLabel}${closed}`;
};

export const CLINIC_PAGE_FOR: Record<BranchId, PageId> = { yashoda: 'yashodaClinic', kidwai: 'kidwaiClinic' };

// ---- JSON-LD -----------------------------------------------------------------------------------------
const PHYSICIAN_ID = `${SITE}/#dr-deepa-tewari`;
const clinicId = (b: BranchId) => `${urlFor(CLINIC_PAGE_FOR[b])}#clinic`;

const serviceId = (page: ServicePageId) => `${urlFor(page)}#service`;

const clinicSchema = (b: BranchId) => {
  const c = BRANCHES[b];
  const fb = SCHEDULE_FALLBACK[b];
  return {
    '@type': 'MedicalClinic',
    '@id': clinicId(b),
    name: c.name,
    url: urlFor(CLINIC_PAGE_FOR[b]),
    telephone: CLINIC_INFO.phones[0].raw,
    address: {
      '@type': 'PostalAddress',
      streetAddress: c.address.street,
      addressLocality: `${c.address.area}, ${c.address.city}`,
      addressRegion: c.address.state,
      postalCode: c.address.pincode,
      addressCountry: 'IN',
    },
    geo: { '@type': 'GeoCoordinates', latitude: c.geo.latitude, longitude: c.geo.longitude },
    hasMap: c.googleMapsUrl,
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: openDays(b), opens: fb.start, closes: fb.end },
    ],
    areaServed: { '@type': 'City', name: 'Kanpur' },
    medicalSpecialty: 'Ophthalmology',
    // Cataract surgery is done at Anmol Eye Clinic, Yashoda Nagar (Kidwai Nagar: consultation only)
    ...(b === CATARACT_SURGERY_BRANCH
      ? { availableService: { '@type': 'MedicalProcedure', '@id': serviceId('cataract'), name: SERVICE_CONTENT.cataract.schema.name } }
      : {}),
    member: { '@id': PHYSICIAN_ID },
  };
};

const physicianSchema = () => ({
  '@type': 'Physician',
  '@id': PHYSICIAN_ID,
  name: DOCTOR.name,
  description: `Eye surgeon (${DOCTOR.qualifications.join(', ')}) and phaco specialist in Kanpur.`,
  url: urlFor('about'),
  telephone: CLINIC_INFO.phones[0].raw,
  medicalSpecialty: 'Ophthalmology',
  areaServed: { '@type': 'City', name: 'Kanpur' },
  memberOf: [{ '@id': clinicId('yashoda') }, { '@id': clinicId('kidwai') }],
});

const breadcrumbSchema = (page: PageId) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: ROUTE_META.home.crumb, item: urlFor('home') },
    { '@type': 'ListItem', position: 2, name: ROUTE_META[page].crumb, item: urlFor(page) },
  ],
});

const faqSchema = (faqs: Faq[]) => ({
  '@type': 'FAQPage',
  mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

const serviceSchema = (page: ServicePageId) => {
  const c = SERVICE_CONTENT[page];
  return {
    '@type': c.schema.type,
    '@id': serviceId(page),
    name: c.schema.name,
    ...(c.schema.alternateName ? { alternateName: c.schema.alternateName } : {}),
    description: c.answer,
    url: urlFor(page),
    bodyLocation: 'Eye',
    relevantSpecialty: 'Ophthalmology',
    ...(c.schema.procedureType ? { procedureType: `https://schema.org/${c.schema.procedureType}` } : {}),
    ...(c.schema.usedToDiagnose ? { usedToDiagnose: c.schema.usedToDiagnose.map(name => ({ '@type': 'MedicalCondition', name })) } : {}),
  };
};

/** FAQs written on the page (the /faq page passes its own, rendered from the locale texts) */
export const pageFaqs = (page: PageId): Faq[] => {
  if ((SERVICE_PAGES as PageId[]).includes(page)) return SERVICE_CONTENT[page as ServicePageId].faqs;
  if (page === 'yashodaClinic' || page === 'kidwaiClinic') return CLINIC_CONTENT[page].faqs;
  return [];
};

export const jsonLdFor = (page: PageId, faqs: Faq[] = pageFaqs(page)) => {
  const graph: object[] = [physicianSchema(), clinicSchema('yashoda'), clinicSchema('kidwai')];
  if ((SERVICE_PAGES as PageId[]).includes(page)) graph.push(serviceSchema(page as ServicePageId));
  if (faqs.length) graph.push(faqSchema(faqs));
  if (page !== 'home') graph.push(breadcrumbSchema(page));
  return { '@context': 'https://schema.org', '@graph': graph };
};

// ---- <head> ------------------------------------------------------------------------------------------
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The page-specific <head> tags, as HTML (prerender) */
export const headHtml = (page: PageId, faqs?: Faq[]) => {
  const m = ROUTE_META[page];
  const url = urlFor(page);
  const tags = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    m.noindex ? '<meta name="robots" content="noindex, follow" />' : `<link rel="canonical" href="${url}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:locale" content="${m.english ? 'en_IN' : 'hi_IN'}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    '<meta name="twitter:card" content="summary" />',
    `<meta name="twitter:title" content="${esc(m.title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
  ];
  if (!m.noindex) {
    // "<" escaped so no text in the data can close the script element
    const json = JSON.stringify(jsonLdFor(page, faqs)).replace(/</g, '\\u003c');
    tags.push(`<script type="application/ld+json">${json}</script>`);
  }
  return tags.join('\n    ');
};

// ---- llms.txt ----------------------------------------------------------------------------------------
export const llmsTxt = () => {
  const phone = CLINIC_INFO.phones[0].number;
  const clinic = (b: BranchId) => {
    const c = BRANCHES[b];
    const full = `${c.address.full} ${c.address.pincode}`;
    const address = full.startsWith(c.name) ? full : `${c.name}, ${full}`;
    return `- ${address}. Hours: ${hoursText(b)}. Page: ${urlFor(CLINIC_PAGE_FOR[b])}`;
  };
  return [
    `# ${DOCTOR.name} – Eye Surgeon & Phaco Specialist, Kanpur`,
    '',
    `> ${DOCTOR.name} (${DOCTOR.qualifications.join(', ')}) is an eye surgeon and phaco (cataract) specialist who sees patients at two clinics in Kanpur, Uttar Pradesh, India.`,
    '',
    '## Clinics',
    clinic('yashoda'),
    clinic('kidwai'),
    'Timings can change; please call to confirm before visiting.',
    '',
    '## Contact',
    `- Phone and WhatsApp: ${phone}`,
    `- Book online: ${urlFor('book')}`,
    '',
    '## Services',
    ...SERVICE_PAGES.map(p => `- ${SERVICE_CONTENT[p].h1}: ${urlFor(p)}`),
    '- Cataract surgery is done at Anmol Eye Clinic, Yashoda Nagar; Hemlata Clinic, Kidwai Nagar offers cataract consultation.',
    '- Treatment and surgery for nasoor (tear-duct infection), nakhuna (pterygium) and parwal (in-turned eyelashes)',
    '- CGHS and all TPA (mediclaim) are accepted.',
    '',
    '## More',
    `- About the doctor: ${urlFor('about')}`,
    `- Locations and timings: ${urlFor('locations')}`,
    `- FAQs: ${urlFor('faq')}`,
    '',
  ].join('\n');
};
