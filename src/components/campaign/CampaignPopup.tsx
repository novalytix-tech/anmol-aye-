import React, { useEffect, useId, useRef, useState } from 'react';
import { CalendarCheck, Eye, X } from 'lucide-react';
import { sessionFlag, splitBody, useCampaigns } from '../../lib/campaigns';

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
const DELAY_MS = 6000;
const SCROLL_SHARE = 0.4;
const SETTLE_MS = 1200;

/**
 * Never interrupt someone booking: hold the pop-up while a booking-form field has focus, or while the
 * form is on screen (they are about to book). It shows once they move away.
 */
const busyWithBooking = () => {
  const el = document.activeElement;
  if (el && el.closest('#appointment') && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return true;
  const form = document.querySelector('#appointment form');
  if (!form) return false;
  const r = form.getBoundingClientRect();
  const visible = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
  return visible > window.innerHeight * 0.3;
};

/**
 * Awareness pop-up from the Campaigns tab (type "popup"): at most once per session, after 6 s or
 * 40% scroll, never while the visitor is typing in (or looking at) the booking form, never on /dashboard.
 * Hindi first, English below. ImageURL, when set, replaces the symptom list.
 */
export const CampaignPopup: React.FC = () => {
  const campaign = useCampaigns().find(c => c.type === 'popup') ?? null;
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const seenKey = campaign ? `aec-popup-seen-${campaign.id}` : '';

  // When to show
  useEffect(() => {
    if (!campaign || window.location.pathname.startsWith('/dashboard') || sessionFlag.get(seenKey)) return;
    let done = false;
    let retry = 0;
    let lastScroll = 0;
    const show = () => {
      if (done) return;
      // Decide only once scrolling has settled (smooth scrolls pass 40% before the form is on screen),
      // and wait while they are busy with the booking form.
      if (Date.now() - lastScroll < SETTLE_MS || busyWithBooking()) {
        window.clearTimeout(retry);
        retry = window.setTimeout(show, Date.now() - lastScroll < SETTLE_MS ? SETTLE_MS : 2000);
        return;
      }
      done = true;
      sessionFlag.set(seenKey);
      setOpen(true);
    };
    const timer = window.setTimeout(show, DELAY_MS);
    const onScroll = () => {
      lastScroll = Date.now();
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= SCROLL_SHARE) show();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      done = true;
      window.clearTimeout(timer);
      window.clearTimeout(retry);
      window.removeEventListener('scroll', onScroll);
    };
  }, [campaign, seenKey]);

  // Focus trap, Escape, scroll lock, focus restore
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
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

  if (!campaign || !open) return null;

  const hi = splitBody(campaign.bodyHi);
  const en = splitBody(campaign.bodyEn);
  const close = () => setOpen(false);
  const book = () => {
    setOpen(false);
    window.setTimeout(() => document.getElementById('appointment')?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-ink/40 backdrop-blur-[2px] sm:p-4"
      onMouseDown={e => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full sm:max-w-lg max-h-[85vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-2xl shadow-elevated"
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute top-3 right-3 p-2 rounded-full text-steel hover:text-navy hover:bg-surface"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="px-5 sm:px-7 pt-6 pb-5">
          <div className="w-10 h-10 rounded-xl bg-teal-subtle text-teal flex items-center justify-center mb-3" aria-hidden="true">
            <Eye className="w-5 h-5" />
          </div>
          <h2 id={titleId} className="pr-8">
            <span lang="hi" className="block font-display font-bold text-xl sm:text-2xl text-navy leading-snug">
              {campaign.titleHi}
            </span>
            {campaign.titleEn && <span className="block mt-1 text-base font-semibold text-ink-muted">{campaign.titleEn}</span>}
          </h2>

          {campaign.imageUrl ? (
            <img src={campaign.imageUrl} alt={`${campaign.titleHi} / ${campaign.titleEn}`} className="mt-4 w-full rounded-xl border border-warm-border" />
          ) : (
            hi.items.length > 0 && (
              <ul className="mt-4 space-y-2.5">
                {hi.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-teal shrink-0" aria-hidden="true" />
                    <span>
                      <span lang="hi" className="block text-base text-navy leading-snug">
                        {item}
                      </span>
                      {en.items[i] && <span className="block text-sm text-ink-muted leading-snug">{en.items[i]}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            )
          )}

          {(hi.note || en.note) && (
            <div className="mt-4 p-3 rounded-xl bg-surface-light border border-warm-border text-sm">
              {hi.note && (
                <p lang="hi" className="text-navy font-medium">
                  {hi.note}
                </p>
              )}
              {en.note && <p className="mt-1 text-ink-muted">{en.note}</p>}
            </div>
          )}
        </div>

        <div className="sticky bottom-0 px-5 sm:px-7 py-4 bg-white border-t border-warm-border flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
          <button type="button" onClick={close} className="px-4 py-2.5 rounded-xl border border-steel-border text-navy font-semibold text-sm hover:bg-surface-light">
            <span lang="hi">बाद में</span> / Later
          </button>
          <button type="button" onClick={book} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teal hover:bg-teal-hover text-white font-semibold text-sm">
            <CalendarCheck className="w-4 h-4" aria-hidden="true" />
            <span lang="hi">{campaign.ctaLabelHi || 'जांच बुक करें'}</span> / {campaign.ctaLabelEn || 'Book a check-up'}
          </button>
        </div>
      </div>
    </div>
  );
};
