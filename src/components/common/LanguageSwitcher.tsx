import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Languages } from 'lucide-react';
import { HTML_LANG, LANGS, LANG_LABEL, useLang, type Lang } from '../../lib/i18n';

interface LanguageSwitcherProps {
  /**
   * nav: small button with a pop-up list (header).
   * menu: full-width segmented control (top of the mobile menu).
   * banner: tiny pills (offer banner, first visit only).
   */
  variant: 'nav' | 'menu' | 'banner';
  className?: string;
  /** Called after a choice (e.g. the banner hides its switch) */
  onChoose?: (lang: Lang) => void;
}

/** हिंदी / Hinglish / English. Each label is written in its own language. */
export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ variant, className = '', onChoose }) => {
  const { t, lang, setLang } = useLang();
  const choose = (l: Lang) => {
    setLang(l);
    onChoose?.(l);
  };

  if (variant === 'nav') return <NavLanguageMenu className={className} lang={lang} choose={choose} t={t} />;

  const labelId = `lang-label-${variant}`;
  const menu = variant === 'menu';
  return (
    <div className={className}>
      <span
        id={labelId}
        className={menu ? 'block text-xs font-semibold uppercase tracking-wider text-steel mb-2' : 'sr-only'}
      >
        {t('lang.choose')}
      </span>
      <div
        role="group"
        aria-labelledby={labelId}
        className={
          menu
            ? 'grid grid-cols-3 gap-1 p-1 rounded-xl bg-steel/10 border border-steel/15'
            : 'inline-flex gap-1'
        }
      >
        {LANGS.map(l => {
          const active = l === lang;
          return (
            <button
              key={l}
              type="button"
              lang={HTML_LANG[l]}
              aria-pressed={active}
              onClick={() => choose(l)}
              className={
                menu
                  ? `px-2 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                      active ? 'bg-teal text-white shadow-sm' : 'text-navy hover:bg-white'
                    }`
                  : `px-2 py-0.5 rounded-md text-[13px] font-semibold leading-6 border transition-colors ${
                      active ? 'bg-teal border-teal text-white' : 'bg-white border-teal/25 text-teal-dark hover:border-teal'
                    }`
              }
            >
              {LANG_LABEL[l]}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/** Header: a button showing the current language; the list opens below it. */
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
        className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-steel/30 text-xs font-semibold text-navy hover:border-teal/50 hover:bg-white/60 transition-colors"
      >
        <Languages className="w-4 h-4 text-teal" aria-hidden="true" />
        <span lang={HTML_LANG[lang]}>{LANG_LABEL[lang]}</span>
        <ChevronDown className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <ul
          id={listId}
          className="absolute right-0 mt-1.5 w-40 py-1 rounded-xl bg-white border border-warm-border shadow-elevated z-50"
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
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-sm text-left hover:bg-surface-light ${
                  l === lang ? 'font-semibold text-teal-dark' : 'text-navy'
                }`}
              >
                {LANG_LABEL[l]}
                {l === lang && <Check className="w-4 h-4 text-teal" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
