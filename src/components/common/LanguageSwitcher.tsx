import React, { useEffect, useId, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { HTML_LANG, LANGS, LANG_LABEL, LANG_SHORT, useLang, type Lang } from '../../lib/i18n';
import { ChevronDownIcon } from './WireIcons';
import { HEADER_PILL } from './pill';

interface LanguageSwitcherProps {
  /**
   * nav: the header pill ("हिंदी ⌄" / "EN ⌄") with a list below it.
   * menu: full-width segmented control (top of the menu).
   */
  variant: 'nav' | 'menu';
  className?: string;
}

/** हिंदी / Hinglish / English. Each label is written in its own language. */
export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ variant, className = '' }) => {
  const { t, lang, setLang } = useLang();

  if (variant === 'nav') return <NavLanguageMenu className={className} lang={lang} choose={setLang} t={t} />;

  const labelId = 'lang-label-menu';
  return (
    <div className={className}>
      <span id={labelId} className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
        {t('lang.choose')}
      </span>
      <div role="group" aria-labelledby={labelId} className="grid grid-cols-3 gap-1 p-1 rounded-full bg-white border border-line">
        {LANGS.map(l => {
          const active = l === lang;
          return (
            <button
              key={l}
              type="button"
              lang={HTML_LANG[l]}
              aria-pressed={active}
              onClick={() => setLang(l)}
              className={`px-2 py-2 rounded-full text-sm font-semibold transition-colors ${
                active ? 'bg-blue text-white' : 'text-ink hover:bg-page'
              }`}
            >
              {LANG_LABEL[l]}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/** Header: a pill showing the current language; the full list opens below it. */
const NavLanguageMenu: React.FC<{
  className: string;
  lang: Lang;
  choose: (l: Lang) => void;
  t: ReturnType<typeof useLang>['t'];
}> = ({ className, lang, choose, t }) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  // Close on outside click and Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={t('lang.current', { name: LANG_LABEL[lang] })}
        title={t('lang.choose')}
        onClick={() => setOpen(o => !o)}
        className={HEADER_PILL}
      >
        <span lang={HTML_LANG[lang]}>{LANG_SHORT[lang]}</span>
        <ChevronDownIcon size={13} className={`text-[#174A91] transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul
          id={listId}
          className="absolute right-0 mt-1.5 w-40 py-1 rounded-2xl bg-white border border-[#D7E4F5] shadow-elevated z-50"
        >
          {LANGS.map(l => (
            <li key={l}>
              <button
                type="button"
                lang={HTML_LANG[l]}
                aria-pressed={l === lang}
                onClick={() => {
                  choose(l);
                  setOpen(false);
                  buttonRef.current?.focus();
                }}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2 text-[15px] text-left hover:bg-[#F5F9FF] ${
                  l === lang ? 'font-semibold text-[#0866E9]' : 'text-[#102B60]'
                }`}
              >
                {LANG_LABEL[l]}
                {l === lang && <Check className="w-4 h-4 text-[#0866E9]" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
