import React from 'react';
import { DoctorBrand } from './common/DoctorBrand';
import { StaffLoginLink } from './common/StaffLoginLink';
import { WhatsAppIcon } from './common/WhatsAppIcon';
import { SERVICES_DATA } from '../data/clinicData';
import { Trans } from 'react-i18next';
import { clinicFor, useClinic, useDoctor } from '../context/BranchContext';
import { useLang } from '../lib/i18n';
import { useBranchSchedule } from '../lib/schedule';
import { Phone, MapPin, Clock, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  const { t, lang } = useLang();
  const clinic = useClinic();
  const doctor = useDoctor();
  const schedule = useBranchSchedule(clinic.id);
  const currentYear = new Date().getFullYear();
  const yashoda = clinicFor('yashoda', lang);
  const kidwai = clinicFor('kidwai', lang);
  const city = t('common.kanpur');

  const mainLinks = [
    { label: t('nav.links.home'), href: "#hero" },
    { label: t('footer.aboutDoctor', { doctor: doctor.name }), href: "#about-doctor" },
    { label: t('nav.links.services'), href: "#services" },
    { label: t('nav.links.guide'), href: "#patient-guide" },
    { label: t('nav.links.checklist'), href: "#vision-checklist" },
  ];
  const whatsappUrl = `https://wa.me/${clinic.whatsappNumber}?text=${encodeURIComponent(
    t('nav.whatsappInquiry', { clinic: clinic.name, doctor: doctor.name })
  )}`;

  return (
    <footer className="bg-surface text-ink pt-16 pb-12 border-t border-warm-border relative">
      <div className="site-container">
        
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12 pb-14 border-b border-warm-border">
          
          {/* Column 1: Brand & Doctor Info (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <DoctorBrand variant="plain" />

            <p className="text-xs sm:text-sm text-ink leading-relaxed pr-4">
              <Trans
                t={t}
                i18nKey="footer.about"
                values={{ doctor: doctor.name, credentials: doctor.credentials, clinic: clinic.name, area: clinic.area, city }}
                components={{ b: <strong className="text-navy font-medium" /> }}
              />
            </p>

            <div className="pt-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-warm-border text-xs text-ink">
                <ShieldCheck className="w-4 h-4 text-gold" />
                <span>{t('footer.badge')}</span>
              </div>
            </div>
          </div>

          {/* Column 2: Navigation Links (2 cols) */}
          <div className="lg:col-span-2">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-teal mb-4">
              {t('footer.navigation')}
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-ink">
              {mainLinks.map(link => (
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
              {t('footer.servicesTitle')}
            </h4>
            <ul className="space-y-2 text-xs text-ink">
              {SERVICES_DATA.slice(0, 6).map(service => (
                <li key={service.id}>
                  <a href="#services" className="hover:text-teal transition-colors">
                    {t(`services.items.${service.id}.title`)}
                  </a>
                </li>
              ))}
              <li>
                <a href="#services" className="text-teal hover:underline font-medium">
                  {t('footer.viewAllServices', { count: SERVICES_DATA.length })}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Location (3 cols) */}
          <div className="lg:col-span-3 space-y-3.5 text-xs text-ink">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-teal mb-4">
              {t('footer.addressHours')}
            </h4>

            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-teal shrink-0 mt-0.5" />
              <address className="not-italic leading-relaxed">
                {/* address.full names each part once (some streets already include the landmark) */}
                {t('footer.address', { address: clinic.address.full })}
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
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-700 text-ink transition-colors block"
                >
                  {t('footer.whatsapp', { number: clinic.phones[0].number })}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <div>
                <span className="text-navy font-medium block">{schedule.days}: {schedule.hours}</span>
                {schedule.closedText && <span className="text-xs text-steel block mt-0.5">{schedule.closedText}</span>}
                <span className="text-xs text-steel block mt-0.5">
                  {t('footer.verify')}
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Sub-footer */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-steel">
          <div>
            <p>{t('footer.copyright', { year: currentYear, doctor: doctor.name })}</p>
          </div>

          {/* Clinic Tagline */}
          <div className="text-center md:text-right">
            <p className="text-xs text-ink">
              {t('footer.tagline', {
                doctor: doctor.name,
                credentials: doctor.credentials,
                clinic1: yashoda.name,
                area1: yashoda.area,
                clinic2: kidwai.name,
                area2: kidwai.area,
              })}
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <a 
              href="#appointment" 
              className="text-teal hover:underline"
            >
              {t('nav.requestAppointment')}
            </a>
            <StaffLoginLink variant="footer" />
          </div>
        </div>

      </div>
    </footer>
  );
};
