import React from 'react';

/**
 * Icons and illustrations from the wireframes (wireframes/source/mockup.html), copied as drawn.
 * All are decorative (aria-hidden); the control around them carries the label.
 */

type IconProps = { size?: number; className?: string };
const hidden = { 'aria-hidden': true, focusable: false } as const;

/** Brand mark: outlined eye with a blue iris */
export const EyeLogo: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 54 34" className={className} {...hidden}>
    <path d="M2 17C10 5 20 2 27 2s17 3 25 15C44 29 34 32 27 32S10 29 2 17Z" fill="none" stroke="#0866E9" strokeWidth="3.2" />
    <circle cx="27" cy="17" r="9.5" fill="#0866E9" />
    <circle cx="27" cy="17" r="4.2" fill="#FFFFFF" />
    <circle cx="24" cy="14" r="2" fill="#fff" />
  </svg>
);

export const PersonIcon: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} {...hidden}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
  </svg>
);

export const ChevronDownIcon: React.FC<IconProps> = ({ size = 12, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" className={className} {...hidden}>
    <path d="M6 9l6 6 6-6" />
  </svg>
);

/** Calendar; `dots` adds the date grid used on the large hero button */
export const CalendarIcon: React.FC<IconProps & { dots?: boolean; strokeWidth?: number }> = ({
  size = 18,
  className,
  dots = false,
  strokeWidth = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} className={className} {...hidden}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
    {dots && <path d="M7.5 14h1M11.5 14h1M15.5 14h1M7.5 17h1M11.5 17h1" strokeLinecap="round" />}
  </svg>
);

const WA_RING =
  'M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.6c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6Z';
const WA_PHONE =
  'm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.7 3.7 0 0 0-1.1 2.7 6.5 6.5 0 0 0 1.4 3.4 14.6 14.6 0 0 0 5.6 5c2.1.9 2.9 1 4 .8.6-.1 1.9-.8 2.2-1.6.3-.8.3-1.4.2-1.6l-.3-.2Z';

/** WhatsApp logo in WhatsApp green (#25D366); `outline` draws only the speech bubble */
export const WhatsAppGlyph: React.FC<IconProps & { color?: string; outline?: boolean }> = ({
  size = 22,
  className,
  color = '#25D366',
  outline = false,
}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" className={className} {...hidden}>
    <path fill={color} d={outline ? WA_RING : WA_RING + WA_PHONE} />
  </svg>
);

/** Header menu icon (mockup .burger), phones and tablets only */
export const BurgerIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg width="26" height="20" viewBox="0 0 26 20" className={className} {...hidden}>
    <path d="M1 2h24M1 10h24M1 18h24" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

/** Filled map pin (branch toggle, address line) */
export const PinIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} {...hidden}>
    <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
  </svg>
);

export const ArrowRightIcon: React.FC<IconProps & { strokeWidth?: number }> = ({ size = 20, className, strokeWidth = 2.2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} className={className} {...hidden}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" className={className} {...hidden}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" className={className} {...hidden}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

/** Outlined eye (heading of the cataract section in the campaign card) */
export const EyeOutlineIcon: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} {...hidden}>
    <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

/** Gift box with sparks (offer card, campaign card): blue box, yellow ribbon */
export const GiftIcon: React.FC<IconProps> = ({ size = 64, className }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" className={className} {...hidden}>
    <g stroke="#F5B400" strokeWidth="2.4" strokeLinecap="round">
      <path d="M6 14l5 3M4 28h6M10 40l5-2M56 12l-4 4M60 26h-5" />
    </g>
    <rect x="12" y="30" width="40" height="28" rx="3" fill="#3D7BF2" />
    <rect x="9" y="22" width="46" height="11" rx="3" fill="#6A9BFA" />
    <rect x="28" y="22" width="8" height="36" fill="#FFC21A" />
    <path d="M32 22c-6-12-18-12-17-4 1 6 11 5 17 4Zm0 0c6-12 18-12 17-4-1 6-11 5-17 4Z" fill="none" stroke="#FFC21A" strokeWidth="4" />
  </svg>
);

/* ---- Mobile tab bar (white on blue) ---- */

export const TabHomeIcon: React.FC = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" {...hidden}>
    <path d="M12 3 2 11.5h3V21h5.5v-6h3v6H19v-9.5h3Z" />
  </svg>
);

export const TabPinIcon: React.FC = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...hidden}>
    <path d="M12 22s7-8 7-13a7 7 0 0 0-14 0c0 5 7 13 7 13Z" />
    <circle cx="12" cy="9" r="2.5" />
  </svg>
);

export const TabMenuIcon: React.FC = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...hidden}>
    <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
  </svg>
);

/** Placeholder figure inside the photo arch until DOCTOR.photo is set */
export const PersonSilhouette: React.FC<{ className?: string }> = ({ className }) => (
  <svg width="230" height="250" viewBox="0 0 230 250" className={className} {...hidden}>
    <circle cx="115" cy="78" r="50" fill="#C5D3EE" />
    <path d="M10 250c4-70 46-110 105-110s101 40 105 110Z" fill="#C5D3EE" />
    <path d="M80 150l35 60 35-60" fill="none" stroke="#DCE5F7" strokeWidth="10" />
  </svg>
);

/** Yellow dots and dashes on the campaign card's blue panel */
export const CardSparkles: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 400 200" preserveAspectRatio="none" className={className} {...hidden}>
    <g fill="#FFD23F">
      <circle cx="30" cy="60" r="3" />
      <circle cx="80" cy="150" r="2" />
      <circle cx="350" cy="50" r="3" />
      <circle cx="370" cy="140" r="2" />
      <circle cx="300" cy="180" r="2.5" />
      <circle cx="110" cy="30" r="2" />
    </g>
    <g stroke="#FFD23F" strokeWidth="2" strokeLinecap="round">
      <path d="M50 110l8-4M330 100l9 3M260 30l3-7M140 175l-6 5" />
    </g>
  </svg>
);
