import React, { useState, useEffect } from 'react';
import { EyeLogo } from './common/EyeLogo';
import { CLINIC_INFO } from '../data/clinicData';
import { Phone, Calendar, Menu, X } from 'lucide-react';

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [mobileMenuOpen]);

  const navLinks = [
    { label: "Home", href: "#hero" },
    { label: "About Doctor", href: "#about-doctor" },
    { label: "Eye Care Services", href: "#services" },
    { label: "Patient Guide", href: "#patient-guide" },
    { label: "Location & Timings", href: "#location" },
    { label: "FAQs", href: "#faqs" },
  ];

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header 
      className={`sticky top-0 z-40 transition-all duration-300 ${
        isScrolled 
          ? 'bg-warm-ivory/95 backdrop-blur-md shadow-sm border-b border-warm-border/80 py-3' 
          : 'bg-warm-ivory/80 backdrop-blur-sm border-b border-warm-border/40 py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          {/* Brand Logo & Title */}
          <a 
            href="#hero" 
            className="flex items-center gap-3 group focus:outline-none focus:ring-2 focus:ring-teal rounded-lg p-1"
          >
            <EyeLogo className="w-11 h-11 sm:w-12 sm:h-12 transition-transform group-hover:scale-105 drop-shadow-sm" />
            <div>
              <span className="font-display font-bold text-lg sm:text-xl text-navy tracking-tight block leading-tight">
                {CLINIC_INFO.name}
              </span>
              <span className="text-[11px] sm:text-xs text-steel tracking-wide block font-medium">
                Yashoda Nagar · Kanpur
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Main Navigation">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-charcoal-muted hover:text-teal transition-colors py-1 relative after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-teal hover:after:w-full after:transition-all"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden sm:flex items-center gap-3">
            <a
              href={`tel:${CLINIC_INFO.phones[0].raw}`}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-navy hover:text-teal transition-colors rounded-lg border border-steel/30 hover:border-teal/50 hover:bg-white/60"
              title="Call Clinic"
            >
              <Phone className="w-3.5 h-3.5 text-teal" />
              <span>{CLINIC_INFO.phones[0].number}</span>
            </a>

            <a
              href="#appointment"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-teal hover:bg-teal-hover transition-all rounded-lg shadow-sm hover:shadow active:scale-[0.99]"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Book Appointment</span>
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-charcoal hover:text-teal hover:bg-warm-border/50 focus:outline-none focus:ring-2 focus:ring-teal"
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-x-0 top-[65px] bottom-0 bg-warm-ivory/98 backdrop-blur-lg border-t border-warm-border p-6 flex flex-col justify-between overflow-y-auto animate-in fade-in slide-in-from-top-4 duration-200 z-50"
        >
          <div className="space-y-4">
            <nav className="flex flex-col space-y-1" aria-label="Mobile Navigation">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={handleLinkClick}
                  className="px-4 py-3 text-base font-semibold text-navy hover:bg-white hover:text-teal rounded-lg transition-colors border-b border-warm-border/40"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="pt-4 space-y-3">
              <a
                href="#appointment"
                onClick={handleLinkClick}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-teal hover:bg-teal-hover rounded-xl shadow-sm text-center"
              >
                <Calendar className="w-4 h-4" />
                <span>Request an Appointment</span>
              </a>

              <a
                href={`tel:${CLINIC_INFO.phones[0].raw}`}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-navy bg-white border border-steel/30 rounded-xl"
              >
                <Phone className="w-4 h-4 text-teal" />
                <span>Call {CLINIC_INFO.phones[0].number}</span>
              </a>
            </div>
          </div>

          <div className="pt-6 border-t border-warm-border/60 text-center text-xs text-steel">
            <p className="font-medium text-navy">{CLINIC_INFO.name}</p>
            <p className="mt-1">{CLINIC_INFO.address.street}, {CLINIC_INFO.address.area}, Kanpur</p>
            <p className="mt-1 text-teal font-medium">Timings: {CLINIC_INFO.timings.days}, {CLINIC_INFO.timings.hours}</p>
          </div>
        </div>
      )}
    </header>
  );
};

