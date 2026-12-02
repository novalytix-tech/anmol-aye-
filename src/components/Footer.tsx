import React from 'react';
import { DoctorBrand } from './common/DoctorBrand';
import { StaffLoginLink } from './common/StaffLoginLink';
import { WhatsAppIcon } from './common/WhatsAppIcon';
import { SERVICES_DATA } from '../data/clinicData';
import { useClinic } from '../context/BranchContext';
import { useBranchSchedule } from '../lib/schedule';
import { Phone, MapPin, Clock, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  const clinic = useClinic();
  const schedule = useBranchSchedule(clinic.id);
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
    <footer className="bg-surface text-ink pt-16 pb-12 border-t border-warm-border relative">
      <div className="site-container">
        
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12 pb-14 border-b border-warm-border">
          
          {/* Column 1: Brand & Doctor Info (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <DoctorBrand variant="plain" />

            <p className="text-xs sm:text-sm text-ink leading-relaxed pr-4">
              Phaco (cataract) surgery, refractive care and complete eye check-ups by <strong className="text-navy font-medium">{clinic.doctor.name} ({clinic.doctor.credentials})</strong> at {clinic.name}, {clinic.area}, Kanpur.
            </p>

            <div className="pt-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-warm-border text-xs text-ink">
                <ShieldCheck className="w-4 h-4 text-gold" />
                <span>Local Medical Practice · Uttar Pradesh</span>
              </div>
            </div>
          </div>

          {/* Column 2: Navigation Links (2 cols) */}
          <div className="lg:col-span-2">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-teal mb-4">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-ink">
              {mainLinks.slice(0, 5).map(link => (
                <li key={link.href}>
                  <a href={link.href} className="hover:text-teal transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Eye Care Services (3 cols) */}
          <div className="lg:col-span-3">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-teal mb-4">
              Clinical Services
            </h4>
            <ul className="space-y-2 text-xs text-ink">
              {SERVICES_DATA.slice(0, 6).map(service => (
                <li key={service.id}>
                  <a href="#services" className="hover:text-teal transition-colors line-clamp-1">
                    {service.title}
                  </a>
                </li>
              ))}
              <li>
                <a href="#services" className="text-teal hover:underline font-medium">
                  + View all 10 clinical services
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Location (3 cols) */}
          <div className="lg:col-span-3 space-y-3.5 text-xs text-ink">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-teal mb-4">
              Clinic Address & Hours
            </h4>

            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-teal shrink-0 mt-0.5" />
              <address className="not-italic leading-relaxed">
                {clinic.address.street}, {clinic.address.landmark ? `${clinic.address.landmark}, ` : ''}{clinic.address.area}, Kanpur {clinic.address.pincode}.
              </address>
            </div>

            <div className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-teal shrink-0 mt-0.5" />
              <div>
                <a href={`tel:${clinic.phones[0].raw}`} className="hover:text-teal block">
                  {clinic.phones[0].number}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <WhatsAppIcon variant="brand" className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <a 
                  href={`https://wa.me/${clinic.whatsappNumber}?text=${encodeURIComponent(`Hello ${clinic.name}, I would like to inquire about an appointment.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-700 text-ink transition-colors block"
                >
                  WhatsApp: +91 94540 77294
                </a>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <div>
                <span className="text-navy font-medium block">{schedule.days}: {schedule.hours}</span>
                {schedule.closedText && <span className="text-xs text-steel block mt-0.5">{schedule.closedText}</span>}
                <span className="text-xs text-steel block mt-0.5">
                  * Verify prior to visiting
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Sub-footer */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-steel">
          <div>
            <p>© {currentYear} {clinic.doctor.name}. All rights reserved.</p>
          </div>

          {/* Clinic Tagline */}
          <div className="text-center md:text-right">
            <p className="text-xs text-ink">
              {clinic.doctor.name} ({clinic.doctor.credentials}) · Anmol Eye Clinic, Yashoda Nagar · Hemlata Clinic, Kidwai Nagar
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <a 
              href="#appointment" 
              className="text-teal hover:underline"
            >
              Request Appointment
            </a>
            <StaffLoginLink variant="footer" />
          </div>
        </div>

      </div>
    </footer>
  );
};
