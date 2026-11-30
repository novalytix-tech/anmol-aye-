import React from 'react';
import { MapPin } from 'lucide-react';
import { BRANCHES } from '../../data/clinicData';
import { useBranch } from '../../context/BranchContext';

interface BranchToggleProps {
  /** 'pill' sits in the header; 'row' is the full-width version for the mobile drawer */
  variant?: 'pill' | 'row';
  className?: string;
  /** Extra classes for the pill's text label, e.g. to hide it where the header is tight */
  labelClassName?: string;
}

/**
 * Switch between the Yashoda Nagar clinic (off) and the Kidwai Nagar clinic (on).
 * Every name / address on the page follows this via BranchContext.
 */
export const BranchToggle: React.FC<BranchToggleProps> = ({ variant = 'pill', className = '', labelClassName = '' }) => {
  const { branchId, setBranch } = useBranch();
  const isOn = branchId === 'kidwai';
  const alt = BRANCHES.kidwai;

  const toggle = () => setBranch(isOn ? 'yashoda' : 'kidwai');

  const track = (
    <span
      aria-hidden="true"
      className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-colors duration-300 ${
        isOn
          ? 'bg-teal border-teal-hover shadow-[inset_0_1px_2px_rgba(0,0,0,0.25)]'
          : 'bg-steel/20 border-white shadow-[inset_0_1px_3px_rgba(5,5,5,0.15)]'
      }`}
    >
      <span
        className={`absolute top-1/2 left-0.5 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow-[0_2px_6px_rgba(5,5,5,0.25),inset_0_1px_0_rgba(255,255,255,1)] transition-[translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOn ? '[translate:20px_0]' : '[translate:0_0]'
        }`}
      />
    </span>
  );

  if (variant === 'row') {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={isOn}
        onClick={toggle}
        className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white/70 border border-white shadow-liquid text-left transition-colors hover:bg-white ${className}`}
      >
        <span className="flex items-start gap-2.5">
          <MapPin className="w-4 h-4 text-teal shrink-0 mt-0.5" />
          <span>
            <span className="block text-sm font-semibold text-navy">{alt.name} · {alt.area}</span>
            <span className="block text-xs text-steel">Show the {alt.area} clinic address</span>
          </span>
        </span>
        {track}
      </button>
    );
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-label={`Show ${alt.name}, ${alt.area}`}
      title={isOn ? `Showing ${alt.name}, ${alt.area}` : `Switch to ${alt.name}, ${alt.area}`}
      onClick={toggle}
      className={`inline-flex items-center gap-2 pl-3 pr-1.5 py-1.5 rounded-full bg-white/70 backdrop-blur-md border border-white shadow-liquid text-xs font-semibold text-navy whitespace-nowrap transition-colors hover:bg-white ${className}`}
    >
      <MapPin className={`w-3.5 h-3.5 shrink-0 transition-colors ${isOn ? 'text-teal' : 'text-steel'}`} />
      <span className={labelClassName}>{alt.area}</span>
      {track}
    </button>
  );
};
