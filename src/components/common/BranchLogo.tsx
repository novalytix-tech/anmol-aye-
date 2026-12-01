import React from 'react';
import type { BranchId } from '../../data/clinicData';
import { useOptionalBranch } from '../../context/BranchContext';

/** Artwork per branch (public/brand). Both are 112px tall; the names are part of the artwork. */
export const BRANCH_LOGOS: Record<BranchId, { file: string; width: number; height: number; alt: string }> = {
  yashoda: { file: 'anmol', width: 449, height: 112, alt: 'Anmol Eye Clinic' },
  kidwai: { file: 'hemlata', width: 549, height: 112, alt: 'Hemlata Clinic' },
};

interface BranchLogoProps {
  /** Branch to show; defaults to the branch selected on the site (useBranch). */
  branch?: BranchId;
  /** Set the height here (e.g. "h-9 lg:h-11"); width follows the artwork. */
  className?: string;
}

/**
 * The selected clinic's logo: animated (a blink every ~3.6 s), or the still PNG for visitors who
 * prefer reduced motion. Only the shown branch's file is requested; the other loads when the
 * branch changes.
 */
export const BranchLogo: React.FC<BranchLogoProps> = ({ branch, className = '' }) => {
  const ctx = useOptionalBranch();
  const id: BranchId = branch ?? ctx?.branchId ?? 'yashoda';
  const logo = BRANCH_LOGOS[id];
  return (
    // key: a new <picture> per branch, so the browser re-picks the source on every switch
    <picture key={id} className="block shrink-0">
      <source srcSet={`/brand/${logo.file}-logo.png`} media="(prefers-reduced-motion: reduce)" />
      <img
        src={`/brand/${logo.file}-logo-blink.webp`}
        alt={logo.alt}
        width={logo.width}
        height={logo.height}
        decoding="async"
        className={`w-auto max-w-none ${className}`}
      />
    </picture>
  );
};
