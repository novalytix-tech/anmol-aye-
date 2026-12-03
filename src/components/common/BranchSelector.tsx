import React, { useId, useRef } from 'react';
import type { BranchId } from '../../data/clinicData';
import { clinicFor, useBranch } from '../../context/BranchContext';
import { useLang } from '../../lib/i18n';

const OPTIONS: BranchId[] = ['yashoda', 'kidwai'];

interface BranchSelectorProps {
  /** compact: "Clinic:" + small segmented control (navbar). full: full-width with "Choose clinic" heading (menu). */
  variant?: 'compact' | 'full';
  className?: string;
}

/**
 * Which clinic the page shows. A radio group (arrow keys, Home/End) styled as a segmented control.
 * Changing it updates every branch-dependent detail through BranchContext.
 */
export const BranchSelector: React.FC<BranchSelectorProps> = ({ variant = 'compact', className = '' }) => {
  const { branchId, setBranch } = useBranch();
  const { t, lang } = useLang();
  const labelId = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (index: number) => {
    const next = (index + OPTIONS.length) % OPTIONS.length;
    setBranch(OPTIONS[next]);
    refs.current[next]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const current = OPTIONS.indexOf(branchId);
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

  const full = variant === 'full';

  return (
    <div className={full ? className : `items-center gap-2 ${className}`}>
      <span
        id={labelId}
        className={full ? 'block text-xs font-semibold uppercase tracking-wider text-steel mb-2' : 'text-xs font-semibold text-steel'}
      >
        {full ? t('branch.chooseClinic') : t('branch.clinicLabel')}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        onKeyDown={onKeyDown}
        className={
          full
            ? 'grid grid-cols-2 gap-1 p-1 rounded-xl bg-steel/10 border border-steel/15'
            : 'inline-flex p-0.5 rounded-lg bg-white/80 border border-steel/25 shadow-subtle'
        }
      >
        {OPTIONS.map((id, i) => {
          const b = clinicFor(id, lang);
          const checked = id === branchId;
          return (
            <button
              key={id}
              ref={el => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              title={`${b.name}, ${b.area}`}
              onClick={() => setBranch(id)}
              className={`rounded-md font-semibold whitespace-nowrap transition-colors ${
                full ? 'px-3 py-2.5 text-sm text-left rounded-lg' : 'px-2.5 py-1.5 text-xs'
              } ${checked ? 'bg-teal text-white shadow-sm' : 'text-navy hover:bg-white'}`}
            >
              <span className="block">{b.area}</span>
              {full && (
                <span className={`block text-[11px] font-medium mt-0.5 ${checked ? 'text-white/85' : 'text-steel'}`}>{b.name}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
