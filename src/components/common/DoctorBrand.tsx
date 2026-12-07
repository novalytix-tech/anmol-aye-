import React from 'react';
import { DOCTOR } from '../../data/clinicData';

interface DoctorBrandProps {
  /** nav: compact header lockup; plain: drawer, footer, dashboard login */
  variant?: 'nav' | 'plain';
  className?: string;
}

/**
 * The site's mark: circular portrait of Dr. Deepa Tewari, her name in DM Serif Display and her degrees.
 */
export const DoctorBrand: React.FC<DoctorBrandProps> = ({ variant = 'nav', className = '' }) => {
  const nav = variant === 'nav';
  return (
    <span className={`flex items-center min-w-0 ${nav ? 'gap-2 min-[390px]:gap-2.5 xl:gap-3' : 'gap-2.5'} ${className}`}>
      <span
        className={`shrink-0 relative overflow-hidden rounded-full border-2 border-[#C5DAF7] bg-[#EAF3FF] shadow-[0_2px_8px_rgba(8,102,233,0.14)] ${
          nav
            ? 'w-9 h-9 min-[390px]:w-10 min-[390px]:h-10 lg:w-11 lg:h-11 xl:w-12 xl:h-12'
            : 'w-11 h-11'
        }`}
      >
        {DOCTOR.photo && (
          <img
            src={DOCTOR.photo}
            alt=""
            aria-hidden="true"
            width={48}
            height={48}
            decoding="async"
            className="w-full h-full object-cover object-top scale-[1.55] origin-[50%_10%]"
          />
        )}
      </span>
      <span className="min-w-0">
        <span
          lang="en"
          style={{ lineHeight: 1.08 }}
          className={`block font-serif text-navy whitespace-nowrap ${
            nav ? 'text-[15px] min-[390px]:text-[17px] sm:text-[19px] lg:text-[22px] xl:text-[26px]' : 'text-[19px]'
          }`}
        >
          {DOCTOR.name}
        </span>
        <span
          className={`block font-semibold text-muted tracking-[0.2px] whitespace-nowrap ${
            nav ? 'text-[11px] min-[390px]:text-xs lg:text-[13px] xl:text-[14px]' : 'text-xs'
          }`}
        >
          {DOCTOR.qualifications.join(', ')}
        </span>
      </span>
    </span>
  );
};
