import React, { useState, useEffect } from 'react';
import { WhatsAppIcon } from './common/WhatsAppIcon';
import { DoctorBrand } from './common/DoctorBrand';
import { BranchSelector } from './common/BranchSelector';
import { BranchChangeNotice } from './common/BranchChangeNotice';
import { StaffLoginLink } from './common/StaffLoginLink';
import { useClinic } from '../context/BranchContext';
import { useBranchSchedule } from '../lib/schedule';
import { Phone, Calendar, Menu, X, ChevronRight, ChevronDown } from 'lucide-react';

export const Navbar: React.FC = () => {
  const clinic = useClinic();
  const schedule = useBranchSchedule(clinic.id);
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

  // short: the desktop label below 2xl, so the bar never wraps between 1280px and 1535px
  const navLinks = [
    { label: "Home", short: "Home", href: "#hero" },
    { label: "About Doctor", short: "About", href: "#about-doctor" },
    { label: "Eye Care Services", short: "Services", href: "#services" },
    { label: "Patient Guide", short: "Guide", href: "#patient-guide" },
    { label: "Symptom Checklist", short: "Checklist", href: "#vision-checklist" },
    { label: "Location & Timings", short: "Location", href: "#location" },
    { label: "FAQs", short: "FAQs", href: "#faqs" },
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
          <div className="flex items-center justify-between gap-2 sm:gap-3 xl:gap-4">

            {/* Brand: Dr. Deepa Tewari (links home). The eye mark hides below 380px so the name fits
                beside the clinic chip and menu button. */}
            <a
              href="/"
              onClick={(e) => handleNavClick(e, '#hero')}
              aria-label={`Dr. Deepa Tewari, Eye Surgeon: home`}
              className="flex items-center self-center min-w-0 shrink rounded-lg p-1 -m-1 focus:outline-none focus:ring-2 focus:ring-teal"
            >
              <DoctorBrand />
            </a>

            {/* Desktop Navigation Links (the logo links home, so no "Home" here) */}
            <nav className="hidden xl:flex items-center gap-4 2xl:gap-6 whitespace-nowrap" aria-label="Main Navigation">
              {navLinks.slice(1, 6).map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  title={link.label}
                  className="text-sm font-medium text-charcoal-muted hover:text-teal transition-colors py-1 relative after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-teal hover:after:w-full after:transition-all"
                >
                  <span className="2xl:hidden">{link.short}</span>
                  <span className="hidden 2xl:inline">{link.label}</span>
                </a>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden sm:flex items-center gap-2 whitespace-nowrap">
              <BranchSelector className="hidden lg:inline-flex" />
              <a
                href={`tel:${clinic.phones[0].raw}`}
                className="hidden lg:inline-flex xl:hidden items-center p-2 text-navy hover:text-teal transition-colors rounded-lg border border-steel/30 hover:border-teal/50 hover:bg-white/60"
                title={`Call clinic: ${clinic.phones[0].number}`}
                aria-label={`Call clinic: ${clinic.phones[0].number}`}
              >
                <Phone className="w-4 h-4 text-teal" />
              </a>

              <StaffLoginLink variant="nav" />

              <a
                href="#appointment"
                onClick={(e) => handleNavClick(e, '#appointment')}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white liquid-btn bg-teal hover:bg-teal-hover transition-all rounded-lg shadow-sm hover:shadow active:scale-[0.99]"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Book Appointment</span>
              </a>
            </div>

            {/* Below xl: the selected clinic as a chip (below lg) + the menu button */}
            <div className="xl:hidden flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={`Clinic: ${clinic.name}, ${clinic.area}. Change clinic`}
              className="lg:hidden inline-flex items-center justify-center gap-1 min-w-[100px] sm:min-w-[118px] px-2 sm:px-2.5 py-1 rounded-full bg-teal-subtle border border-teal/25 text-[11px] font-semibold text-teal-dark whitespace-nowrap hover:bg-white transition-colors"
            >
              {clinic.area}
              <ChevronDown className="hidden sm:block w-3 h-3" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className="relative z-50 p-2.5 rounded-xl text-navy hover:text-teal bg-white/80 border border-steel/20 shadow-subtle hover:bg-white focus:outline-none focus:ring-2 focus:ring-teal transition-all active:scale-95"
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
        </div>
      </header>

      {/* Fully Functional Mobile Navigation Drawer & Backdrop */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex justify-end animate-in fade-in duration-200">
          
          {/* Dark Backdrop */}
          <div 
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-navy/25 backdrop-blur-sm transition-opacity"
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
                <DoctorBrand variant="plain" />

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-xl text-steel hover:text-navy bg-white border border-steel/20 hover:bg-warm-card transition-colors"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Which clinic the site shows */}
              <BranchSelector variant="full" className="mt-5" />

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

              {/* Staff only, kept apart from the patient actions */}
              <div className="mt-6 pt-5 border-t border-warm-border">
                <StaffLoginLink variant="menu" />
              </div>
            </div>

            {/* Bottom Clinic Info in Drawer */}
            <div className="pt-6 mt-6 border-t border-warm-border/80 text-xs text-steel leading-relaxed">
              <p className="font-semibold text-navy">{clinic.name}, {clinic.area}</p>
              <p className="mt-0.5">{clinic.address.street}, {clinic.area}, Kanpur</p>
              <p className="text-teal font-medium mt-1">
                {schedule.summary}
                {schedule.closedText && ` · ${schedule.closedText}`}
              </p>
            </div>

          </div>

        </div>
      )}

      <BranchChangeNotice />
    </>
  );
};
