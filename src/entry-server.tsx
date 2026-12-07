/**
 * Build-time renderer (not shipped to browsers). scripts/prerender.mjs imports the SSR build of this
 * file and calls render() for every public page, so each page's HTML already contains its text,
 * links and JSON-LD before any JavaScript runs. The site renders in Hindi (its default language);
 * the browser then takes over as before (src/main.tsx).
 */
import { renderToString } from 'react-dom/server';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import hi from './locales/hi.json';
import App from './App';
import { PAGE_PATHS, setServerPath, type PageId } from './lib/router';
import { FAQS_DATA } from './data/clinicData';
import { clinicFor, doctorFor } from './context/BranchContext';
import { scheduleFor } from './lib/schedule';
import { PUBLIC_PAGES, ROUTE_META, SITE, headHtml, llmsTxt, urlFor } from './seo/meta';
import type { Faq } from './seo/content';

export { PAGE_PATHS, PUBLIC_PAGES, ROUTE_META, SITE, llmsTxt, urlFor };

export async function setup() {
  await i18n.use(initReactI18next).init({
    resources: { hi: { translation: hi } },
    lng: 'hi',
    fallbackLng: false,
    interpolation: { escapeValue: false },
    returnNull: false,
  });
}

/** The /faq page's questions as shown there (default clinic, Hindi), for its FAQPage JSON-LD */
const faqPageItems = (): Faq[] => {
  const t = i18n.t.bind(i18n);
  const clinic = clinicFor('yashoda', 'hi');
  const schedule = scheduleFor('yashoda', null, t);
  const vars = {
    name: clinic.name,
    area: clinic.area,
    address: clinic.address.full,
    days: schedule.daysLong,
    hours: schedule.hours,
    phone: clinic.phones[0].number,
    doctor: doctorFor('hi').name,
  };
  return FAQS_DATA.map(f => ({ q: t(`faq.items.${f.id}.question`, vars), a: t(`faq.items.${f.id}.answer`, vars) }));
};

export function render(page: PageId) {
  setServerPath(PAGE_PATHS[page]);
  const html = renderToString(<App />);
  const head = headHtml(page, page === 'faq' ? faqPageItems() : undefined);
  return { html, head };
}
