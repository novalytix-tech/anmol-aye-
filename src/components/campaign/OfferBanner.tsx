import React, { useState } from 'react';
import { Gift, X } from 'lucide-react';
import { campaignText, offerCampaign, sessionFlag, useCampaigns } from '../../lib/campaigns';
import { hasChosenLang, useLang } from '../../lib/i18n';
import { LanguageSwitcher } from '../common/LanguageSwitcher';

/**
 * Slim, dismissible strip above the navbar while an offer campaign is live (text from the Campaigns
 * tab, in the visitor's language). Before the offer starts it says when it begins. Dismissing hides it
 * for this session. On a first visit (no language chosen yet) it also carries a small language switch.
 */
export const OfferBanner: React.FC = () => {
  const { t, lang, formatDate } = useLang();
  const campaign = offerCampaign(useCampaigns());
  const key = campaign ? `aec-banner-dismissed-${campaign.id}` : '';
  const [dismissed, setDismissed] = useState(false);
  // Read once: after a choice the switch stays until the next visit, so it doesn't jump away mid-tap
  const [firstVisit] = useState(() => !hasChosenLang());

  if (!campaign || dismissed || sessionFlag.get(key)) return null;

  const text = campaignText(campaign, lang);
  const dismiss = () => {
    sessionFlag.set(key);
    setDismissed(true);
  };

  const goToBooking = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    document.getElementById('appointment')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Before the offer starts: show its start date ("5 दिसंबर से" / "5 Dec se" / "From 5 Dec")
  const upcoming = !campaign.offerActive && !!campaign.offerStart;
  const start = campaign.offerStart
    ? t('offer.from', { date: formatDate(campaign.offerStart, { day: 'numeric', month: lang === 'hi' ? 'long' : 'short' }) })
    : null;

  const bookButton = (
    <a
      href="#appointment"
      onClick={goToBooking}
      className="shrink-0 inline-flex items-center px-2.5 sm:px-3 py-1.5 rounded-lg bg-teal hover:bg-teal-hover text-white text-sm font-semibold leading-snug"
    >
      {text.cta || t('offer.bookNow')}
    </a>
  );
  const closeButton = (
    <button
      type="button"
      onClick={dismiss}
      aria-label={t('offer.dismiss')}
      className="shrink-0 p-1.5 -mr-1.5 rounded-lg text-steel hover:text-navy hover:bg-white/70"
    >
      <X className="w-4 h-4" />
    </button>
  );
  const langSwitch = firstVisit && <LanguageSwitcher variant="banner" />;
  // Phones need a second line for the start date and a third for the first-visit language switch
  const stacked = (upcoming && !!start) || firstVisit;

  return (
    <aside aria-label={t('offer.label')} className="relative z-50 bg-teal-subtle border-b border-teal/20 text-navy">
      {/* Phones: the title gets the full width; the start date (before the offer starts) shares the
          second line with the buttons; on a first visit the language switch is a third line. */}
      {stacked && (
      <div className="sm:hidden site-container !px-3 py-1.5">
        <p className="text-[14px] font-semibold leading-snug">{text.title}</p>
        <div className="mt-1 flex items-center gap-2">
          {upcoming && start && (
            <span className="min-w-0 px-1.5 rounded bg-white text-teal-dark text-[14px] font-semibold leading-6 whitespace-nowrap overflow-hidden text-ellipsis">
              {start}
            </span>
          )}
          <span className="ml-auto flex items-center gap-2">
            {bookButton}
            {closeButton}
          </span>
        </div>
        {langSwitch && <div className="mt-1.5">{langSwitch}</div>}
      </div>
      )}

      {/* Wider screens, and phones once the offer has started (after the first visit): one strip */}
      <div className={`${stacked ? 'hidden sm:flex' : 'flex'} site-container items-center gap-2 sm:gap-3 py-2`}>
        <Gift className="hidden sm:block w-4 h-4 shrink-0 text-teal" aria-hidden="true" />
        <p className="flex-1 min-w-0 text-sm sm:text-[15px] leading-snug line-clamp-2">
          {upcoming && start && (
            <span className="inline-block mr-1.5 px-1.5 rounded bg-white text-teal-dark text-xs font-semibold align-middle">
              {start}
            </span>
          )}
          <span className="font-semibold">{text.title}</span>
        </p>
        {langSwitch && <span className="hidden sm:inline-flex">{langSwitch}</span>}
        {bookButton}
        {closeButton}
      </div>
    </aside>
  );
};
