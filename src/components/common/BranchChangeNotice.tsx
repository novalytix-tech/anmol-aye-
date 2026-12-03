import React, { useEffect, useRef, useState } from 'react';
import { useBranch } from '../../context/BranchContext';
import { useLang } from '../../lib/i18n';

/** A brief "Showing Hemlata Clinic, Kidwai Nagar" pill when the visitor switches clinic. */
export const BranchChangeNotice: React.FC = () => {
  const { branchId, clinic } = useBranch();
  const { t } = useLang();
  const previous = useRef(branchId);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (previous.current === branchId) return; // first render (and StrictMode re-runs) stay quiet
    previous.current = branchId;
    setMessage(t('branch.showing', { name: clinic.name, area: clinic.area }));
    const timer = window.setTimeout(() => setMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [branchId, clinic.name, clinic.area, t]);

  return (
    // Phones: near the bottom (above the floating contact bar) so it never covers the menu's clinic chooser.
    <div aria-live="polite" className="fixed bottom-[calc(var(--tabbar-h)+12px)] lg:bottom-auto lg:top-24 inset-x-0 z-[60] flex justify-center px-4 pointer-events-none">
      {message && (
        <p className="px-4 py-2 rounded-full bg-white text-ink border border-line text-sm font-medium shadow-elevated">
          {message}
        </p>
      )}
    </div>
  );
};
