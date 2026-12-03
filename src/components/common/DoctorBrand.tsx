import React from 'react';
import { Eye } from 'lucide-react';
import { doctorFor } from '../../context/BranchContext';
import { useOptionalLang } from '../../lib/i18n';

interface DoctorBrandProps {
  /** nav: header size; footer: on the dark footer; plain: drawer */
  variant?: 'nav' | 'footer' | 'plain';
  className?: string;
}

/** The site's brand: Dr. Deepa Tewari's name with a small eye mark and her credentials. */
export const DoctorBrand: React.FC<DoctorBrandProps> = ({ variant = 'nav', className = '' }) => {
  const onDark = variant === 'footer';
  // Also used on the English-only reception login, where i18n is not running
  const { lang, t } = useOptionalLang();
  const doctor = doctorFor(lang);
  return (
    <span className={`flex items-center gap-2 min-w-0 ${className}`}>
      <span
        className={`${variant === 'nav' ? 'hidden min-[380px]:flex' : 'flex'} w-8 h-8 lg:w-9 lg:h-9 shrink-0 items-center justify-center rounded-xl ${
          onDark ? 'bg-white/10 text-white' : 'bg-teal-subtle text-teal'
        }`}
        aria-hidden="true"
      >
        <Eye className="w-[18px] h-[18px] lg:w-5 lg:h-5" strokeWidth={2.2} />
      </span>
      <span className="min-w-0 leading-none">
        <span
          className={`block font-display font-bold tracking-tight whitespace-nowrap ${
            variant === 'nav' ? 'text-[16px] sm:text-[17px] lg:text-[19px]' : 'text-[18px]'
          } ${onDark ? 'text-white' : 'text-navy'}`}
        >
          {doctor.name}
        </span>
        <span
          className={`block mt-1 text-[11px] sm:text-[12px] font-medium whitespace-nowrap ${
            onDark ? 'text-white/70' : 'text-ink-muted'
          }`}
        >
          {t('brand.title', 'Eye Surgeon')} · {doctor.credentials}
        </span>
      </span>
    </span>
  );
};
