import React, { useState, useEffect } from 'react';
import { EyeLogo } from './common/EyeLogo';
import { WhatsAppIcon } from './common/WhatsAppIcon';
import { BranchToggle } from './common/BranchToggle';
import { useClinic } from '../context/BranchContext';
import { Phone, Calendar, Menu, X, ChevronRight } from 'lucide-react';

export const Navbar: React.FC = () => {
  const clinic = useClinic();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle escape key to close menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  // Lock body scroll cleanly
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.classList.add('overflow-hidden');
    } else {
      document.body.classList.remove('overflow-hidden');
    }
    return () => {
      document.body.classList.remove('overflow-hidden');
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { label: "Home", href: "#hero" },
    { label: "About Doctor", href: "#about-doctor" },
    { label: "Eye Care Services", href: "#services" },
    { label: "Patient Guide", href: "#patient-guide" },
    { label: "Symptom Checklist", href: "#vision-checklist" },
    { label: "Location & Timings", href: "#location" },
    { label: "FAQs", href: "#faqs" },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    document.body.classList.remove('overflow-hidden');

    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);

    if (element) {
      setTimeout(() => {
        const navHeight = 75;
        const elementPosition = element.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: Math.max(0, elementPosition - navHeight),
          behavior: 'smooth'
        });
      }, 60);
    }
  };

  const whatsappInquiryUrl = `https://wa.me/${clinic.whatsappNumber}?text=${encodeURIComponent(
    `Hello ${clinic.name}, I would like to inquire about an eye appointment with Dr. Deepa Tewari.`
  )}`;

  return (
    <>
      <header 
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isScrolled 
            ? 'glass-nav py-2.5' 
            : 'glass-nav py-3.5'
        }`}
      >
        <div className="site-container">
          <div className="flex items-center justify-between gap-4">
            
            {/* Brand Logo & Title */}
            <a 
              href="#hero" 
              onClick={(e) => handleNavClick(e, '#hero')}
              className="flex items-center gap-3 shrink-0 group focus:outline-none focus:ring-2 focus:ring-teal rounded-lg p-1"
            >
              <EyeLogo className="w-11 h-11 sm:w-12 sm:h-12 transition-transform group-hover:scale-105 drop-shadow-sm" />
              <div className="whitespace-nowrap">
                <span className="font-display font-bold text-lg sm:text-xl text-navy tracking-tight block leading-tight">
                  {clinic.name}
                </span>
                <span className="text-xs text-steel tracking-wide block font-medium">
                  {clinic.area} · Kanpur
                </span>
              </div>
            </a>

            {/* Desktop Navigation Links */}
            <nav className="hidden xl:flex items-center gap-6 2xl:gap-7 whitespace-nowrap" aria-label="Main Navigation">
              {navLinks.slice(0, 6).map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  // The logo already links home, so "Home" only shows where there's room
                  className={`${link.href === '#hero' ? 'hidden 2xl:inline' : ''} text-sm font-medium text-charcoal-muted hover:text-teal transition-colors py-1 relative after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-teal hover:after:w-full after:transition-all`}
                >
                  {link.label}
                </a>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden sm:flex items-center gap-3 whitespace-nowrap">
              <BranchToggle className="hidden md:inline-flex" labelClassName="xl:hidden 2xl:inline" />
              <a
                href={`tel:${clinic.phones[0].raw}`}
                className="hidden lg:inline-flex xl:hidden 2xl:inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-navy hover:text-teal transition-colors rounded-lg border border-steel/30 hover:border-teal/50 hover:bg-white/60"
                title="Call Clinic"
              >
                <Phone className="w-3.5 h-3.5 text-teal" />
                <span>{clinic.phones[0].number}</span>
              </a>

              <a
                href="#appointment"
                onClick={(e) => handleNavClick(e, '#appointment')}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white liquid-btn bg-teal hover:bg-teal-hover transition-all rounded-lg shadow-sm hover:shadow active:scale-[0.99]"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Book Appointment</span>
              </a>
            </div>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className="xl:hidden relative z-50 p-2.5 rounded-xl text-navy hover:text-teal bg-white/80 border border-steel/20 shadow-subtle hover:bg-white focus:outline-none focus:ring-2 focus:ring-teal transition-all active:scale-95"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6 text-teal" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>

          </div>
        </div>
      </header>

      {/* Fully Functional Mobile Navigation Drawer & Backdrop */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex justify-end animate-in fade-in duration-200">
          
          {/* Dark Backdrop */}
          <div 
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-navy-dark/60 backdrop-blur-sm transition-opacity"
            aria-hidden="true"
          />

          {/* Drawer Container */}
          <div 
            className="relative w-full max-w-sm glass-strong h-full shadow-2xl flex flex-col justify-between overflow-y-auto p-6 z-10 animate-in slide-in-from-right duration-300"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation Menu"
          >
            <div>
              {/* Drawer Top Header */}
              <div className="flex items-center justify-between pb-5 border-b border-warm-border">
                <div className="flex items-center gap-2.5">
                  <EyeLogo className="w-10 h-10" />
                  <div>
                    <span className="font-display font-bold text-base text-navy block leading-tight">
                      {clinic.name}
                    </span>
                    <span className="text-xs text-teal font-medium block">
                      {clinic.area} · Kanpur
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-xl text-steel hover:text-navy bg-white border border-steel/20 hover:bg-warm-card transition-colors"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Clinic location switch */}
              <BranchToggle variant="row" className="mt-5" />

              {/* Mobile Nav Links */}
              <nav className="mt-5 space-y-1" aria-label="Mobile Navigation Links">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href)}
                    className="flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold text-navy hover:text-teal hover:bg-white transition-all border border-transparent hover:border-warm-border"
                  >
                    <span>{link.label}</span>
                    <ChevronRight className="w-4 h-4 text-steel-light" />
                  </a>
                ))}
              </nav>

              {/* Quick Mobile Action Buttons */}
              <div className="mt-6 pt-5 border-t border-warm-border space-y-2.5">
                <a
                  href="#appointment"
                  onClick={(e) => handleNavClick(e, '#appointment')}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl liquid-btn bg-teal hover:bg-teal-hover text-white text-sm font-semibold shadow-sm transition-all"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Request an Appointment</span>
                </a>

                <a
                  href={whatsappInquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white text-sm font-semibold shadow-sm transition-all"
                >
                  <WhatsAppIcon variant="brand" className="w-5 h-5 shrink-0" />
                  <span>Chat on WhatsApp</span>
                </a>

                <a
                  href={`tel:${clinic.phones[0].raw}`}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white border border-steel/30 text-navy text-xs font-semibold hover:border-teal transition-all"
                >
                  <Phone className="w-4 h-4 text-teal" />
                  <span>Call {clinic.phones[0].number}</span>
                </a>
              </div>
            </div>

            {/* Bottom Clinic Info in Drawer */}
            <div className="pt-6 mt-6 border-t border-warm-border/80 text-xs text-steel leading-relaxed">
              <p className="font-semibold text-navy">Dr. Deepa Tewari (MBBS, DNB)</p>
              <p className="mt-0.5">{clinic.address.street}, {clinic.area}, Kanpur</p>
              <p className="text-teal font-medium mt-1">Timings: Mon – Sat: {clinic.hours} · Sunday closed</p>
            </div>

          </div>

        </div>
      )}
    </>
  );
};
