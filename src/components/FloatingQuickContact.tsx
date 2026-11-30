import React, { useState, useEffect } from 'react';
import { useClinic } from '../context/BranchContext';
import { Phone, Calendar, ArrowUp } from 'lucide-react';
import { WhatsAppIcon } from './common/WhatsAppIcon';

export const FloatingQuickContact: React.FC = () => {
  const clinic = useClinic();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show when scrolled down past hero
      setIsVisible(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!isVisible) return null;

  // Shared sizing so all pills line up: icon-only circles on phones, labelled pills from sm up
  const actionBase = "inline-flex items-center justify-center gap-2 h-10 min-w-10 px-3 sm:px-4 rounded-full text-white text-sm font-semibold leading-none whitespace-nowrap transition-all active:scale-95";
  const iconBase = "w-4 h-4 shrink-0";

  const whatsappInquiryUrl = `https://wa.me/${clinic.whatsappNumber}?text=${encodeURIComponent(
    `Hello ${clinic.name}, I would like to inquire about an eye appointment with Dr. Deepa Tewari.`
  )}`;

  return (
    <aside 
      aria-label="Quick Contact Actions"
      className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 animate-in fade-in slide-in-from-bottom-3 duration-300"
    >
      {/* Floating Action Pill Container - every action shares one height, icon size and gap */}
      <div className="glass-dark bg-navy/85 flex items-center gap-1.5 p-1.5 rounded-full shadow-elevated text-white">

        {/* Call Clinic Button */}
        <a
          href={`tel:${clinic.phones[0].raw}`}
          className={`${actionBase} liquid-btn bg-teal hover:bg-teal-hover shadow-sm`}
          aria-label="Call clinic directly"
        >
          <Phone className={iconBase} />
          <span className="hidden sm:inline">Call Clinic</span>
        </a>

        {/* WhatsApp Button with Original Logo */}
        <a
          href={whatsappInquiryUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${actionBase} bg-[#25D366] hover:bg-[#20ba5a] shadow-sm`}
          aria-label="Chat on WhatsApp"
        >
          <WhatsAppIcon variant="brand" className={iconBase} />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>

        {/* Book Appointment Scroll */}
        <a
          href="#appointment"
          className={`${actionBase} bg-white/10 hover:bg-white/20 border border-white/15`}
          aria-label="Go to appointment form"
        >
          <Calendar className={`${iconBase} text-teal-light`} />
          <span className="hidden sm:inline">Book</span>
        </a>

        {/* Scroll to Top */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="inline-flex items-center justify-center h-10 w-10 shrink-0 rounded-full text-steel-subtle hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Scroll to top of page"
        >
          <ArrowUp className={iconBase} />
        </button>

      </div>
    </aside>
  );
};

