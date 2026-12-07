import React from 'react';
import { DoctorBrand } from './common/DoctorBrand';
import { StaffLoginLink } from './common/StaffLoginLink';
import { WhatsAppIcon } from './common/WhatsAppIcon';
import { SocialIcons } from './common/SocialIcons';
import { clinicFor, useDoctor } from '../context/BranchContext';
import { useLang } from '../lib/i18n';
import { BOOKING_HREF, goToBooking, hrefFor, linkTo, type PageId } from '../lib/router';
import { useBranchSchedule } from '../lib/schedule';
import { ROUTE_META } from '../seo/meta';
import { Phone, MapPin, Clock, CalendarPlus } from 'lucide-react';

/** Treatment, clinic and booking pages: linked from every page (English page names, like those pages) */
const CARE_PAGES: PageId[] = [
  'cataract',
  'eyeTest',
  'glaucoma',
  'retina',
  'squint',
  'yashodaClinic',
  'kidwaiClinic',
  'about',
  'book',
];

const HEADING = 'font-display font-bold text-[13.5px] uppercase tracking-wider text-heading mb-3 sm:mb-4';

/**
 * Footer in three parts: the doctor (name, degrees, one line about her care, the Book Appointment button),
 * Hemlata Clinic (address, phone, WhatsApp, hours from the clinic schedule), and quick links with her social
 * media. Desktop: three balanced columns in a 1120px-wide band. Phones: the same parts stacked (clinic and
 * links side by side from 640px). Below: copyright and Staff Login.
 */
export const Footer: React.FC = () => {
  const { t, lang } = useLang();
  const doctor = useDoctor();
  const clinic = clinicFor('kidwai', lang);
  const schedule = useBranchSchedule('kidwai');
  const currentYear = new Date().getFullYear();
  const phone = clinic.phones[0];

  const links: { label: string; page: PageId }[] = [
    { label: t('nav.links.home'), page: 'home' },
    { label: t('nav.links.aboutShort'), page: 'about' },
    { label: t('nav.links.servicesShort'), page: 'services' },
    { label: t('footer.locations'), page: 'locations' },
    { label: t('nav.links.faqShort'), page: 'faq' },
    { label: t('nav.links.contact'), page: 'contact' },
  ];
  const whatsappUrl = `https://wa.me/${clinic.whatsappNumber}?text=${encodeURIComponent(
    t('nav.whatsappInquiry', { clinic: clinic.name, doctor: doctor.name })
  )}`;

  return (
    <footer className="bg-blue-soft text-body pt-10 sm:pt-12 lg:pt-14 pb-8 sm:pb-10 border-t-2 border-line relative">
      <div className="site-container lg:max-w-[1120px]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr] gap-8 lg:gap-12 pb-8 sm:pb-10 border-b border-blue-rule">
          {/* A. The doctor */}
          <div className="sm:col-span-2 lg:col-span-1 space-y-4">
            <DoctorBrand variant="plain" />
            <p className="text-[14.5px] text-body leading-relaxed max-w-[42ch]">{t('footer.doctorBlurb')}</p>
            <a
              href={BOOKING_HREF}
              onClick={goToBooking}
              className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[#0866E9] hover:bg-[#0758C7] text-white text-[14.5px] font-semibold shadow-[0_8px_18px_-10px_rgba(8,102,233,0.7)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2"
            >
              <CalendarPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
              {t('nav.requestAppointment')}
            </a>
          </div>

          {/* B. The clinic */}
          <div className="min-w-0 text-[14px] text-body">
            <h2 className={HEADING}>{t('footer.clinicTitle')}</h2>
            <ul className="space-y-3.5">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-blue shrink-0 mt-1" aria-hidden="true" />
                <address className="not-italic leading-relaxed">
                  <span className="font-semibold text-navy">{clinic.name}</span>: {clinic.address.landmark}, {clinic.address.city}
                </address>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="icon-phone-badge w-6 h-6 shrink-0">
                  <Phone className="w-3.5 h-3.5 text-white" aria-hidden="true" />
                </span>
                <a href={`tel:${phone.raw}`} className="font-semibold text-navy hover:text-blue transition-colors">
                  {t('footer.phone', { number: phone.number })}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="icon-wa-badge w-6 h-6 shrink-0">
                  <WhatsAppIcon variant="current" className="w-3.5 h-3.5 text-white" />
                </span>
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-navy hover:text-blue transition-colors">
                  {t('footer.whatsapp', { number: phone.number })}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-blue shrink-0 mt-1" aria-hidden="true" />
                <span>
                  <span className="block font-bold text-navy">
                    {schedule.days}: {schedule.hours}
                  </span>
                  {schedule.closedText && <span className="block mt-0.5 text-[13.5px]">{schedule.closedText}</span>}
                </span>
              </li>
            </ul>
          </div>

          {/* C. Quick links and social media */}
          <div className="min-w-0">
            <nav aria-label={t('footer.navigation')}>
              <h2 className={HEADING}>{t('footer.navigation')}</h2>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-0.5 text-[14.5px] font-medium max-w-[300px]">
                {links.map(link => (
                  <li key={link.page} className="min-w-0">
                    <a href={hrefFor(link.page)} onClick={linkTo(link.page)} className="inline-block py-1.5 leading-snug hover:text-blue transition-colors">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <h2 className={`${HEADING} mt-6`}>{t('footer.follow')}</h2>
            <SocialIcons />
          </div>
        </div>

        {/* Eye care pages */}
        <nav aria-label="Eye care in Kanpur" lang="en" className="py-6 border-b border-blue-rule">
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[14px] font-medium">
            {CARE_PAGES.map(p => (
              <li key={p}>
                <a href={hrefFor(p)} onClick={linkTo(p)} className="inline-block py-1.5 hover:text-blue transition-colors">
                  {ROUTE_META[p].crumb}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Copyright and Staff Login */}
        <div className="pt-6 sm:pt-7 flex flex-col md:flex-row items-center justify-between gap-3 text-[13.5px] text-body text-center md:text-left">
          <p>{t('footer.copyright', { year: currentYear, doctor: doctor.name })}</p>
          <StaffLoginLink variant="footer" />
        </div>
      </div>
    </footer>
  );
};
