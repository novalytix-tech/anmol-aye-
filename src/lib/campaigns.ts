import { useEffect, useState } from 'react';
import type { TFunction } from 'i18next';
import { getCampaigns } from './api';
import type { Campaign } from '../types';
import { pickText, type Lang } from './i18n';

/** One request per page load, shared by the banner, the pop-up and the booking form. */
let request: Promise<Campaign[]> | null = null;

const loadCampaigns = () => {
  request ??= getCampaigns().then(res => (res.ok ? res.campaigns : []));
  return request;
};

/** Active campaigns (empty until loaded, or if the backend is unreachable). */
export function useCampaigns() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  useEffect(() => {
    let alive = true;
    loadCampaigns().then(c => alive && setCampaigns(c));
    return () => {
      alive = false;
    };
  }, []);
  return campaigns;
}

/** The banner campaign that carries an offer, if any (the hero's offer card and the campaign card) */
export const offerCampaign = (campaigns: Campaign[]) => campaigns.find(c => c.type === 'banner' && c.offerTag) ?? null;

/** The awareness campaign (symptom list), if any */
export const popupCampaign = (campaigns: Campaign[]) => campaigns.find(c => c.type === 'popup') ?? null;

/** The days the offer runs: OfferStart (blank = StartDate) to EndDate, "yyyy-MM-dd" */
export const offerPeriod = (c: Campaign) => ({ start: c.offerStart || c.startDate, end: c.endDate });

/** True before the offer starts: the banner is already live, bookings are not tagged yet */
export const offerUpcoming = (c: Campaign) => !c.offerActive && !!c.offerStart;

type FormatDate = (ymd: string, opts?: Intl.DateTimeFormatOptions) => string;

/**
 * A period ("yyyy-MM-dd" to "yyyy-MM-dd") in the visitor's language, in the forms the wireframes use:
 *  strip: "5 दिसंबर से 15 दिसंबर तक" / "From 5 to 15 December"   (hero offer card)
 *  card:  "5 – 15 दिसंबर" / "5 – 15 December"                     (campaign card)
 *  note:  "5 से 15 दिसंबर" / "5 and 15 December"                  (campaign card fine print)
 *  days:  "सिर्फ़ इन 11 दिनों के लिए" / "For these 11 days only"  (inclusive count)
 * A period across two months names both months.
 */
export const periodText = (t: TFunction, formatDate: FormatDate, startYmd: string, endYmd: string) => {
  const month = (ymd: string) => formatDate(ymd, { month: 'long' });
  const sameMonth = startYmd.slice(0, 7) === endYmd.slice(0, 7);
  const values = {
    start: formatDate(startYmd, { day: 'numeric', month: 'long' }),
    end: formatDate(endYmd, { day: 'numeric', month: 'long' }),
    startDay: String(Number(startYmd.slice(8, 10))),
    endDay: String(Number(endYmd.slice(8, 10))),
    month: month(endYmd),
  };
  const ms = (ymd: string) => Date.UTC(Number(ymd.slice(0, 4)), Number(ymd.slice(5, 7)) - 1, Number(ymd.slice(8, 10)));
  const n = Math.round((ms(endYmd) - ms(startYmd)) / 86400000) + 1;
  return {
    strip: t(sameMonth ? 'campaign.dates.stripSameMonth' : 'campaign.dates.strip', values),
    card: t(sameMonth ? 'campaign.dates.cardSameMonth' : 'campaign.dates.card', values),
    note: t(sameMonth ? 'campaign.dates.noteSameMonth' : 'campaign.dates.note', values),
    days: t('campaign.dates.days', { n }),
  };
};

/** Splits a body into list lines and an optional closing note (after a blank line). */
export const splitBody = (body: string) => {
  const [list, ...rest] = body.split(/\n\s*\n/);
  return {
    items: (list ?? '').split('\n').map(s => s.trim()).filter(Boolean),
    note: rest.join('\n').trim(),
  };
};

/** sessionStorage helpers that never throw (private mode, blocked storage) */
export const sessionFlag = {
  get: (key: string) => {
    try {
      return window.sessionStorage.getItem(key) === '1';
    } catch {
      return false;
    }
  },
  set: (key: string) => {
    try {
      window.sessionStorage.setItem(key, '1');
    } catch {
      // storage blocked: the flag lasts until reload
    }
  },
};

/**
 * A campaign's text in the visitor's language: the Sheet's Hi columns for Hindi, the En columns for
 * English, and the optional Hinglish columns for Hinglish (English when those are blank).
 */
export const campaignText = (c: Campaign, lang: Lang) => ({
  title: pickText({ hi: c.titleHi, en: c.titleEn, hinglish: c.titleHinglish }, lang),
  body: pickText({ hi: c.bodyHi, en: c.bodyEn, hinglish: c.bodyHinglish }, lang),
  cta: pickText({ hi: c.ctaLabelHi, en: c.ctaLabelEn, hinglish: c.ctaLabelHinglish }, lang),
});
