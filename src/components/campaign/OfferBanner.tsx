import React, { useState } from 'react';
import { Gift, X } from 'lucide-react';
import { offerCampaign, sessionFlag, useCampaigns } from '../../lib/campaigns';

const MONTHS_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-12-05" -> { hi: "5 दिसंबर", en: "5 Dec" } */
const shortDate = (ymd: string) => {
  const [, m, d] = ymd.split('-').map(Number);
  return { hi: `${d} ${MONTHS_HI[m - 1]}`, en: `${d} ${MONTHS_EN[m - 1]}` };
};

/**
 * Slim, dismissible strip above the navbar while an offer campaign is live (text from the Campaigns
 * tab). Before the offer starts it says when it begins. Dismissing hides it for this session.
 */
export const OfferBanner: React.FC = () => {
  const campaign = offerCampaign(useCampaigns());
  const key = campaign ? `aec-banner-dismissed-${campaign.id}` : '';
  const [dismissed, setDismissed] = useState(false);

  if (!campaign || dismissed || sessionFlag.get(key)) return null;

  const dismiss = () => {
    sessionFlag.set(key);
    setDismissed(true);
  };

  const goToBooking = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    document.getElementById('appointment')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Before the offer starts: show its start date (on phones as a second line, see below)
  const upcoming = !campaign.offerActive && !!campaign.offerStart;
  const start = campaign.offerStart ? shortDate(campaign.offerStart) : null;

  const bookButton = (
    <a
      href="#appointment"
      onClick={goToBooking}
      className="shrink-0 inline-flex items-center px-2.5 sm:px-3 py-1.5 rounded-lg bg-teal hover:bg-teal-hover text-white text-sm font-semibold"
    >
      {campaign.ctaLabelEn || 'Book now'}
    </a>
  );
  const closeButton = (
    <button
      type="button"
      onClick={dismiss}
      aria-label="Dismiss offer"
      className="shrink-0 p-1.5 -mr-1.5 rounded-lg text-steel hover:text-navy hover:bg-white/70"
    >
      <X className="w-4 h-4" />
    </button>
  );

  return (
    <aside aria-label="Offer" className="relative z-50 bg-teal-subtle border-b border-teal/20 text-navy">
      {/* Phones, before the offer starts: two lines. The title gets the full width (one line at 360px),
          the start date shares the second line with the buttons. */}
      {upcoming && start && (
        <div className="sm:hidden site-container !px-3 py-1.5">
          <p lang="hi" className="text-[14px] font-semibold leading-snug">
            {campaign.titleHi}
          </p>
          <div className="mt-1 flex items-center gap-2">
            <span className="min-w-0 px-1.5 rounded bg-white text-teal-dark text-[14px] font-semibold leading-6 whitespace-nowrap overflow-hidden text-ellipsis">
              <span lang="hi">{start.hi} से</span> / From {start.en}
            </span>
            <span className="ml-auto flex items-center gap-2">
              {bookButton}
              {closeButton}
            </span>
          </div>
        </div>
      )}

      {/* Wider screens, and phones once the offer has started: one strip */}
      <div className={`${upcoming && start ? 'hidden sm:flex' : 'flex'} site-container items-center gap-2 sm:gap-3 py-2`}>
        <Gift className="hidden sm:block w-4 h-4 shrink-0 text-teal" aria-hidden="true" />
        <p className="flex-1 min-w-0 text-sm sm:text-[15px] leading-snug line-clamp-2">
          {upcoming && campaign.offerStartLabel && (
            <span className="inline-block mr-1.5 px-1.5 rounded bg-white text-teal-dark text-xs font-semibold align-middle">
              From {campaign.offerStartLabel}
            </span>
          )}
          <span lang="hi" className="font-semibold">
            {campaign.titleHi}
          </span>
          <span className="hidden lg:inline text-ink-muted"> · {campaign.titleEn}</span>
        </p>
        {bookButton}
        {closeButton}
      </div>
    </aside>
  );
};
