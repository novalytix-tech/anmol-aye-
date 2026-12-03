import React, { useId, useRef } from 'react';
import type { BranchId } from '../../data/clinicData';
import { clinicFor, useBranch } from '../../context/BranchContext';
import { useLang } from '../../lib/i18n';
import { PinIcon } from './WireIcons';

const OPTIONS: BranchId[] = ['yashoda', 'kidwai'];

interface BranchSelectorProps {
  variant?: 'hero' | 'full';
  className?: string;
}

/**
 * Clinic branch toggle (radio group with arrow-key navigation).
 */
export const BranchSelector: React.FC<BranchSelectorProps> = ({ variant = 'hero', className = '' }) => {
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
    <div className={className}>
      <span
        id={labelId}
        className={full ? 'block text-[13px] font-bold uppercase tracking-wider text-[#263B5B] mb-2' : 'sr-only'}
      >
        {t('branch.chooseClinic')}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        onKeyDown={onKeyDown}
        className={
          full
            ? 'grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#F5F9FF] border border-[#D7E4F5]'
            : 'grid grid-cols-2 lg:inline-grid lg:min-w-[360px] w-full lg:w-auto gap-1 p-1 rounded-full bg-white border border-[#D7E4F5] shadow-[0_4px_14px_rgba(16,43,96,0.07)]'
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
              className={
                full
                  ? `px-3 py-2.5 text-sm text-left rounded-xl font-semibold border transition-all duration-200 ${
                      checked
                        ? 'bg-[#0866E9] border-[#0866E9] text-white shadow-sm'
                        : 'bg-white border-[#D7E4F5] text-[#102B60] hover:border-[#0866E9] hover:bg-[#EAF3FF]'
                    }`
                  : `w-full px-3 sm:px-4 lg:px-5 min-h-[44px] rounded-full inline-flex items-center justify-center gap-1.5 text-[14px] sm:text-[15.5px] font-semibold whitespace-nowrap border transition-all duration-200 ${
                      checked
                        ? 'bg-[#0866E9] border-[#0866E9] text-white shadow-[0_3px_10px_rgba(8,102,233,0.28)]'
                        : 'bg-white border-transparent text-[#102B60] hover:bg-[#F5F9FF] hover:text-[#0866E9]'
                    }`
              }
            >
              {full ? (
                <>
                  <span className="block">{b.area}</span>
                  <span className={`block text-[12px] font-medium mt-0.5 ${checked ? 'text-white' : 'text-[#52647D]'}`}>{b.name}</span>
                </>
              ) : (
                <>
                  <PinIcon
                    size={16}
                    className={`shrink-0 transition-colors ${checked ? 'text-white' : 'text-[#647D9E]'}`}
                  />
                  <span>{b.area}</span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
