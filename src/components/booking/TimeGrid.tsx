import React from 'react';
import { Trans } from 'react-i18next';
import { Hourglass } from 'lucide-react';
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

/**
 * Starting times of the chosen day, straight from the backend (labels and states): available, selected,
 * full with an open waitlist (hourglass), or unavailable (greyed, cannot be picked).
 */
export const TimeGrid: React.FC<TimeGridProps> = ({ day, selectedTime, joinWaitlist, onSelect, callHref, labelId }) => {
  const { t, formatDate } = useLang();

  if (!day) {
    return <p className="py-3 text-[15px] text-muted">{t('booking.slots.pickDateFirst')}</p>;
  }

  if (bookableCount(day) === 0) {
    return (
      <p className="p-4 rounded-xl bg-[#F5F8FC] border border-[#E5EAF1] text-[15px] text-body">
        <Trans
          t={t}
          i18nKey="booking.slots.noneLeft"
          values={{ date: formatDate(day.date) }}
          components={{ call: <a href={callHref} className="text-blue font-semibold underline underline-offset-2" /> }}
        />
      </p>
    );
  }

  const unavailableText = (slot: AvailabilitySlot) =>
    slot.status === 'past'
      ? t('booking.slots.option.past', { time: slot.label })
      : slot.status === 'blocked'
      ? t('booking.slots.option.blocked', { time: slot.label })
      : t('booking.slots.option.full', { time: slot.label });

  return (
    <div role="group" aria-labelledby={labelId} className="grid grid-cols-3 min-[400px]:grid-cols-4 sm:grid-cols-5 lg:grid-cols-4 xl:grid-cols-5 gap-2">
      {day.slots.map(slot => {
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
            onClick={() => onSelect(slot)}
            className={`h-12 px-1 rounded-xl border text-[15px] font-medium inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors ${
              selected
                ? 'bg-blue border-blue text-white'
                : mode === null
                ? 'bg-[#F5F8FC] border-[#E5EAF1] text-[#A3AEBF] line-through cursor-not-allowed'
                : mode === 'waitlist'
                ? 'bg-white border-dashed border-[#C5D2E3] text-navy hover:border-blue'
                : 'bg-white border-[#E5EAF1] text-navy hover:border-blue'
            }`}
          >
            {slot.label}
            {mode === 'waitlist' && <Hourglass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
};
