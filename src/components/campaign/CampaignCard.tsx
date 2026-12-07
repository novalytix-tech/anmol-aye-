import React, { useEffect, useId, useRef, useState } from 'react';
import { Trans } from 'react-i18next';
import { doctorFor } from '../../context/BranchContext';
import {
  campaignText,
  offerCampaign,
  offerPeriod,
  periodText,
  popupCampaign,
  sessionFlag,
  splitBody,
  useCampaigns,
} from '../../lib/campaigns';
import {
  formatYmd,
  i18n as i18nInstance,
  LANG_SHORT,
  loadLanguage,
  useLang,
  type Lang,
} from '../../lib/i18n';
import { navigate } from '../../lib/router';
import { ArrowRightIcon, CardSparkles, CheckIcon, CloseIcon, EyeOutlineIcon, GiftIcon } from '../common/WireIcons';

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
const DISMISSED_KEY = 'aec-campaign-card-dismissed';
const DELAY_MS = 1000;
const LANGS = Object.keys(LANG_SHORT) as Lang[];

interface ConfettiSpec {
  left: string;
  w: number;
  h: number;
  color: string;
  dur: string;
  delay: string;
  drift: string;
  rot: string;
  opacity: number;
  round?: boolean;
}

const CONFETTI: ConfettiSpec[] = [
  { left: '6%',  w: 6, h: 9,  color: '#FFD23F', dur: '6.8s', delay: '-1.2s', drift: '12px',  rot: '190deg', opacity: 0.85 },
  { left: '12%', w: 5, h: 5,  color: '#FFE68A', dur: '7.6s', delay: '-4.4s', drift: '-10px', rot: '140deg', opacity: 0.7, round: true },
  { left: '18%', w: 7, h: 4,  color: '#FFFFFF', dur: '8.2s', delay: '-2.8s', drift: '14px',  rot: '240deg', opacity: 0.55 },
  { left: '24%', w: 5, h: 8,  color: '#FFD23F', dur: '6.4s', delay: '-5.1s', drift: '-12px', rot: '210deg', opacity: 0.78 },
  { left: '31%', w: 4, h: 4,  color: '#93C5FD', dur: '7.9s', delay: '-0.8s', drift: '8px',   rot: '160deg', opacity: 0.5, round: true },
  { left: '42%', w: 5, h: 8,  color: '#FFD23F', dur: '8.8s', delay: '-3.6s', drift: '10px',  rot: '175deg', opacity: 0.45 },
  { left: '58%', w: 4, h: 4,  color: '#FFFFFF', dur: '8.5s', delay: '-6.0s', drift: '-9px',  rot: '150deg', opacity: 0.45, round: true },
  { left: '70%', w: 6, h: 9,  color: '#FFD23F', dur: '6.6s', delay: '-2.1s', drift: '-14px', rot: '220deg', opacity: 0.82 },
  { left: '77%', w: 5, h: 5,  color: '#BFDBFE', dur: '7.4s', delay: '-4.9s', drift: '11px',  rot: '180deg', opacity: 0.6, round: true },
  { left: '83%', w: 7, h: 4,  color: '#F5B400', dur: '6.9s', delay: '-1.6s', drift: '-10px', rot: '260deg', opacity: 0.85 },
  { left: '89%', w: 5, h: 8,  color: '#FFFFFF', dur: '7.8s', delay: '-5.7s', drift: '12px',  rot: '195deg', opacity: 0.58 },
  { left: '94%', w: 6, h: 6,  color: '#FFD23F', dur: '6.2s', delay: '-3.3s', drift: '-12px', rot: '215deg', opacity: 0.8, round: true },
];

/**
 * Campaign card: preserves the two-panel modal structure (blue header/left band + white scrollable
 * body + sticky footer) with compact height, Hindi default language, festive confetti sprinkle,
 * glowing gift box, high-contrast text, and responsive mobile scrolling.
 */
export const CampaignCard: React.FC = () => {
  const campaigns = useCampaigns();
  const offer = offerCampaign(campaigns);
  const popup = popupCampaign(campaigns);
  const any = campaigns.length > 0;
  const { setLang } = useLang();
  const [cardLang, setCardLang] = useState<Lang>('hi');
  const doctor = doctorFor(cardLang);
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  const chooseLang = (next: Lang) => {
    loadLanguage(next)
      .then(() => {
        setCardLang(next);
        setLang(next);
      })
      .catch(() => {
        // Offline or bundle failed to load: stay on current language cleanly
      });
  };

  const tCard = i18nInstance.getFixedT(cardLang);
  const formatCardDate = (ymd: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) =>
    formatYmd(ymd, cardLang, opts);

  const dismiss = () => {
    sessionFlag.set(DISMISSED_KEY);
    setOpen(false);
  };

  useEffect(() => {
    if (!any || window.location.pathname.startsWith('/dashboard') || sessionFlag.get(DISMISSED_KEY)) return;
    const timer = window.setTimeout(() => setOpen(true), DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [any]);

  // Focus trap, Escape, scroll lock, focus restore
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        dismiss();
        return;
      }
      if (e.key !== 'Tab' || !panel) return;
      const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (!panel.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      if (previous && document.contains(previous)) previous.focus();
    };
  }, [open]);

  if (!open || (!offer && !popup)) return null;

  const book = () => {
    dismiss();
    // Works from any page: goes home and scrolls to the booking form
    window.setTimeout(() => navigate('home', 'appointment'), 50);
  };

  const period = offer ? offerPeriod(offer) : { start: popup!.startDate, end: popup!.endDate };
  const dates = period.start && period.end ? periodText(tCard, formatCardDate, period.start, period.end) : null;

  const popupText = popup ? campaignText(popup, cardLang) : null;
  const chips = popupText ? splitBody(popupText.body).items : [];
  const cta = offer ? tCard('campaignCard.cta') : popupText?.cta || tCard('popup.book');

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-[18px] bg-[#102B60]/55 backdrop-blur-[3px]"
      onMouseDown={e => {
        if (e.target === e.currentTarget) dismiss();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        lang={cardLang === 'hi' ? 'hi' : undefined}
        className="w-full max-w-[400px] max-h-[calc(100dvh-24px)] sm:max-h-[calc(100dvh-36px)] flex flex-col overflow-hidden bg-white border border-[#D7E4F5] rounded-[24px] shadow-dialog lg:max-w-[780px] lg:max-h-[82vh] lg:grid lg:grid-cols-[290px_1fr] lg:grid-rows-[1fr_auto] lg:rounded-[28px]"
      >
        {/* Blue band (desktop: left panel) */}
        <div className="relative flex-none overflow-hidden text-center text-white px-3.5 pt-3 pb-3.5 bg-[#0866E9] bg-[radial-gradient(120%_90%_at_50%_0%,#3985F5,#0758C7)] lg:row-span-2 lg:flex lg:flex-col lg:justify-center lg:px-5 lg:pt-14 lg:pb-5">
          <CardSparkles className="absolute inset-0 w-full h-full max-w-none opacity-25 pointer-events-none" />

          {/* Subtle festive sprinkle confetti */}
          <div className="campaign-confetti" aria-hidden="true">
            {CONFETTI.map((p, idx) => (
              <span
                key={idx}
                className="confetti-piece"
                style={
                  {
                    left: p.left,
                    width: `${p.w}px`,
                    height: `${p.h}px`,
                    backgroundColor: p.color,
                    borderRadius: p.round ? '9999px' : '2px',
                    '--c-dur': p.dur,
                    '--c-delay': p.delay,
                    '--c-drift': p.drift,
                    '--c-rot': p.rot,
                    '--c-opacity': String(p.opacity),
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          <div className="relative z-[2] flex items-center justify-between gap-2 lg:absolute lg:top-3.5 lg:inset-x-4">
            <div role="group" aria-label={tCard('lang.label')} className="flex p-[3px] rounded-full bg-[#102B60]/45 border border-white/20">
              {LANGS.map(l => (
                <button
                  key={l}
                  type="button"
                  onClick={() => chooseLang(l)}
                  aria-pressed={cardLang === l}
                  lang={l === 'hi' ? 'hi' : 'en'}
                  className={`px-2.5 pt-[4px] pb-[3px] rounded-full text-[12.5px] font-semibold transition-colors ${
                    cardLang === l ? 'bg-white text-[#0866E9] shadow-sm' : 'text-white hover:bg-white/15'
                  }`}
                >
                  {LANG_SHORT[l]}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={dismiss}
              aria-label={tCard('popup.close')}
              className="grid place-items-center w-8 h-8 rounded-full bg-[#102B60]/45 hover:bg-[#102B60]/65 border border-white/25 text-white transition-colors shrink-0"
            >
              <CloseIcon size={15} />
            </button>
          </div>

          <div className="relative z-[1] flex justify-center mt-2 lg:mt-1">
            <div className="campaign-gift-float inline-flex items-center justify-center p-2 lg:p-2.5 rounded-2xl bg-white">
              <GiftIcon size={56} className="w-11 h-11 lg:w-[58px] lg:h-[58px]" />
            </div>
          </div>

          <span className="relative z-[1] inline-block self-center mt-2 lg:mt-3 px-3 pt-[4px] pb-[3px] rounded-full bg-[#FFD23F] text-[#102B60] text-[13px] font-bold tracking-[.3px] shadow-subtle">
            {tCard('campaignCard.badge')}
          </span>

          {dates && (
            <p
              id={titleId}
              className="relative z-[1] mt-1.5 lg:mt-2 text-[22px] sm:text-[24px] lg:text-[30px] font-bold text-white"
              style={{ lineHeight: 1.15 }}
            >
              {dates.card}
              <span className="block mt-1 text-[13.5px] lg:text-[14.5px] font-semibold text-[#EAF3FF]">{dates.days}</span>
            </p>
          )}
          {/* Golden FREE badge (consultation fee only; see campaignCard.free.only on the right) */}
          {offer && (
            <div className="free-offer-pill relative z-[1] mx-auto mt-2.5 lg:mt-4 w-fit flex flex-col items-center px-5 pt-1.5 pb-2 lg:px-7 lg:pt-2.5 lg:pb-3 rounded-2xl bg-[linear-gradient(180deg,#FFE680_0%,#FFD23F_55%,#F5B400_100%)] border-2 border-[#FFF3C4] text-[#102B60] shadow-[0_0_22px_rgba(255,210,63,0.6)]">
              <span className="relative z-[1] text-[22px] sm:text-[24px] lg:text-[30px] font-extrabold tracking-[.5px]" style={{ lineHeight: 1.1 }}>
                {tCard('campaignCard.free.top')}
              </span>
              <span className="relative z-[1] mt-0.5 text-[14.5px] lg:text-[16px] font-bold leading-tight">
                {tCard('campaignCard.free.sub')}
              </span>
            </div>
          )}
          {!dates && (
            <p id={titleId} className="sr-only">
              {tCard('campaignCard.label')}
            </p>
          )}
        </div>

        {/* Body (scrolls cleanly on smaller viewports) */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-4 py-3 lg:px-6 lg:py-4 bg-white">
          {offer && (
            <div className="offer-highlight-banner p-3 sm:p-3.5 rounded-2xl">
              <p className="relative z-[1] text-[18px] sm:text-[20px] font-bold text-[#102B60]" style={{ lineHeight: 1.25 }}>
                <Trans
                  t={tCard}
                  i18nKey="campaignCard.big"
                  components={{
                    br: <br />,
                    b: <b className="inline-block mt-1 px-2.5 py-0.5 rounded-lg bg-[#FFD23F] border border-[#E5B82E] text-[#102B60] font-extrabold shadow-[0_3px_10px_rgba(245,180,0,0.25)]" />,
                  }}
                />
              </p>
              {dates && (
                <p className="relative z-[1] mt-1.5 text-[13.5px] text-[#26364D] leading-snug">
                  {tCard('campaignCard.note', { range: dates.note })}
                </p>
              )}
              <p className="relative z-[1] mt-2 px-2.5 py-1.5 rounded-lg bg-white/80 border border-[#E5B82E]/60 text-[12.5px] sm:text-[13px] font-semibold text-[#102B60] leading-snug">
                {tCard('campaignCard.free.only')}
              </p>
            </div>
          )}

          {popup && (
            <section className={offer ? 'mt-2.5 sm:mt-3' : ''}>
              <h3 className="flex items-center gap-2 text-[16.5px] sm:text-[17.5px] font-bold text-[#102B60] leading-snug">
                <EyeOutlineIcon size={21} className="shrink-0 text-[#0866E9]" />
                <span>{popupText?.title && !offer ? popupText.title : tCard('campaignCard.cataractTitle')}</span>
              </h3>
              <p className="mt-0.5 text-[13.5px] sm:text-[14px] text-[#26364D] leading-snug">{tCard('campaignCard.cataractLead')}</p>
              {popup.imageUrl ? (
                <img src={popup.imageUrl} alt={popupText?.title ?? ''} loading="lazy" decoding="async" className="mt-2 w-full rounded-xl border border-[#D7E4F5]" />
              ) : (
                chips.length > 0 && (
                  <ul className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-1.5 mt-2">
                    {chips.map((chip, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 px-2.5 py-1.5 rounded-xl bg-[#F5F9FF] border border-[#D7E4F5] text-[13px] lg:text-[13.5px] font-semibold text-[#172B4D] leading-snug"
                      >
                        <i className="flex-none w-1.5 h-1.5 mt-1.5 rounded-full bg-[#0866E9]" aria-hidden="true" />
                        <span>{chip}</span>
                      </li>
                    ))}
                  </ul>
                )
              )}
            </section>
          )}

          <ul className="flex flex-col gap-1.5 mt-2.5 px-3 py-2 rounded-xl bg-[#EAF3FF] border border-[#C5DAF7]">
            {(['phaco', 'cghs'] as const).map(k => (
              <li key={k} className="flex items-start gap-2 text-[13px] sm:text-[13.5px] font-semibold text-[#102B60] leading-snug">
                <CheckIcon size={16} className="shrink-0 text-[#0866E9] mt-0.5" />
                <span>{tCard(`campaignCard.facts.${k}`)}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer (always visible) */}
        <div className="flex-none px-4 pt-2 pb-3 border-t border-[#D7E4F5] bg-white shadow-[0_-8px_18px_rgba(16,43,96,0.06)] lg:col-start-2 lg:px-6 lg:pt-2.5 lg:pb-3.5 lg:shadow-none">
          <button
            type="button"
            onClick={book}
            className="btn-book-glow w-full min-h-[46px] py-2.5 px-5 rounded-full bg-[#0866E9] hover:bg-[#0758C7] text-white text-[15.5px] sm:text-[16px] font-bold inline-flex items-center justify-center gap-2 text-center leading-snug"
          >
            <span>{cta}</span>
            <ArrowRightIcon size={18} strokeWidth={2.4} className="shrink-0 text-white" />
          </button>
          <button
            type="button"
            onClick={dismiss}
            className="block mx-auto mt-1.5 px-3 py-0.5 text-[14px] font-semibold text-[#263B5B] underline underline-offset-[3px] hover:text-[#0866E9]"
          >
            {tCard('campaignCard.later')}
          </button>
          <p className="mt-0.5 pt-0.5 text-center text-[12.5px] font-medium text-[#52647D]">
            {doctor.name} • {doctor.credentials} • {tCard('brand.title')}
          </p>
        </div>
      </div>
    </div>
  );
};
