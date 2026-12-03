import i18n from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';
// Hindi (the default) is in the main bundle; Hinglish and English load only when chosen.
import hi from '../locales/hi.json';

const LAZY: Record<'hinglish' | 'en', () => Promise<{ default: Record<string, unknown> }>> = {
  hinglish: () => import('../locales/hinglish.json'),
  en: () => import('../locales/en.json'),
};

/** Makes sure a language's texts are loaded (resolves at once for Hindi or an already loaded one). */
export const loadLanguage = async (lang: Lang) => {
  if (lang === 'hi' || i18n.hasResourceBundle(lang, 'translation')) return;
  const mod = await LAZY[lang]();
  i18n.addResourceBundle(lang, 'translation', mod.default, true, true);
};

/**
 * Public-site languages. Hindi is the default; Hinglish is Hindi written in Latin script.
 * The reception dashboard does not use this (it stays English).
 */
export const LANGS = ['hi', 'hinglish', 'en'] as const;
export type Lang = (typeof LANGS)[number];

export const STORAGE_KEY = 'aec-lang';

/** Value for <html lang>: Hinglish is Hindi in Latin script */
export const HTML_LANG: Record<Lang, string> = { hi: 'hi', hinglish: 'hi-Latn', en: 'en' };

/** Label of each language, always written in that language */
export const LANG_LABEL: Record<Lang, string> = { hi: 'हिंदी', hinglish: 'Hinglish', en: 'English' };

const isLang = (v: unknown): v is Lang => typeof v === 'string' && (LANGS as readonly string[]).includes(v);

export const storedLang = (): Lang | null => {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return isLang(v) ? v : null;
  } catch {
    return null;
  }
};

/** True until the visitor picks a language (used to show the switch in the offer banner) */
export const hasChosenLang = () => storedLang() !== null;

const applyHtmlLang = (lang: Lang) => {
  const root = document.documentElement;
  root.lang = HTML_LANG[lang];
  // Devanagari needs taller lines: see the .lang-hi rules in index.css
  root.classList.toggle('lang-hi', lang === 'hi');
};

let started = false;

/**
 * Starts i18next for the public site. Await it before the first render: for Hinglish / English
 * visitors it first loads that language's texts (a small file from the same server).
 */
export async function initI18n() {
  if (started) return i18n;
  started = true;
  let lang = storedLang() ?? 'hi';
  await i18n.use(initReactI18next).init({
    resources: { hi: { translation: hi } },
    lng: 'hi',
    fallbackLng: false, // scripts/check-locales.mjs guarantees every key exists in every language
    interpolation: { escapeValue: false }, // React escapes already
    returnNull: false,
  });
  i18n.on('languageChanged', l => isLang(l) && applyHtmlLang(l));
  if (lang !== 'hi') {
    try {
      await loadLanguage(lang);
      await i18n.changeLanguage(lang);
    } catch {
      lang = 'hi'; // offline or the file failed: show Hindi rather than nothing
    }
  }
  applyHtmlLang(lang);
  return i18n;
}

export const setLang = (lang: Lang) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // storage blocked: the choice lasts until reload
  }
  loadLanguage(lang)
    .then(() => i18n.changeLanguage(lang))
    .catch(() => {
      // the file could not be loaded (offline): stay in the current language
    });
};

/** Text in all three languages; Hinglish falls back to English when missing */
export interface L10n {
  hi: string;
  en: string;
  hinglish?: string;
}

export const pickText = (text: L10n, lang: Lang) =>
  lang === 'hi' ? text.hi : lang === 'hinglish' ? text.hinglish || text.en : text.en;

/** t(), the current language, and helpers. Use this in every public-site component. */
export function useLang() {
  const { t, i18n: inst } = useTranslation();
  const lang: Lang = isLang(inst.language) ? inst.language : 'hi';
  return {
    t,
    lang,
    setLang,
    pick: (text: L10n) => pickText(text, lang),
    /** "yyyy-MM-dd" -> "बुध, 3 दिस॰" / "Wed, 3 Dec" (India time, no time-zone shift) */
    formatDate: (ymd: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) =>
      formatYmd(ymd, lang, opts),
  };
}

/**
 * For components shared with the English-only reception dashboard (e.g. DoctorBrand): useLang() on
 * the public site; English with the given defaults where i18n is not running. Whether i18n runs is
 * fixed for the whole page (see main.tsx), so the hook order never changes between renders.
 */
export function useOptionalLang(): { lang: Lang; t: (key: string, fallback: string) => string } {
  if (!i18n.isInitialized) return { lang: 'en', t: (_key, fallback) => fallback };
  // eslint-disable-next-line react-hooks/rules-of-hooks -- condition is constant for the page's lifetime
  const { lang, t } = useLang();
  return { lang, t: key => t(key) };
}

export const formatYmd =(ymd: string, lang: Lang, opts: Intl.DateTimeFormatOptions) => {
  const [y, m, d] = ymd.split('-').map(Number);
  // Noon UTC keeps the calendar date the same in every time zone
  return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', { ...opts, timeZone: 'UTC' }).format(
    new Date(Date.UTC(y, m - 1, d, 12))
  );
};

export { i18n };
