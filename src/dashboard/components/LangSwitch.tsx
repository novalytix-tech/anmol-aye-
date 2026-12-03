import React from 'react';
import { LANG_SHORT, LANGS } from '../../lib/i18n';
import { useRT } from '../i18n';

/**
 * EN / हिंदी / Hinglish segmented switch for the reception portal (login card, header, phone menu).
 * Switching is instant: no reload, and the dashboard keeps its date, clinic, filters and open dialogs.
 */
export const LangSwitch: React.FC<{ className?: string; fullWidth?: boolean }> = ({ className = '', fullWidth }) => {
  const { t, lang, setLang } = useRT();
  return (
    <div
      role="group"
      aria-label={t('lang.label')}
      className={`p-0.5 rounded-lg bg-page border border-line ${fullWidth ? 'grid grid-cols-3' : 'inline-flex'} ${className}`}
    >
      {LANGS.map(l => (
        <button
          key={l}
          type="button"
          lang={l === 'hi' ? 'hi' : 'en'}
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
          className={`min-h-[34px] px-2.5 rounded-md text-[13px] font-semibold whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue/40 ${
            lang === l ? 'bg-blue text-white shadow-sm' : 'text-ink hover:bg-white'
          }`}
        >
          {LANG_SHORT[l]}
        </button>
      ))}
    </div>
  );
};
