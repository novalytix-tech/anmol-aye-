import React from 'react';
import { useLang } from '../../lib/i18n';

/** The doctor's social media profiles (open in a new tab) */
const SOCIAL = [
  { key: 'facebook', name: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61596934269792' },
  { key: 'instagram', name: 'Instagram', href: 'https://www.instagram.com/dr.deepatewari/reels/?hl=en' },
  { key: 'x', name: 'X (Twitter)', href: 'https://x.com/DrDeepa_eyesurg' },
  { key: 'youtube', name: 'YouTube', href: 'https://www.youtube.com/@Dr.DeepaTewari' },
] as const;

type SocialKey = (typeof SOCIAL)[number]['key'];

/** Brand marks as local inline SVGs (no extra package, nothing fetched); they take the text colour */
const Glyph: React.FC<{ name: SocialKey }> = ({ name }) => {
  const common = { viewBox: '0 0 24 24', className: 'w-[18px] h-[18px]', 'aria-hidden': true, focusable: false } as const;
  switch (name) {
    case 'facebook':
      return (
        <svg {...common} fill="currentColor">
          <path d="M14 8V6.2c0-.8.2-1.2 1.4-1.2H17V1.2C16.7 1.1 15.6 1 14.4 1 11.8 1 10 2.6 10 5.5V8H7v4h3v11h4V12h3.1l.5-4H14Z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
          <circle cx="12" cy="12" r="4.3" />
          <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'x':
      return (
        <svg {...common} fill="currentColor">
          <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg {...common} fill="currentColor">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
  }
};

/**
 * Round icon links to the doctor's Facebook, Instagram, X and YouTube. Each shows its brand colour on white,
 * and fills with that colour on hover or keyboard focus (index.css: .social-link). 44px touch targets.
 */
export const SocialIcons: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { t } = useLang();
  return (
    <ul className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      {SOCIAL.map(s => (
        <li key={s.key}>
          <a
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('footer.socialAria', { name: s.name })}
            title={s.name}
            className={`social-link social-link--${s.key} grid place-items-center w-11 h-11 rounded-full bg-white border border-line shadow-[0_1px_2px_rgba(16,43,96,0.06)] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2`}
          >
            <Glyph name={s.key} />
          </a>
        </li>
      ))}
    </ul>
  );
};
