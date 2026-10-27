import React, { useState, useEffect } from 'react';
import { CLINIC_INFO } from '../data/clinicData';
import { Phone, Calendar, ArrowUp } from 'lucide-react';
import { WhatsAppIcon } from './common/WhatsAppIcon';

export const FloatingQuickContact: React.FC = () => {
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

  const whatsappInquiryUrl = `https://wa.me/${CLINIC_INFO.whatsappNumber}?text=${encodeURIComponent(
    "Hello Anmol Eye Clinic, I would like to inquire about an eye appointment with Dr. Deepa Tewari."
  )}`;

  return (
    <aside 
      aria-label="Quick Contact Actions"
      className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 animate-in fade-in slide-in-from-bottom-3 duration-300"
    >
      {/* Floating Action Pill Container */}
      <div className="flex items-center gap-2 p-1.5 rounded-full bg-navy/90 backdrop-blur-md shadow-elevated border border-white/20 text-white">
        
        {/* Call Clinic Button */}
        <a
          href={`tel:${CLINIC_INFO.phones[0].raw}`}
          className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-teal hover:bg-teal-light text-white text-xs font-semibold transition-all shadow-sm active:scale-95"
          aria-label="Call clinic directly"
        >
          <Phone className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Call Clinic</span>
        </a>

        {/* WhatsApp Button with Original Logo */}
        <a
          href={whatsappInquiryUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-semibold transition-all shadow-sm active:scale-95 group"
          aria-label="Chat on WhatsApp"
        >
          <WhatsAppIcon variant="brand" className="w-4 h-4 shrink-0 shadow-sm" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>

        {/* Book Appointment Scroll */}
        <a
          href="#appointment"
          className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-all active:scale-95"
          aria-label="Go to appointment form"
        >
          <Calendar className="w-3.5 h-3.5 text-gold" />
          <span className="hidden md:inline">Book</span>
        </a>

        {/* Scroll to Top */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="p-2 rounded-full hover:bg-white/10 text-steel-subtle hover:text-white transition-colors"
          aria-label="Scroll to top of page"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>

      </div>
    </aside>
  );
};

