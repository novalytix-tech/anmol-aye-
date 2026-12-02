import React from 'react';
import { AlertCircle, Calendar, Clock, Hourglass, Phone, RefreshCw } from 'lucide-react';
import type { ApiError, AvailabilityData, AvailabilitySlot } from '../../types';
import { bookableCount, slotMode, unavailableReason, unavailableTag } from '../../lib/slots';

interface SlotPickerProps {
  data: AvailabilityData | null;
  status: 'loading' | 'ready' | 'error';
  loadError: ApiError | null;
  onRetry: () => void;
  selectedDate: string;
  selectedTime: string;
  joinWaitlist: boolean;
  onSelectDate: (date: string) => void;
  onSelectSlot: (slot: AvailabilitySlot) => void;
  /** Validation error for the slot ("Please choose a time slot.") */
  fieldError?: string;
  /** Message after the slot list changed under the patient, plus an optional waitlist offer */
  notice?: React.ReactNode;
  callHref: string;
  callLabel: string;
}

const labelClass = 'block text-xs font-semibold text-navy uppercase tracking-wider mb-1.5';

export const SlotPicker: React.FC<SlotPickerProps> = ({
  data,
  status,
  loadError,
  onRetry,
  selectedDate,
  selectedTime,
  joinWaitlist,
  onSelectDate,
  onSelectSlot,
  fieldError,
  notice,
  callHref,
  callLabel,
}) => {
  const days = data?.days ?? [];
  const day = days.find(d => d.date === selectedDate);
  const showSkeleton = !data && status === 'loading';
  const showError = status === 'error';

  return (
    <div className="space-y-4" aria-busy={status === 'loading'}>
      {/* Date chips */}
      <div role="group" aria-labelledby="slot-date-label">
        <span id="slot-date-label" className={labelClass}>
          <Calendar className="inline w-3.5 h-3.5 -mt-0.5 mr-1 text-steel" aria-hidden="true" />
          Preferred Date <span className="text-red-500">*</span>
        </span>
        {showSkeleton ? (
          <div className="grid grid-cols-3 gap-2" aria-hidden="true">
            {[0, 1, 2].map(i => (
              <div key={i} className="h-[58px] rounded-xl bg-steel/15 animate-pulse" />
            ))}
          </div>
        ) : (
          days.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {days.map(d => {
                const selected = d.date === selectedDate;
                const open = d.slots.filter(s => s.status === 'available').length;
                const waitlistOnly = open === 0 && bookableCount(d) > 0;
                return (
                  <button
                    key={d.date}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onSelectDate(d.date)}
                    className={`min-h-[58px] px-1.5 py-2 rounded-xl border text-center transition-all ${
                      selected
                        ? 'bg-teal border-teal text-white shadow-md'
                        : 'bg-warm-ivory/50 border-steel/30 text-navy hover:border-teal hover:bg-white'
                    }`}
                  >
                    <span className="block text-[11px] font-semibold uppercase tracking-wide opacity-80">
                      {d.isToday ? 'Today' : ' '}
                    </span>
                    <span className="block text-sm font-semibold leading-tight">{d.label}</span>
                    <span className={`block text-[11px] mt-0.5 ${selected ? 'text-white/85' : 'text-steel'}`}>
                      {open > 0 ? `${open} open` : waitlistOnly ? 'Waitlist only' : 'No slots'}
                    </span>
                  </button>
                );
              })}
            </div>
          )
        )}
      </div>

      {/* Time slots */}
      <div role="group" aria-labelledby="slot-time-label">
        <span id="slot-time-label" className={labelClass}>
          <Clock className="inline w-3.5 h-3.5 -mt-0.5 mr-1 text-steel" aria-hidden="true" />
          Time Slot <span className="text-red-500">*</span>
        </span>

        {showSkeleton && (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="h-[52px] rounded-xl bg-steel/15 animate-pulse" />
            ))}
          </div>
        )}

        {showError && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 space-y-3">
            <p className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{loadError?.error ?? 'We could not load the available times.'}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-red-200 text-red-700 font-semibold text-xs hover:bg-red-100"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Retry
              </button>
              <a
                href={callHref}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-steel/30 text-navy font-medium text-xs hover:border-teal"
              >
                <Phone className="w-3.5 h-3.5 text-teal" aria-hidden="true" />
                {callLabel}
              </a>
            </div>
          </div>
        )}

        {!showSkeleton && !showError && day && bookableCount(day) === 0 && (
          <p className="p-4 rounded-xl bg-warm-card border border-warm-border text-sm text-charcoal-muted">
            No online slots are left on {day.label}. Please choose another day, or{' '}
            <a href={callHref} className="text-teal font-semibold underline underline-offset-2">
              call the clinic
            </a>
            .
          </p>
        )}

        {!showSkeleton && !showError && day && bookableCount(day) > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {day.slots.map(slot => {
              const mode = slotMode(slot);
              const selected = slot.time === selectedTime && mode !== null && (mode === 'waitlist') === joinWaitlist;

              if (mode === null) {
                return (
                  <button
                    key={slot.time}
                    type="button"
                    aria-disabled="true"
                    aria-pressed={false}
                    aria-label={`${slot.label}, unavailable: ${unavailableReason(slot)}`}
                    onClick={e => e.preventDefault()}
                    className="min-h-[52px] px-1 py-1.5 rounded-xl border border-steel/15 bg-steel/10 text-steel-light cursor-not-allowed text-center"
                  >
                    <span className="block text-sm font-medium line-through decoration-steel-light/60">{slot.label}</span>
                    <span className="block text-[11px]">{unavailableTag(slot)}</span>
                  </button>
                );
              }

              const isWaitlist = mode === 'waitlist';
              const ariaLabel = isWaitlist
                ? `${slot.label}, fully booked. Join waitlist, ${slot.waitlistCount} already waiting`
                : `${slot.label}, available`;
              const tone = selected
                ? isWaitlist
                  ? 'bg-teal-dark border-teal-dark text-white shadow-md'
                  : 'bg-teal border-teal text-white shadow-md'
                : isWaitlist
                ? 'bg-teal-subtle/70 border-dashed border-teal/60 text-teal-dark hover:bg-teal-subtle'
                : 'bg-warm-ivory/50 border-steel/30 text-navy hover:border-teal hover:bg-white';

              return (
                <button
                  key={slot.time}
                  type="button"
                  aria-pressed={selected}
                  aria-label={ariaLabel}
                  onClick={() => onSelectSlot(slot)}
                  className={`min-h-[52px] px-1 py-1.5 rounded-xl border text-center transition-all active:scale-[0.98] ${tone}`}
                >
                  <span className="block text-sm font-semibold">{slot.label}</span>
                  {isWaitlist && (
                    <span className="flex items-center justify-center gap-0.5 text-[11px] font-medium">
                      <Hourglass className="w-3 h-3" aria-hidden="true" />
                      Join waitlist
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {fieldError && (
          <p id="slot-error" role="alert" className="mt-2 text-xs text-red-600 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{fieldError}</span>
          </p>
        )}

        {/* Always mounted so screen readers announce changes */}
        <div aria-live="polite" className="empty:hidden mt-2">
          {notice}
        </div>
      </div>
    </div>
  );
};
