import React, { useId, useRef } from 'react';
import { BRANCHES, BranchId } from '../../data/clinicData';

const OPTIONS: { id: BranchId; label: string; title: string }[] = [
  { id: 'yashoda', label: 'Yashoda Nagar', title: `${BRANCHES.yashoda.name}, ${BRANCHES.yashoda.area}` },
  { id: 'kidwai', label: 'Kidwai Nagar', title: `${BRANCHES.kidwai.name}, ${BRANCHES.kidwai.area}` },
];

const STORAGE_KEY = 'aec-reception-branch';
const istHour = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', hourCycle: 'h23' });

/** First load of the day: Yashoda Nagar (morning clinic) before 4 PM India time, Kidwai Nagar (evening) after. */
export const defaultBranchByTime = (): BranchId => (Number(istHour.format(new Date())) < 16 ? 'yashoda' : 'kidwai');

/** The branch remembered for this tab, or the time-of-day default */
export const readBranchChoice = (): BranchId => {
  try {
    const v = window.sessionStorage.getItem(STORAGE_KEY);
    if (v === 'yashoda' || v === 'kidwai') return v;
  } catch {
    // storage blocked
  }
  return defaultBranchByTime();
};

export const storeBranchChoice = (v: BranchId) => {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, v);
  } catch {
    // storage blocked: the choice lasts until reload
  }
};

interface BranchToggleProps {
  value: BranchId;
  onChange: (v: BranchId) => void;
  /** Active bookings (Confirmed + Waitlisted) per branch for the selected date; 0 hides the badge */
  counts?: Partial<Record<BranchId, number>>;
  /** Full-width row (under 768px) instead of the compact header control */
  fullWidth?: boolean;
  className?: string;
}

/**
 * Which clinic the dashboard shows: a radio group (arrow keys, Home/End) styled like the public
 * site's branch switcher, with a count badge so bookings at the other clinic are never missed.
 */
export const BranchToggle: React.FC<BranchToggleProps> = ({ value, onChange, counts = {}, fullWidth, className = '' }) => {
  const labelId = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (index: number) => {
    const i = (index + OPTIONS.length) % OPTIONS.length;
    onChange(OPTIONS[i].id);
    refs.current[i]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const current = OPTIONS.findIndex(o => o.id === value);
    const moves: Record<string, number> = {
      ArrowRight: current + 1,
      ArrowDown: current + 1,
      ArrowLeft: current - 1,
      ArrowUp: current - 1,
      Home: 0,
      End: OPTIONS.length - 1,
    };
    if (e.key in moves) {
      e.preventDefault();
      select(moves[e.key]);
    }
  };

  return (
    <div className={className}>
      <span id={labelId} className="sr-only">
        Clinic
      </span>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        onKeyDown={onKeyDown}
        className={`p-0.5 rounded-lg bg-white border border-steel-border ${fullWidth ? 'grid grid-cols-2' : 'inline-flex'}`}
      >
        {OPTIONS.map((o, i) => {
          const checked = o.id === value;
          const n = counts[o.id] ?? 0;
          return (
            <button
              key={o.id}
              ref={el => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              title={o.title}
              onClick={() => onChange(o.id)}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal/40 ${
                checked ? 'bg-teal text-white shadow-sm' : 'text-navy hover:bg-warm-card'
              }`}
            >
              {o.label}
              {n > 0 && (
                <>
                  <span
                    aria-hidden="true"
                    className={`min-w-[1.25rem] px-1.5 rounded-full text-[11px] leading-5 font-bold text-center ${
                      checked ? 'bg-white/25 text-white' : 'bg-teal-subtle text-teal-dark'
                    }`}
                  >
                    {n}
                  </span>
                  <span className="sr-only">, {n} active booking{n === 1 ? '' : 's'}</span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
