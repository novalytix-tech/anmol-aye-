import React, { useState } from 'react';
import { useClinic } from '../context/BranchContext';
import { X, ExternalLink } from 'lucide-react';

export const ConceptReviewBanner: React.FC = () => {
  const clinic = useClinic();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <aside 
      aria-label="Website Concept Review Notice" 
      className="bg-navy-dark text-warm-ivory text-xs border-b border-navy-light/60 py-2 px-4 transition-all relative z-50"
    >
      <div className="site-container flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-gold/20 text-gold-light border border-gold/40 text-xs font-medium tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse"></span>
            Concept Preview
          </span>
          <p className="text-steel-subtle leading-normal">
            <strong className="text-white font-medium">Agency Design Concept</strong> for {clinic.name}, {clinic.area}, Kanpur. Business details & consultation hours are subject to doctor verification before live launch.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-steel-light shrink-0">
          <a 
            href={clinic.justDialRefUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="hover:text-gold-light transition-colors inline-flex items-center gap-1 underline underline-offset-2"
          >
            <span>Justdial Source Reference</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <button 
            onClick={() => setDismissed(true)}
            aria-label="Dismiss banner"
            className="hover:text-white transition-colors p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
