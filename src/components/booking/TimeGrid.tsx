import React, { useEffect, useRef } from 'react';
import { Trans } from 'react-i18next';
import { Check, ChevronLeft, ChevronRight, Hourglass } from 'lucide-react';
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

/** "16:20" -> "4:20": the time without AM/PM, for buttons that sit under their hour label ("4 PM") */
export const shortTime = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')}`;
};

/** The first slot that can really be booked (free, not waitlist-only, not past/blocked); null when none */
export const earliestBookable = (slots: AvailabilitySlot[]): string | null => slots.find(s => slotMode(s) === 'book')?.time ?? null;

/**
 * The chosen day's times, straight from the backend, in two layouts with the same buttons and states:
 * - phones (< 640px): one swipeable row of time cards (a few in view, the next one peeking), with hour
 *   markers between the hours; arrow keys move between times;
 * - tablet and desktop: one row per hour, the hour on the left and its times beside it (six 10-minute times
 *   per row; three per row in the narrower 768-1023px column), with a colour key underneath.
 * Buttons show the time without AM/PM next to its hour label; the full backend label is read out.
 * Free times can be picked, full times with an open waitlist join the waitlist, the rest are disabled.
 * "Earliest" marks the first genuinely free time. The parent remounts this per clinic and date.
 */
export const TimeGrid: React.FC<TimeGridProps> = ({ day, selectedTime, joinWaitlist, onSelect, callHref, labelId }) => {
  const { t, formatDate } = useLang();
  const railRef = useRef<HTMLDivElement>(null);

  // Phones: start the row at the chosen time, else at the earliest free time (scrolls the row only, not the page)
  const earliest = day ? earliestBookable(day.slots) : null;
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const target =
      rail.querySelector<HTMLElement>('button[aria-pressed="true"]') ?? (earliest ? rail.querySelector<HTMLElement>(`[data-time="${earliest}"]`) : null);
    if (target) rail.scrollLeft = Math.max(0, target.offsetLeft - 44);
    // Only when the row first appears for this clinic and date (the parent remounts it)
  }, [day?.date]);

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

  const unavailableText = (slot: AvailabilitySlot) =>
    slot.status === 'past'
      ? t('booking.slots.option.past', { time: slot.label })
      : slot.status === 'blocked'
      ? t('booking.slots.option.blocked', { time: slot.label })
      : t('booking.slots.option.full', { time: slot.label });

  /** One time button; the same states in both layouts */
  const renderSlot = (slot: AvailabilitySlot, size: 'card' | 'cell') => {
    const mode = slotMode(slot);
    const selected = mode !== null && slot.time === selectedTime && (mode === 'waitlist') === joinWaitlist;
    const isEarliest = slot.time === earliest;
    const base =
      mode === 'waitlist' ? t('booking.slots.option.waitlist', { time: slot.label }) : mode === null ? unavailableText(slot) : slot.label;
    const label = isEarliest ? `${base}, ${t('booking.slots.earliest')}` : base;
    return (
      <button
        key={slot.time}
        type="button"
        data-time={slot.time}
        disabled={mode === null}
        aria-pressed={selected}
        aria-label={label}
        title={label}
        onClick={() => onSelect(slot)}
        className={`bk-ease bk-spot bk-spot--green relative rounded-xl border font-bold tabular-nums inline-flex flex-col items-center justify-center whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769E8]/45 focus-visible:ring-offset-1 ${
          size === 'card' ? 'snap-start shrink-0 w-[88px] min-h-[60px] px-1 text-[17px]' : 'min-w-0 min-h-[52px] px-1 text-[16px] lg:text-[17px]'
        } ${
          selected
            ? 'bk-fill bk-settle'
            : mode === null
            ? 'bg-[#F2F4F8] border-[#E4E9F0] text-[#5B6B82] font-medium line-through cursor-not-allowed'
            : mode === 'waitlist'
            ? 'bg-gradient-to-b from-[#FFF8E6] to-[#FFF1D2] border-dashed border-[#D9A441] text-navy hover:border-[#B8862B]'
            : 'bg-[#EEF4FF] border-[#C9DAF3] text-navy hover:border-[#16A36A] hover:bg-[#EAF8F0] active:bg-[#EAF8F0]'
        }`}
      >
        {/* "Earliest" sits on the top edge, clear of the time */}
        {isEarliest && (
          <span
            className="absolute -top-2 left-1/2 -translate-x-1/2 px-1.5 py-px rounded-full bg-[#FFF1D2] border border-[#D9A441] text-[10px] leading-[14px] font-bold text-[#7A5410] no-underline whitespace-nowrap shadow-[0_1px_3px_rgba(122,84,16,0.18)]"
            aria-hidden="true"
          >
            {t('booking.slots.earliest')}
          </span>
        )}
        <span className="inline-flex items-center gap-1">
          {selected && <Check className="w-4 h-4" strokeWidth={3} aria-hidden="true" />}
          {shortTime(slot.time)}
        </span>
        {mode === 'waitlist' && (
          <span className={`inline-flex items-center gap-1 max-w-full truncate text-[11px] font-semibold ${selected ? 'text-white' : 'text-[#7A5410]'}`}>
            <Hourglass className="w-3 h-3 shrink-0" aria-hidden="true" />
            {t('booking.slots.waitlistTag')}
          </span>
        )}
      </button>
    );
  };

  /** Phones: left/right arrow keys move between enabled times in the row */
  const onRailKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const next = buttons[i + (e.key === 'ArrowRight' ? 1 : -1)];
    if (next) {
      e.preventDefault();
      next.focus();
    }
  };

  return (
    <div>
      {/* Phones: swipeable row */}
      <div className="sm:hidden">
        <p className="mb-1.5 flex items-center gap-1 text-[13px] font-medium text-[#4A5B75]">
          <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          {t('booking.slots.swipeHint')}
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </p>
        <div className="relative -mx-3">
          <div
            ref={railRef}
            role="group"
            aria-labelledby={labelId}
            onKeyDown={onRailKey}
            className="flex items-stretch gap-2 overflow-x-auto overscroll-x-contain snap-x snap-mandatory scroll-px-3 px-3 pt-3 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {groups.map(g => (
              <React.Fragment key={g.hour}>
                {/* Hour marker between the hours */}
                <span
                  className="shrink-0 self-center grid place-items-center min-w-[40px] h-[60px] px-1.5 rounded-xl bg-[#F4F8FE] border border-[#E3EBF6] text-[12px] font-bold text-navy tabular-nums text-center leading-tight"
                  aria-hidden="true"
                >
                  <span className="block w-1.5 h-1.5 mx-auto mb-1 rounded-full bg-[#D9A441]" />
                  {g.label}
                </span>
                {g.slots.map(slot => renderSlot(slot, 'card'))}
              </React.Fragment>
            ))}
          </div>
          {/* Soft fade at the right edge: more times this way */}
          <span className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent" aria-hidden="true" />
        </div>
      </div>

      {/* Tablet and desktop: one row per hour, the hour on the left (very long days scroll inside) */}
      <div role="group" aria-labelledby={labelId} className="hidden sm:block max-h-[440px] overflow-y-auto overscroll-contain -mx-1 px-1 pt-2">
        {groups.map(g => (
          <div key={g.hour} role="group" aria-label={g.label} className="flex items-start gap-2 lg:gap-3 py-1.5">
            <span className="w-12 lg:w-14 shrink-0 pt-[15px] text-[13px] lg:text-[14px] font-semibold text-[#5B6B82] tabular-nums whitespace-nowrap" aria-hidden="true">
              {g.label}
            </span>
            <div className="flex-1 grid grid-cols-6 md:grid-cols-3 lg:grid-cols-6 gap-x-1.5 lg:gap-x-2 gap-y-3">{g.slots.map(slot => renderSlot(slot, 'cell'))}</div>
          </div>
        ))}
      </div>

      {/* Colour key (each button also reads out its own state) */}
      <ul className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-[#4A5B75]" aria-hidden="true">
        <li className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-[4px] bg-[#EEF4FF] border border-[#C9DAF3]" />
          {t('booking.legend.open')}
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-[4px] bg-[#0F7F4F]" />
          {t('booking.legend.selected')}
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-[4px] bg-[#FFF1D2] border border-dashed border-[#D9A441]" />
          {t('booking.legend.waitlist')}
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-[4px] bg-[#F2F4F8] border border-[#E4E9F0]" />
          {t('booking.legend.unavailable')}
        </li>
      </ul>
    </div>
  );
};
