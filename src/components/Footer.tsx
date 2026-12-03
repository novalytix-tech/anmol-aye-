import React from 'react';
import { DoctorBrand } from './common/DoctorBrand';
import { StaffLoginLink } from './common/StaffLoginLink';
import { WhatsAppIcon } from './common/WhatsAppIcon';
import { SERVICES_DATA } from '../data/clinicData';
import { Trans } from 'react-i18next';
import { clinicFor, useClinic, useDoctor } from '../context/BranchContext';
import { useLang } from '../lib/i18n';
import { BOOKING_HREF, goToBooking, hrefFor, linkTo, type PageId } from '../lib/router';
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

  const mainLinks: { label: string; page: PageId; section?: string }[] = [
    { label: t('nav.links.home'), page: 'home' },
    { label: t('nav.bookAppointment'), page: 'home', section: 'appointment' },
    { label: t('footer.aboutDoctor', { doctor: doctor.name }), page: 'about' },
    { label: t('nav.links.services'), page: 'services' },
    { label: t('nav.links.gallery'), page: 'gallery' },
    { label: t('nav.links.location'), page: 'locations' },
    { label: t('nav.links.faq'), page: 'faq' },
    { label: t('nav.links.contact'), page: 'contact' },
  ];
  const whatsappUrl = `https://wa.me/${clinic.whatsappNumber}?text=${encodeURIComponent(
    t('nav.whatsappInquiry', { clinic: clinic.name, doctor: doctor.name })
  )}`;

  return (
    <footer className="bg-blue-soft text-body pt-10 sm:pt-12 pb-8 sm:pb-10 border-t-2 border-line relative">
      <div className="site-container">
        {/* Main footer. Phones: brand, then address/contact and hours side by side from 640px, then the
            link sections as 2-column grids (1 column below 340px). Desktop: brand beside address & hours,
            then navigation (3-4 columns) and services (3 columns) side by side. */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 lg:gap-10 pb-8 sm:pb-10 border-b border-blue-rule">
          {/* Brand & doctor info */}
          <div className="lg:col-span-5 space-y-4">
            <DoctorBrand variant="plain" />

            <p className="text-[14.5px] text-body leading-relaxed sm:pr-4">
              <Trans
                t={t}
                i18nKey="footer.about"
                values={{ doctor: doctor.name, credentials: doctor.credentials, clinic: clinic.name, area: clinic.area, city }}
                components={{ b: <strong className="text-navy font-bold" /> }}
              />
            </p>

            <div className="pt-1">
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-line text-[13px] font-semibold text-label">
                <ShieldCheck className="w-4 h-4 text-blue shrink-0" />
                <span>{t('footer.badge')}</span>
              </div>
            </div>
          </div>

          {/* Address, contact & hours */}
          <div className="lg:col-span-7 text-[14px] text-body">
            <h4 className="font-display font-bold text-[13.5px] uppercase tracking-wider text-heading mb-3 sm:mb-4">
              {t('footer.addressHours')}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5">
              <div className="space-y-3.5 min-w-0">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-blue shrink-0 mt-1" />
                  <address className="not-italic leading-relaxed">
                    {t('footer.address', { address: clinic.address.full })}
                  </address>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="icon-phone-badge w-6 h-6 shrink-0">
                    <Phone className="w-3.5 h-3.5 text-white" aria-hidden="true" />
                  </span>
                  <div>
                    <a href={`tel:${clinic.phones[0].raw}`} className="font-semibold text-navy hover:text-blue block">
                      {clinic.phones[0].number}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="icon-wa-badge w-6 h-6 shrink-0">
                    <WhatsAppIcon variant="current" className="w-3.5 h-3.5 text-white" />
                  </span>
                  <div>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-navy hover:text-blue transition-colors block"
                    >
                      {t('footer.whatsapp', { number: clinic.phones[0].number })}
                    </a>
                  </div>
                </div>
              </div>
              <div className="min-w-0">
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-blue shrink-0 mt-1" />
                  <div>
                    <span className="text-navy font-bold block">{schedule.days}: {schedule.hours}</span>
                    {schedule.closedText && <span className="text-[13.5px] text-body block mt-0.5">{schedule.closedText}</span>}
                    <span className="text-[13px] text-muted block mt-0.5">
                      {t('footer.verify')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation links */}
          <nav aria-label={t('footer.navigation')} className="lg:col-span-6">
            <h4 className="font-display font-bold text-[13.5px] uppercase tracking-wider text-heading mb-3 sm:mb-4">
              {t('footer.navigation')}
            </h4>
            <ul className="grid grid-cols-1 min-[340px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-1 text-[14.5px] text-body font-medium">
              {mainLinks.map(link => (
                <li key={link.page + (link.section ?? '')} className="min-w-0">
                  <a
                    href={hrefFor(link.page, link.section)}
                    onClick={linkTo(link.page, link.section)}
                    className="inline-block py-1.5 leading-snug break-words hover:text-blue transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Eye care services */}
          <div className="lg:col-span-6">
            <h4 className="font-display font-bold text-[13.5px] uppercase tracking-wider text-heading mb-3 sm:mb-4">
              {t('footer.servicesTitle')}
            </h4>
            <ul className="grid grid-cols-1 min-[340px]:grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-1 text-[14px] text-body font-medium">
              {SERVICES_DATA.slice(0, 6).map(service => (
                <li key={service.id} className="min-w-0">
                  <a
                    href={hrefFor('services')}
                    onClick={linkTo('services')}
                    className="inline-block py-1.5 leading-snug break-words hover:text-blue transition-colors"
                  >
                    {t(`services.items.${service.id}.title`)}
                  </a>
                </li>
              ))}
              <li className="col-span-full">
                <a href={hrefFor('services')} onClick={linkTo('services')} className="inline-block py-1.5 text-blue hover:underline font-bold">
                  {t('footer.viewAllServices', { count: SERVICES_DATA.length })}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Sub-footer */}
        <div className="pt-6 sm:pt-7 flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4 text-[13.5px] text-body text-center md:text-left">
          <div>
            <p>{t('footer.copyright', { year: currentYear, doctor: doctor.name })}</p>
          </div>

          <div className="text-center md:text-right">
            <p className="text-[13.5px] text-label font-medium">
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

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[13.5px]">
            <a
              href={BOOKING_HREF}
              onClick={goToBooking}
              className="btn-book-glow inline-flex items-center px-4 py-1.5 rounded-full bg-[#0866E9] hover:bg-[#0758C7] text-white text-[13px] font-semibold"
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
