import { useTranslation } from 'react-i18next';
import { initReactI18next } from 'react-i18next';
import { clinicFor } from '../context/BranchContext';
import type { BranchId } from '../data/clinicData';
import { formatYmd, HTML_LANG, i18n, LANGS, type Lang } from '../lib/i18n';
import type { ApiError, BookingFullStatus } from '../types';
// The reception portal's own texts (namespace "reception"). All three languages are small and ship in the
// lazy dashboard chunk, so switching language is instant and never touches the public site's bundle.
import en from './locales/en.json';
import hi from './locales/hi.json';
import hinglish from './locales/hinglish.json';

export const NS = 'reception';

/** The receptionist's own choice, per browser (separate from the public site's language) */
const STORAGE_KEY = 'aec-reception-lang';

const isLang = (v: unknown): v is Lang => typeof v === 'string' && (LANGS as readonly string[]).includes(v);

const storedLang = (): Lang => {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return isLang(v) ? v : 'hi'; // Hindi for a new browser
  } catch {
    return 'hi';
  }
};

const applyHtmlLang = (lang: Lang) => {
  const root = document.documentElement;
  root.lang = HTML_LANG[lang];
  // Devanagari needs taller lines (the .lang-hi rules in index.css)
  root.classList.toggle('lang-hi', lang === 'hi');
};

/** Starts i18next for /dashboard (the public site's initI18n is not used there). */
export async function initReceptionI18n() {
  const lng = storedLang();
  await i18n.use(initReactI18next).init({
    resources: { hi: { [NS]: hi }, hinglish: { [NS]: hinglish }, en: { [NS]: en } },
    ns: [NS],
    defaultNS: NS,
    lng,
    fallbackLng: false, // scripts/check-locales.mjs guarantees every key exists in every language
    interpolation: { escapeValue: false }, // React escapes already
    returnNull: false,
  });
  i18n.on('languageChanged', l => isLang(l) && applyHtmlLang(l));
  applyHtmlLang(lng);
}

export const setReceptionLang = (lang: Lang) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // storage blocked: the choice lasts until reload
  }
  void i18n.changeLanguage(lang); // all languages are loaded already: instant, no reload, state kept
};

const isBranchId = (id: string): id is BranchId => id === 'yashoda' || id === 'kidwai';

/** Translations and locale formatting for every reception component */
export function useRT() {
  const { t, i18n: inst } = useTranslation(NS);
  const lang: Lang = isLang(inst.language) ? inst.language : 'hi';
  const locale = lang === 'hi' ? 'hi-IN' : 'en-IN';
  return {
    t,
    lang,
    setLang: setReceptionLang,
    /** "yyyy-MM-dd" -> "बुध, 3 दिस॰" / "Wed, 3 Dec" (calendar date, no time-zone shift) */
    fmtDate: (ymd: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) =>
      /^\d{4}-\d{2}-\d{2}$/.test(ymd) ? formatYmd(ymd, lang, opts) : ymd,
    /** Weekday name of a calendar date ("रविवार" / "Sunday") */
    weekday: (ymd: string) => (/^\d{4}-\d{2}-\d{2}$/.test(ymd) ? formatYmd(ymd, lang, { weekday: 'long' }) : ymd),
    /** "3:42 pm" in India time, for "last updated" */
    fmtClock: (d: Date) =>
      new Intl.DateTimeFormat(locale, { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' }).format(d),
    /** Clinic name in the chosen language ("हेमलता क्लिनिक, किदवई नगर"); unknown ids fall back to the backend's name */
    clinicName: (id: string, fallback?: string) => {
      if (!isBranchId(id)) return fallback ?? id;
      const c = clinicFor(id, lang);
      return `${c.name}, ${c.area}`;
    },
    /** Just the area ("Kidwai Nagar" / "किदवई नगर") */
    clinicArea: (id: string, fallback?: string) => (isBranchId(id) ? clinicFor(id, lang).area : fallback ?? id),
    status: (s: BookingFullStatus) => t(`status.${s}`),
    /**
     * Text for a backend error. English keeps the backend's own (more specific) message; Hindi and Hinglish
     * use the translation for its field or code.
     */
    errorText: (res: Pick<ApiError, 'code' | 'field' | 'error'>) => {
      if (lang === 'en' && res.error) return res.error;
      if (res.code === 'VALIDATION' && res.field) return t(`errors.fields.${res.field}`);
      return i18n.exists(`errors.codes.${res.code}`, { ns: NS }) ? t(`errors.codes.${res.code}`) : t('errors.generic');
    },
  };
}

export type RT = ReturnType<typeof useRT>;
