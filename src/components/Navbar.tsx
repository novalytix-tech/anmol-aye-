import React, { useState, useEffect } from 'react';
import { WhatsAppIcon } from './common/WhatsAppIcon';
import { DoctorBrand } from './common/DoctorBrand';
import { BranchSelector } from './common/BranchSelector';
import { BranchChangeNotice } from './common/BranchChangeNotice';
import { StaffLoginLink } from './common/StaffLoginLink';
import { LanguageSwitcher } from './common/LanguageSwitcher';
import { useLang } from '../lib/i18n';
import { useClinic } from '../context/BranchContext';
import { useBranchSchedule } from '../lib/schedule';
import { Phone, Calendar, Menu, X, ChevronRight, ChevronDown } from 'lucide-react';

export const Navbar: React.FC = () => {
  const clinic = useClinic();
  const schedule = useBranchSchedule(clinic.id);
  const { t } = useLang();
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
    { label: t('nav.links.home'), short: t('nav.links.home'), href: "#hero" },
    { label: t('nav.links.about'), short: t('nav.links.aboutShort'), href: "#about-doctor" },
    { label: t('nav.links.services'), short: t('nav.links.servicesShort'), href: "#services" },
    { label: t('nav.links.guide'), short: t('nav.links.guideShort'), href: "#patient-guide" },
    { label: t('nav.links.checklist'), short: t('nav.links.checklistShort'), href: "#vision-checklist" },
    { label: t('nav.links.location'), short: t('nav.links.locationShort'), href: "#location" },
    { label: t('nav.links.faq'), short: t('nav.links.faqShort'), href: "#faqs" },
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

  // In the visitor's language, with the clinic and doctor names in that language
  const whatsappInquiryUrl = `https://wa.me/${clinic.whatsappNumber}?text=${encodeURIComponent(
    t('nav.whatsappInquiry', { clinic: clinic.name, doctor: clinic.doctor.name })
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
              aria-label={t('brand.homeLink', { doctor: clinic.doctor.name })}
              className="flex items-center self-center min-w-0 shrink rounded-lg p-1 -m-1 focus:outline-none focus:ring-2 focus:ring-teal"
            >
              <DoctorBrand />
            </a>

            {/* Desktop Navigation Links (the logo links home, so no "Home" here) */}
            <nav className="hidden xl:flex items-center gap-4 2xl:gap-6 whitespace-nowrap" aria-label={t('nav.mainNav')}>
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
              <LanguageSwitcher variant="nav" />
              <a
                href={`tel:${clinic.phones[0].raw}`}
                className="hidden lg:inline-flex xl:hidden items-center p-2 text-navy hover:text-teal transition-colors rounded-lg border border-steel/30 hover:border-teal/50 hover:bg-white/60"
                title={t('nav.callClinic', { number: clinic.phones[0].number })}
                aria-label={t('nav.callClinic', { number: clinic.phones[0].number })}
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
                <span>{t('nav.bookAppointment')}</span>
              </a>
            </div>

            {/* Below xl: the selected clinic as a chip (below lg) + the menu button */}
            <div className="xl:hidden flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t('nav.changeClinic', { name: clinic.name, area: clinic.area })}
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
              aria-label={mobileMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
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
            aria-label={t('nav.menu')}
          >
            <div>
              {/* Drawer Top Header */}
              <div className="flex items-center justify-between pb-5 border-b border-warm-border">
                <DoctorBrand variant="plain" />

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-xl text-steel hover:text-navy bg-white border border-steel/20 hover:bg-warm-card transition-colors"
                  aria-label={t('nav.closeMenu')}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Language first (a Hindi-default site must be easy to switch), then the clinic */}
              <LanguageSwitcher variant="menu" className="mt-5" />
              <BranchSelector variant="full" className="mt-4" />

              {/* Mobile Nav Links */}
              <nav className="mt-5 space-y-1" aria-label={t('nav.mobileNav')}>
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
                  <span>{t('nav.requestAppointment')}</span>
                </a>

                <a
                  href={whatsappInquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white text-sm font-semibold shadow-sm transition-all"
                >
                  <WhatsAppIcon variant="brand" className="w-5 h-5 shrink-0" />
                  <span>{t('nav.chatWhatsApp')}</span>
                </a>

                <a
                  href={`tel:${clinic.phones[0].raw}`}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white border border-steel/30 text-navy text-xs font-semibold hover:border-teal transition-all"
                >
                  <Phone className="w-4 h-4 text-teal" />
                  <span>{t('common.callNumber', { number: clinic.phones[0].number })}</span>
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
              <p className="mt-0.5">{clinic.address.street}, {clinic.area}, {clinic.address.city}</p>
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
