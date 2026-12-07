import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

/** useLayoutEffect in the browser; useEffect in the build-time prerender (which runs neither) */
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
import { Phone, ShieldCheck, Sparkles } from 'lucide-react';
import { useClinic, useDoctor } from '../context/BranchContext';
import { DOCTOR } from '../data/clinicData';
import { useLang } from '../lib/i18n';
import { offerCampaign, offerPeriod, offerUpcoming, periodText, useCampaigns } from '../lib/campaigns';
import { scrollToSection } from '../lib/scroll';
import type { Campaign } from '../types';
import { BranchSelector } from './common/BranchSelector';
import {
  ArrowRightIcon,
  CalendarIcon,
  GiftIcon,
  PersonSilhouette,
  PinIcon,
} from './common/WireIcons';
import { WhatsAppIcon } from './common/WhatsAppIcon';

const scrollToBooking = (e: React.MouseEvent) => scrollToSection('appointment', e);

/** Portrait cutout size (DOCTOR.photo) */
const PHOTO = { w: 900, h: 1195 };
/** Desktop portrait: share of the hero's height, centre as a share of its width, smallest height */
const DESKTOP = { heightShare: 0.92, centreX: 0.72, minHeight: 480 };
/** How far the photo's bottom goes behind the offer strip's top edge */
const STRIP_TUCK = 24;

type Box = { left: number; top: number; width: number; height: number };

/**
 * Desktop portrait box (section coordinates). The hero runs from just below the header to 24px behind the
 * offer strip's top edge (or to its own bottom without a strip); the photo is 92% of that tall, bottom-aligned,
 * centred at 72% of the width. It never overlaps the text column: first it shifts right, then it shrinks
 * just enough to fit, but never below 480px tall (past that it stays clear of the text and the section
 * clips its right edge).
 */
const desktopPortraitBox = (section: DOMRect, grid: DOMRect, textCol: DOMRect, strip: boolean): Box => {
  const W = section.width;
  const bottom = strip ? grid.bottom - section.top + STRIP_TUCK : section.height;
  const ratio = PHOTO.w / PHOTO.h;
  const minLeft = textCol.right - section.left;

  let height = bottom * DESKTOP.heightShare;
  let width = height * ratio;
  let left = Math.max(W * DESKTOP.centreX - width / 2, minLeft);
  if (left + width > W) {
    height = Math.max(DESKTOP.minHeight, Math.min(height, (W - minLeft) / ratio));
    width = height * ratio;
    left = Math.max(W - width, minLeft);
  }
  return { left: Math.round(left), top: Math.round(bottom - height), width: Math.round(width), height: Math.round(height) };
};

const HERO_CIRCLE =
  'shrink-0 grid place-items-center rounded-full border-2 transition-all ' +
  'w-[52px] h-[52px] sm:w-[58px] sm:h-[58px] lg:w-[62px] lg:h-[62px]';

export const Hero: React.FC = () => {
  const { t, lang, formatDate } = useLang();
  const clinic = useClinic();
  const doctor = useDoctor();
  const offer = offerCampaign(useCampaigns());
  const offerDates = offer ? offerPeriod(offer) : null;
  const offerPeriodLabel =
    offerDates && offerDates.start && offerDates.end
      ? periodText(t, formatDate, offerDates.start, offerDates.end).card
      : null;
  const hindi = lang === 'hi';
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const textColRef = useRef<HTMLDivElement>(null);
  const [portrait, setPortrait] = useState<Box | null>(null);
  const hasStrip = !!offer;

  // Desktop portrait box: depends on the hero's size, so it is recomputed when that changes
  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    const grid = gridRef.current;
    const textCol = textColRef.current;
    if (!doctor.photo || !section || !grid || !textCol) return;
    const desktop = window.matchMedia('(min-width: 1024px)');
    const update = () => {
      if (!desktop.matches) return setPortrait(null);
      const next = desktopPortraitBox(section.getBoundingClientRect(), grid.getBoundingClientRect(), textCol.getBoundingClientRect(), hasStrip);
      setPortrait(prev =>
        prev && prev.left === next.left && prev.top === next.top && prev.width === next.width && prev.height === next.height ? prev : next
      );
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(section);
    ro.observe(grid);
    desktop.addEventListener('change', update);
    return () => {
      ro.disconnect();
      desktop.removeEventListener('change', update);
    };
  }, [doctor.photo, hasStrip]);

  useEffect(() => {
    const el = sectionRef.current;
    const root = document.documentElement;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([entry]) => {
      root.classList.toggle('hero-passed', !entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      root.classList.remove('hero-passed');
    };
  }, []);

  const whatsappUrl = `https://wa.me/${clinic.whatsappNumber}?text=${encodeURIComponent(
    t('nav.whatsappInquiry', { clinic: clinic.name, doctor: doctor.name })
  )}`;

  return (
    <section ref={sectionRef} id="hero" aria-labelledby="hero-heading" className="relative bg-page overflow-x-clip">
      {/* Desktop background visual */}
      <div className="hero-bg-desktop hidden lg:block absolute inset-0" aria-hidden="true" />
      {/* Desktop portrait: straight on the background, behind the text (z-2) and the offer strip (z-3) */}
      {doctor.photo && portrait && (
        <img
          src={doctor.photo}
          alt={DOCTOR.photoAlt}
          width={PHOTO.w}
          height={PHOTO.h}
          fetchPriority="high"
          decoding="async"
          className="hidden lg:block absolute z-[1] max-w-none object-contain object-bottom pointer-events-none select-none"
          style={portrait}
        />
      )}
      <div className="relative max-w-[1440px] mx-auto">
        <div ref={gridRef} className="relative px-4 pt-4 lg:grid lg:grid-cols-2 lg:px-12 xl:px-[72px] lg:pt-10 lg:min-h-[540px] xl:min-h-[600px]">
          {/* Left column (full width on mobile) */}
          <div ref={textColRef} className="relative z-[2] pb-6 lg:pb-12 lg:pt-2">
            <BranchSelector variant="hero" />
            <p className="flex items-start gap-2 mt-2.5 px-1 text-[14.5px] sm:text-[15px] font-medium text-[#26364D]" style={{ lineHeight: 1.4 }}>
              <PinIcon size={18} className="shrink-0 mt-0.5 text-[#0866E9]" />
              <span key={clinic.id}>{clinic.shortAddress}</span>
            </p>

            {/* Mobile doctor portrait & eye background */}
            <HeroVisual photo={doctor.photo} photoAlt={DOCTOR.photoAlt} layout="mobile" />

            <div className="text-center px-1 mt-2 lg:text-left lg:p-0 lg:mt-6">
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 mb-3">
                {offerPeriodLabel && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF9E5] border border-[#F2CE63] text-[#102B60] text-[12px] sm:text-[13px] font-bold shadow-[0_2px_10px_rgba(245,180,0,0.20)]">
                    <Sparkles className="w-3.5 h-3.5 text-[#D99B00] shrink-0" aria-hidden="true" />
                    <span>{t('hero.badges.freeCheckup', { range: offerPeriodLabel })}</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF3FF] border border-[#C5DAF7] text-[#102B60] text-[12px] sm:text-[13px] font-bold">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0866E9] shrink-0" aria-hidden="true" />
                  <span>{t('hero.badges.expertCare')}</span>
                </span>
              </div>
              <h1
                id="hero-heading"
                className={
                  hindi
                    ? 'font-sans font-bold text-[32px] min-[390px]:text-[36px] sm:text-[42px] text-[#102B60] lg:text-[48px] xl:text-[56px]'
                    : 'font-serif font-normal text-[32px] min-[390px]:text-[36px] sm:text-[42px] text-[#102B60] lg:text-[50px] xl:text-[58px]'
                }
                style={{ lineHeight: hindi ? 1.3 : 1.08 }}
              >
                {doctor.name}
              </h1>
              <p className="mt-1.5 text-[18px] sm:text-[21px] font-semibold text-[#174A91] lg:mt-2.5 lg:text-[24px]" style={{ lineHeight: 1.35 }}>
                {doctor.credentials} • {t('hero.role')}
              </p>
              <div className="w-24 h-1 bg-[#FFD23F] rounded-full my-4 mx-auto lg:my-5 lg:mx-0" aria-hidden="true" />
              <p className="text-[16px] sm:text-[17px] text-[#26364D] lg:text-[18px] lg:max-w-[540px]" style={{ lineHeight: 1.6 }}>
                {t('hero.description')}
              </p>

              {/* CTA row: comfortable tap targets on mobile & desktop */}
              <div className="flex flex-wrap min-[350px]:flex-nowrap items-center gap-2.5 sm:gap-3.5 mt-6 lg:mt-8">
                <a
                  href="#appointment"
                  onClick={scrollToBooking}
                  className="btn-book-glow flex-1 lg:flex-none min-w-0 min-h-[52px] lg:h-[60px] px-4 lg:px-8 rounded-full bg-[#0866E9] hover:bg-[#0758C7] text-white text-[15.5px] sm:text-[17px] lg:text-[19px] font-semibold inline-flex items-center justify-center gap-2 sm:gap-3"
                >
                  <CalendarIcon size={20} dots strokeWidth={1.8} className="shrink-0 text-white sm:w-[22px] sm:h-[22px]" />
                  <span className="text-center text-white sm:whitespace-nowrap" style={{ lineHeight: 1.2 }}>
                    {t('nav.bookAppointment')}
                  </span>
                  <ArrowRightIcon size={20} className="shrink-0 text-white hidden sm:block" />
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t('nav.chatWhatsApp')}
                  title={t('nav.chatWhatsApp')}
                  className={`${HERO_CIRCLE} icon-wa-badge max-lg:!hidden border-[#25D366] text-white anim-wa-glow`}
                >
                  <WhatsAppIcon variant="current" className="w-[26px] h-[26px] sm:w-[28px] sm:h-[28px] text-white" />
                </a>
                <a
                  href={`tel:${clinic.phones[0].raw}`}
                  aria-label={t('hero.call')}
                  title={t('hero.call')}
                  className={`${HERO_CIRCLE} icon-phone-badge border-[#8B5E3C] text-white`}
                >
                  <Phone className="w-6 h-6 text-white anim-call-shake" strokeWidth={2} aria-hidden="true" />
                </a>
              </div>
            </div>

            {offer && <OfferCard campaign={offer} className="lg:hidden mt-6" />}
          </div>

          {/* Desktop placeholder arch, only until DOCTOR.photo is set (the photo itself is placed above) */}
          {!doctor.photo && <HeroVisual photo={null} photoAlt="" layout="desktop" />}
        </div>

        {offer && <OfferStrip campaign={offer} />}
      </div>
    </section>
  );
};

/** Mobile portrait: its lower part fades out, so it melts into the page with the background below */
const PHOTO_FADE: React.CSSProperties = {
  WebkitMaskImage: 'linear-gradient(to bottom, #000 70%, transparent 100%)',
  maskImage: 'linear-gradient(to bottom, #000 70%, transparent 100%)',
};

const HeroVisual: React.FC<{ photo: string | null; photoAlt: string; layout: 'mobile' | 'desktop' }> = ({
  photo,
  photoAlt,
  layout,
}) => {
  const mobile = layout === 'mobile';
  return (
    <div
      className={
        mobile
          ? `lg:hidden relative ${photo ? 'h-[300px]' : 'h-[280px] sm:h-[310px]'} -mx-4 mt-2 overflow-hidden`
          : 'hidden lg:block absolute right-0 top-0 bottom-0 w-[56%] overflow-hidden'
      }
    >
      {mobile && (
        <div
          className="hero-bg-mobile absolute -top-6 left-1/2 -ml-[249px] w-[560px] h-[466px] bg-no-repeat bg-[length:100%_100%]"
          aria-hidden="true"
        />
      )}
      {photo ? (
        // Transparent cutout, no frame: contain keeps it whole (never stretched, head never cropped)
        <img
          src={photo}
          alt={photoAlt}
          width={PHOTO.w}
          height={PHOTO.h}
          fetchPriority="high"
          className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[300px] w-auto max-w-none object-contain object-bottom"
          style={PHOTO_FADE}
        />
      ) : (
        <div
          className={`absolute bottom-0 overflow-hidden shadow-card bg-[linear-gradient(180deg,#EAF3FF,#DCEAFF)] border border-line ${
            mobile
              ? 'left-1/2 -translate-x-1/2 w-[196px] h-[256px] sm:w-[216px] sm:h-[282px] rounded-t-[110px]'
              : 'right-[56px] w-[280px] h-[430px] rounded-t-[145px] xl:right-[110px] xl:w-[340px] xl:h-[510px] xl:rounded-t-[170px]'
          }`}
        >
          <PersonSilhouette
            className={`absolute left-1/2 bottom-[-6px] -translate-x-1/2 h-auto max-w-none ${
              mobile ? 'w-[186px]' : 'w-[260px] xl:w-[310px]'
            }`}
          />
        </div>
      )}
      {mobile && <div className="absolute inset-x-0 bottom-0 h-[56px] bg-gradient-to-b from-transparent to-page" aria-hidden="true" />}
    </div>
  );
};

const useStartChip = (campaign: Campaign) => {
  const { t, lang, formatDate } = useLang();
  if (!offerUpcoming(campaign) || !campaign.offerStart) return null;
  return t('offer.from', { date: formatDate(campaign.offerStart, { day: 'numeric', month: lang === 'hi' ? 'long' : 'short' }) });
};

const STARTS_CHIP = 'inline-block mb-1.5 px-2.5 py-0.5 rounded-full bg-[#EAF3FF] border border-[#C5DAF7] text-[#0758C7] text-[13px] font-semibold';
const OFFER_BG = 'offer-highlight-banner';

const BANNER_CONFETTI = [
  { left: '5%',  w: 6, h: 4, color: '#FFD23F', dur: '6.2s', delay: '-1.4s', drift: '10px',  rot: '170deg', opacity: 0.78 },
  { left: '14%', w: 4, h: 4, color: '#93C5FD', dur: '7.4s', delay: '-4.2s', drift: '-8px',  rot: '140deg', opacity: 0.65, round: true },
  { left: '25%', w: 5, h: 8, color: '#F5B400', dur: '6.8s', delay: '-2.6s', drift: '12px',  rot: '210deg', opacity: 0.65 },
  { left: '38%', w: 5, h: 5, color: '#BFDBFE', dur: '7.8s', delay: '-5.1s', drift: '-10px', rot: '160deg', opacity: 0.55, round: true },
  { left: '52%', w: 6, h: 4, color: '#FFD23F', dur: '6.5s', delay: '-0.9s', drift: '8px',   rot: '200deg', opacity: 0.62 },
  { left: '66%', w: 4, h: 7, color: '#93C5FD', dur: '7.2s', delay: '-3.4s', drift: '-12px', rot: '185deg', opacity: 0.55 },
  { left: '78%', w: 5, h: 5, color: '#F5B400', dur: '6.4s', delay: '-5.6s', drift: '10px',  rot: '230deg', opacity: 0.75, round: true },
  { left: '88%', w: 6, h: 4, color: '#FFD23F', dur: '7.0s', delay: '-2.0s', drift: '-10px', rot: '195deg', opacity: 0.78 },
  { left: '95%', w: 4, h: 4, color: '#93C5FD', dur: '6.6s', delay: '-4.8s', drift: '-8px',  rot: '150deg', opacity: 0.6, round: true },
];

const SPARKLES = [
  { className: '-top-1 -left-1.5 w-3.5 h-3.5', delay: '0s' },
  { className: '-top-1.5 -right-1 w-4 h-4', delay: '0.8s' },
  { className: 'bottom-0 -left-2 w-3 h-3', delay: '1.5s' },
  { className: '-bottom-1 -right-1.5 w-3.5 h-3.5', delay: '2.1s' },
];

const OfferBannerConfetti: React.FC = () => (
  <div className="offer-banner-confetti" aria-hidden="true">
    {BANNER_CONFETTI.map((p, idx) => (
      <span
        key={idx}
        className="banner-confetti-piece"
        style={
          {
            left: p.left,
            width: `${p.w}px`,
            height: `${p.h}px`,
            backgroundColor: p.color,
            borderRadius: p.round ? '9999px' : '2px',
            '--bc-dur': p.dur,
            '--bc-delay': p.delay,
            '--bc-drift': p.drift,
            '--bc-rot': p.rot,
            '--bc-opacity': String(p.opacity),
          } as React.CSSProperties
        }
      />
    ))}
  </div>
);

const OfferGiftWithSparkles: React.FC<{ size: number }> = ({ size }) => (
  <div className="relative z-[1] shrink-0">
    {SPARKLES.map((s, i) => (
      <svg
        key={i}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className={`offer-sparkle ${s.className}`}
        style={{ '--s-delay': s.delay } as React.CSSProperties}
      >
        <path d="M12 1L14.4 9.6L23 12L14.4 14.4L12 23L9.6 14.4L1 12L9.6 9.6L12 1Z" />
      </svg>
    ))}
    <GiftIcon size={size} className="relative z-[1] shrink-0" />
  </div>
);

const OfferCard: React.FC<{ campaign: Campaign; className?: string }> = ({ campaign, className = '' }) => {
  const { t, formatDate } = useLang();
  const { start, end } = offerPeriod(campaign);
  const period = periodText(t, formatDate, start, end);
  const chip = useStartChip(campaign);
  return (
    <aside aria-label={t('offer.label')} className={`flex flex-col min-[380px]:flex-row items-start min-[380px]:items-center gap-3.5 p-4 rounded-2xl ${OFFER_BG} ${className}`}>
      <OfferBannerConfetti />
      <OfferGiftWithSparkles size={58} />
      <div className="relative z-[1] hidden min-[380px]:block w-px self-stretch bg-[#E5C158]" aria-hidden="true" />
      <div className="relative z-[1] min-w-0">
        {chip && <span className={STARTS_CHIP}>{chip}</span>}
        <p className="text-[#0758C7] font-bold text-lg sm:text-xl" style={{ lineHeight: 1.25 }}>
          {period.strip}
        </p>
        <p className="text-[#102B60] font-semibold text-[15px] mt-0.5" style={{ lineHeight: 1.4 }}>
          {t('hero.offer.line')}
        </p>
        <p className="free-offer-pill inline-block mt-2 bg-[#FFD23F] border border-[#E5B82E] text-[#102B60] font-extrabold text-lg sm:text-xl px-4 py-1.5 rounded-full shadow-[0_4px_14px_rgba(245,180,0,0.30)]" style={{ lineHeight: 1.25 }}>
          <span className="relative z-[1]">{t('hero.offer.free')}</span>
        </p>
      </div>
    </aside>
  );
};

const OfferStrip: React.FC<{ campaign: Campaign }> = ({ campaign }) => {
  const { t, formatDate } = useLang();
  const { start, end } = offerPeriod(campaign);
  const period = periodText(t, formatDate, start, end);
  const chip = useStartChip(campaign);
  return (
    <aside
      aria-label={t('offer.label')}
      className={`hidden lg:flex items-center gap-6 mx-9 mb-7 px-7 py-5 rounded-3xl relative z-[3] ${OFFER_BG}`}
    >
      <OfferBannerConfetti />
      <OfferGiftWithSparkles size={72} />
      <p className="relative z-[1] hidden xl:block shrink-0 text-[#102B60] font-bold text-[26px] min-[1440px]:text-[32px]" style={{ lineHeight: 1.1 }}>
        {t('hero.offer.lead')}
      </p>
      <div className="relative z-[1] w-px self-stretch bg-[#E5C158]" aria-hidden="true" />
      <div className="relative z-[1] flex-1 min-w-0">
        {chip && <span className={STARTS_CHIP}>{chip}</span>}
        <p className="text-[#0758C7] font-bold text-2xl" style={{ lineHeight: 1.25 }}>
          {period.strip}
        </p>
        <p className="text-[#26364D] font-medium text-base mt-0.5" style={{ lineHeight: 1.4 }}>
          {t('hero.offer.line')}
        </p>
      </div>
      <div className="relative z-[1] free-offer-pill shrink-0 bg-[#FFD23F] border border-[#E5B82E] rounded-2xl px-6 py-3 text-center shadow-[0_4px_14px_rgba(245,180,0,0.30)]">
        <p className="relative z-[1] text-[#102B60] font-extrabold text-2xl xl:text-[28px]" style={{ lineHeight: 1.2 }}>
          {t('hero.offer.free')}
        </p>
      </div>
      <a
        href="#appointment"
        onClick={scrollToBooking}
        className="relative z-[1] btn-book-glow shrink-0 h-[52px] px-6 rounded-full bg-[#0866E9] hover:bg-[#0758C7] text-white font-semibold text-[17px] inline-flex items-center gap-2"
      >
        <span>{t('offer.bookNow')}</span>
        <ArrowRightIcon size={20} className="text-white" />
      </a>
    </aside>
  );
};
