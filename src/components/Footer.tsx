import React from 'react';
import { EyeLogo } from './common/EyeLogo';
import { WhatsAppIcon } from './common/WhatsAppIcon';
import { CLINIC_INFO, SERVICES_DATA } from '../data/clinicData';
import { Phone, MapPin, Clock, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  const mainLinks = [
    { label: "Home", href: "#hero" },
    { label: "About Dr. Deepa Tewari", href: "#about-doctor" },
    { label: "Eye Care Services", href: "#services" },
    { label: "Patient Guidelines", href: "#patient-guide" },
    { label: "Symptom Checklist", href: "#vision-checklist" },
    { label: "Book Appointment", href: "#appointment" },
    { label: "Clinic Location & Map", href: "#location" },
    { label: "FAQs", href: "#faqs" },
  ];

  return (
    <footer className="bg-navy-dark text-white pt-16 pb-12 border-t border-navy-light/40 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12 pb-14 border-b border-white/10">
          
          {/* Column 1: Brand & Doctor Info (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3.5">
              <EyeLogo variant="light" className="w-12 h-12 shadow-md" />
              <div>
                <span className="font-display font-bold text-lg text-white block leading-tight">
                  {CLINIC_INFO.name}
                </span>
                <span className="text-xs text-gold-light tracking-wide block">
                  Yashoda Nagar · Kanpur
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-steel-subtle leading-relaxed pr-4">
              Dedicated ophthalmology consultations, cataract grading, and phacoemulsification care led by <strong className="text-white font-medium">{CLINIC_INFO.doctor.name} ({CLINIC_INFO.doctor.credentials})</strong>. Providing thoughtful eye care to patients in Kanpur.
            </p>

            <div className="pt-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-steel-subtle">
                <ShieldCheck className="w-4 h-4 text-gold" />
                <span>Local Medical Practice · Uttar Pradesh</span>
              </div>
            </div>
          </div>

          {/* Column 2: Navigation Links (2 cols) */}
          <div className="lg:col-span-2">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-gold-light mb-4">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-steel-subtle">
              {mainLinks.slice(0, 5).map(link => (
                <li key={link.href}>
                  <a href={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Eye Care Services (3 cols) */}
          <div className="lg:col-span-3">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-gold-light mb-4">
              Clinical Services
            </h4>
            <ul className="space-y-2 text-xs text-steel-subtle">
              {SERVICES_DATA.slice(0, 6).map(service => (
                <li key={service.id}>
                  <a href="#services" className="hover:text-white transition-colors line-clamp-1">
                    {service.title}
                  </a>
                </li>
              ))}
              <li>
                <a href="#services" className="text-teal-light hover:underline font-medium">
                  + View all 10 clinical services
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Location (3 cols) */}
          <div className="lg:col-span-3 space-y-3.5 text-xs text-steel-subtle">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-gold-light mb-4">
              Clinic Address & Hours
            </h4>

            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-teal-light shrink-0 mt-0.5" />
              <address className="not-italic leading-relaxed">
                {CLINIC_INFO.address.street}, {CLINIC_INFO.address.area}, Kanpur 208011.
              </address>
            </div>

            <div className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-teal-light shrink-0 mt-0.5" />
              <div>
                <a href={`tel:${CLINIC_INFO.phones[0].raw}`} className="hover:text-white block">
                  {CLINIC_INFO.phones[0].number}
                </a>
                <a href={`tel:${CLINIC_INFO.phones[1].raw}`} className="hover:text-white block mt-0.5">
                  {CLINIC_INFO.phones[1].number}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <WhatsAppIcon variant="brand" className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <a 
                  href={`https://wa.me/${CLINIC_INFO.whatsappNumber}?text=${encodeURIComponent("Hello Anmol Eye Clinic, I would like to inquire about an appointment.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-400 text-steel-subtle transition-colors block"
                >
                  WhatsApp: +91 94540 77294
                </a>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <div>
                <span className="text-white font-medium block">Mon – Sun: 11:00 AM – 2:00 PM</span>
                <span className="text-[10px] text-steel-light block mt-0.5">
                  * Verify prior to visiting
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Sub-footer */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-steel-light">
          <div>
            <p>© {currentYear} {CLINIC_INFO.name}. All rights reserved.</p>
          </div>

          {/* Concept Disclaimer Badge */}
          <div className="text-center md:text-right">
            <p className="text-[11px] text-steel-subtle">
              Professional software agency preview concept for clinic review · Dr. Deepa Tewari (MBBS, DNB).
            </p>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <a 
              href="#hero" 
              className="hover:text-white transition-colors"
            >
              Privacy Policy (Concept)
            </a>
            <span>•</span>
            <a 
              href="#appointment" 
              className="text-gold-light hover:underline"
            >
              Request Appointment
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
};
