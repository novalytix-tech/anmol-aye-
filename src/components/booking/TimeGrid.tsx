import React, { useEffect, useId, useRef, useState } from 'react';
import { Trans } from 'react-i18next';
import { Check, ChevronDown, Clock, Hourglass } from 'lucide-react';
import type { AvailabilityDay, AvailabilitySlot } from '../../types';
import { bookableCount, slotMode } from '../../lib/slots';
import { useLang } from '../../lib/i18n';

interface TimeGridProps {
  /** The chosen day's availability (undefined until a date is chosen) */
  day: AvailabilityDay | undefined;
  selectedTime: string;
  joinWaitlist: boolean;
  onSelect: (slot: AvailabilitySlot) => void;
  callHref: string;
  labelId: string;
}

interface HourGroup {
  hour: number;
  /** "11 AM": the backend's own label without the minutes, so every language shows the same times */
  label: string;
  slots: AvailabilitySlot[];
}

/** The day's slots under their starting hour, in the backend's order (nothing invented or dropped) */
export const groupByHour = (slots: AvailabilitySlot[]): HourGroup[] => {
  const groups: HourGroup[] = [];
  slots.forEach(slot => {
    const hour = Number(slot.time.slice(0, 2));
    let g = groups.find(x => x.hour === hour);
    if (!g) groups.push((g = { hour, label: slot.label.replace(/:\d{2}/, ''), slots: [] }));
    g.slots.push(slot);
  });
  return groups;
};

/**
 * One appointment-time field. Tapping it opens a panel (over the form, not pushing it down) with every
 * slot the backend sent for the chosen clinic and date, under hour headings, 3 per row on phones and 4 on
 * wider screens; the panel scrolls inside a capped height. Free times can be picked, full times with an
 * open waitlist join the waitlist, and the rest are shown but disabled. Picking a time closes the panel.
 * It also closes with Escape, the field itself, or a tap outside. The parent remounts it per clinic and date.
 */
export const TimeGrid: React.FC<TimeGridProps> = ({ day, selectedTime, joinWaitlist, onSelect, callHref, labelId }) => {
  const { t, formatDate } = useLang();
  // 'closing' keeps the panel on screen while it fades out
  const [phase, setPhase] = useState<'closed' | 'open' | 'closing'>('closed');
  const open = phase === 'open';
  const close = () => setPhase(p => (p === 'open' ? 'closing' : p));
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const valueId = useId();

  // While open: close on a tap outside or on Escape; bring the panel into view and focus the chosen time
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close();
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    const panel = panelRef.current;
    if (panel) {
      panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      const target =
        panel.querySelector<HTMLButtonElement>('button[aria-pressed="true"]') ?? panel.querySelector<HTMLButtonElement>('button:not(:disabled)');
      if (target) {
        // Show the chosen time inside the panel's own scroll, without jumping the page again
        panel.scrollTop = Math.max(0, target.offsetTop - panel.clientHeight / 2);
        target.focus({ preventScroll: true });
      }
    }
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Safety net: finish closing even if the fade-out's animationend never arrives (e.g. a hidden tab)
  useEffect(() => {
    if (phase !== 'closing') return;
    const id = window.setTimeout(() => setPhase('closed'), 250);
    return () => window.clearTimeout(id);
  }, [phase]);

  if (!day) {
    return (
      <p className="p-4 rounded-xl bg-white border border-dashed border-[#B9CBE3] text-[16px] font-medium text-[#3A4D6B]">
        {t('booking.slots.pickDateFirst')}
      </p>
    );
  }

  if (bookableCount(day) === 0) {
    return (
      <p className="p-4 rounded-xl bg-white border border-[#C9D7EA] text-[15px] text-[#2B3D5A]">
        <Trans
          t={t}
          i18nKey="booking.slots.noneLeft"
          values={{ date: formatDate(day.date) }}
          components={{ call: <a href={callHref} className="text-blue font-semibold underline underline-offset-2" /> }}
        />
      </p>
    );
  }

  const groups = groupByHour(day.slots);
  const chosen = day.slots.find(s => s.time === selectedTime && slotMode(s) !== null);

  const unavailableText = (slot: AvailabilitySlot) =>
    slot.status === 'past'
      ? t('booking.slots.option.past', { time: slot.label })
      : slot.status === 'blocked'
      ? t('booking.slots.option.blocked', { time: slot.label })
      : t('booking.slots.option.full', { time: slot.label });

  const pick = (slot: AvailabilitySlot) => {
    onSelect(slot);
    close();
    triggerRef.current?.focus({ preventScroll: true });
  };

  return (
    <div ref={wrapRef} className="relative">
      {/* The field */}
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={panelId}
        aria-labelledby={`${labelId} ${valueId}`}
        onClick={() => (open ? close() : setPhase('open'))}
        className={`bk-ease w-full min-h-[56px] flex items-center gap-3 px-3 sm:px-3.5 rounded-2xl border text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769E8]/45 focus-visible:ring-offset-2 ${
          open || chosen ? 'bk-glass bk-chosen' : 'bk-glass border-[#BFD3EE] hover:border-[#1769E8]/60'
        }`}
      >
        <span
          className={`bk-ease grid place-items-center w-9 h-9 shrink-0 rounded-xl ${
            chosen ? 'bg-[#1769E8] text-white shadow-[0_4px_10px_-4px_rgba(23,105,232,0.6)]' : 'bg-[#EAF3FF] text-[#1769E8]'
          }`}
          aria-hidden="true"
        >
          <Clock className="w-[18px] h-[18px]" strokeWidth={2.2} />
        </span>
        <span id={valueId} className="flex-1 min-w-0 truncate">
          {chosen ? (
            <span className="text-[18px] font-bold text-navy tabular-nums">
              {chosen.label}
              {joinWaitlist && <span className="ml-2 text-[14px] font-semibold text-[#7A5410]">· {t('booking.slots.waitlistTag')}</span>}
            </span>
          ) : (
            <span className="text-[16px] font-semibold text-[#3A4D6B]">{t('booking.slots.choose')}</span>
          )}
        </span>
        <span className="grid place-items-center w-8 h-8 shrink-0 rounded-full bg-white/80 border border-[#D6E2F2]" aria-hidden="true">
          <ChevronDown className={`w-[18px] h-[18px] text-navy transition-transform duration-200 ${open ? 'rotate-180' : ''}`} strokeWidth={2.2} />
        </span>
      </button>

      {/* The times, grouped by hour */}
      {phase !== 'closed' && (
        <div
          ref={panelRef}
          id={panelId}
          role="group"
          aria-labelledby={labelId}
          onAnimationEnd={() => phase === 'closing' && setPhase('closed')}
          className={`absolute left-0 right-0 top-full mt-2 z-30 max-h-[min(60vh,380px)] overflow-y-auto overscroll-contain rounded-2xl border border-[#D6E2F2] bg-white/[0.94] backdrop-blur-md shadow-[0_2px_6px_rgba(16,43,96,0.06),0_20px_44px_-18px_rgba(16,43,96,0.35)] ${
            open ? 'bk-panel-in' : 'bk-panel-out pointer-events-none'
          }`}
          style={{ scrollMarginBottom: 'calc(var(--tabbar-h, 0px) + 12px)' }}
        >
          {groups.map(g => (
            <div key={g.hour} role="group" aria-label={g.label}>
              <p
                className="sticky top-0 z-[1] flex items-center gap-2 px-3.5 py-1.5 bg-[#F4F8FE]/95 backdrop-blur-sm border-b border-[#E3EBF6] text-[14px] font-bold text-navy tabular-nums"
                aria-hidden="true"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#D9A441]" />
                {g.label}
              </p>
              <div className="grid grid-cols-3 lg:grid-cols-4 gap-1.5 px-2 pt-2 pb-2.5">
                {g.slots.map(slot => {
                  const mode = slotMode(slot);
                  const selected = mode !== null && slot.time === selectedTime && (mode === 'waitlist') === joinWaitlist;
                  const label =
                    mode === 'waitlist' ? t('booking.slots.option.waitlist', { time: slot.label }) : mode === null ? unavailableText(slot) : slot.label;
                  return (
                    <button
                      key={slot.time}
                      type="button"
                      disabled={mode === null}
                      aria-pressed={selected}
                      aria-label={label}
                      title={label}
                      onClick={() => pick(slot)}
                      className={`bk-ease min-h-[46px] min-w-0 px-1 rounded-xl border text-[15px] font-bold tabular-nums inline-flex flex-col items-center justify-center whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769E8]/45 focus-visible:ring-offset-1 ${
                        selected
                          ? 'bk-fill bk-settle'
                          : mode === null
                          ? 'bg-[#F2F4F8] border-[#E4E9F0] text-[#5B6B82] font-medium line-through cursor-not-allowed'
                          : mode === 'waitlist'
                          ? 'bg-gradient-to-b from-[#FFF8E6] to-[#FFF1D2] border-dashed border-[#D9A441] text-navy hover:border-[#B8862B]'
                          : 'bg-white border-[#D6E2F2] text-navy shadow-[0_1px_2px_rgba(16,43,96,0.05)] hover:border-[#1769E8]/60 hover:bg-[#F5F9FF]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1">
                        {selected && <Check className="w-4 h-4" strokeWidth={3} aria-hidden="true" />}
                        {slot.label}
                      </span>
                      {mode === 'waitlist' && (
                        <span
                          className={`inline-flex items-center gap-1 max-w-full truncate text-[11px] font-semibold ${selected ? 'text-white' : 'text-[#7A5410]'}`}
                        >
                          <Hourglass className="w-3 h-3 shrink-0" aria-hidden="true" />
                          {t('booking.slots.waitlistTag')}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
