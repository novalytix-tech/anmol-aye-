import React, { useState, useEffect } from 'react';
import { useClinic, useDoctor } from '../context/BranchContext';
import { useLang } from '../lib/i18n';
import { BOOKING_HREF, goToBooking } from '../lib/router';
import { Phone, Calendar, ArrowUp } from 'lucide-react';
import { WhatsAppIcon } from './common/WhatsAppIcon';

export const FloatingQuickContact: React.FC = () => {
  const { t } = useLang();
  const clinic = useClinic();
  const doctor = useDoctor();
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
  const actionBase = "inline-flex items-center justify-center gap-2 h-10 min-w-10 px-3 sm:px-4 rounded-full text-ink text-sm font-semibold leading-none whitespace-nowrap transition-all active:scale-95";
  const iconBase = "w-4 h-4 shrink-0";

  const whatsappInquiryUrl = `https://wa.me/${clinic.whatsappNumber}?text=${encodeURIComponent(
    t('nav.whatsappInquiry', { clinic: clinic.name, doctor: doctor.name })
  )}`;

  return (
    <aside 
      aria-label={t('quick.label')}
      className="hidden lg:flex fixed bottom-4 right-4 z-40 flex-col items-end gap-2.5 animate-in fade-in slide-in-from-bottom-3 duration-300 float-contact"
    >
      {/* Floating Action Pill Container - every action shares one height, icon size and gap */}
      <div className="glass-nav flex items-center gap-1.5 p-1.5 rounded-full shadow-elevated border border-line">

        {/* Call Clinic Button */}
        <a
          href={`tel:${clinic.phones[0].raw}`}
          className={`${actionBase} bg-[#8B5E3C] hover:bg-[#744D30] !text-white shadow-[0_4px_12px_rgba(139,94,60,0.32)] hover:-translate-y-0.5`}
          aria-label={t('quick.callAria', { number: clinic.phones[0].number })}
        >
          {/* Rings every 6 s while the hero is on screen (index.css) */}
          <Phone className={`${iconBase} text-white anim-call-shake`} />
          <span className="hidden sm:inline">{t('quick.call')}</span>
        </a>

        {/* WhatsApp (green logo) */}
        <a
          href={whatsappInquiryUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${actionBase} bg-white border-2 border-[#25D366] text-[#102B60] hover:bg-[#25D366]/10 shadow-sm`}
          aria-label={t('nav.chatWhatsApp')}
        >
          <span className="icon-wa-badge w-6 h-6 shrink-0">
            <WhatsAppIcon variant="current" className="w-3.5 h-3.5 text-white" />
          </span>
          <span className="hidden sm:inline">{t('common.whatsapp')}</span>
        </a>

        {/* Book Appointment Scroll */}
        <a
          href={BOOKING_HREF}
          onClick={goToBooking}
          className={`${actionBase} btn-book-glow !text-white`}
          aria-label={t('quick.bookAria')}
        >
          <Calendar className={`${iconBase} text-white`} />
          <span className="hidden sm:inline">{t('quick.book')}</span>
        </a>

        {/* Scroll to Top */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="inline-flex items-center justify-center h-10 w-10 shrink-0 rounded-full text-muted hover:text-ink hover:bg-blue-soft transition-colors"
          aria-label={t('quick.top')}
        >
          <ArrowUp className={iconBase} />
        </button>

      </div>
    </aside>
  );
};

