import { useEffect, useState } from 'react';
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

/** The banner campaign that carries an offer, if any */
export const offerCampaign = (campaigns: Campaign[]) => campaigns.find(c => c.type === 'banner' && c.offerTag) ?? null;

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
