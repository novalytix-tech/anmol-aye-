import React from 'react';
import { Calendar, MapPin, Navigation, Phone } from 'lucide-react';
import type { BranchId } from '../../data/clinicData';
import { clinicFor, useClinic, useDoctor } from '../../context/BranchContext';
import { useLang } from '../../lib/i18n';
import { useBranchSchedule } from '../../lib/schedule';
import { whatsappUrl } from '../../lib/whatsapp';
import { BOOKING_HREF, goToBooking } from '../../lib/router';
import { SectionHeader } from '../common/SectionHeader';
import { WhatsAppIcon } from '../common/WhatsAppIcon';

const BRANCHES: BranchId[] = ['yashoda', 'kidwai'];

const BranchCard: React.FC<{ id: BranchId }> = ({ id }) => {
  const { t, lang } = useLang();
  const c = clinicFor(id, lang);
  const schedule = useBranchSchedule(id);
  return (
    <div className="p-5 rounded-2xl bg-[#F5F8FC] border border-[#E5EAF1]">
      <h3 className="font-semibold text-navy text-[17px]">
        {c.name}, {c.area}
      </h3>
      <p className="mt-2 flex items-start gap-2 text-[15px] text-body leading-relaxed">
        <MapPin className="w-4 h-4 mt-1 shrink-0 text-blue" aria-hidden="true" />
        <span>{c.address.full}</span>
      </p>
      <p className="mt-1.5 text-[14px] font-medium text-navy">{schedule.summary}</p>
      <a
        href={c.googleMapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex items-center gap-1.5 text-[15px] font-semibold text-blue hover:underline underline-offset-2"
      >
        <Navigation className="w-4 h-4" aria-hidden="true" />
        {t('location.getDirections')}
      </a>
    </div>
  );
};

/** Contact page: call, WhatsApp, book, and both clinic addresses */
export const ContactPage: React.FC = () => {
  const { t } = useLang();
  const clinic = useClinic();
  const doctor = useDoctor();
  const phone = clinic.phones[0];
  const action =
    'flex items-center justify-center gap-2.5 min-h-[52px] px-5 rounded-xl text-[16px] font-semibold transition-colors';

  return (
    <section id="contact" aria-labelledby="contact-title" className="py-10 sm:py-12 lg:py-16 bg-white">
      <div className="site-container max-w-4xl">
        <div id="contact-title">
          <SectionHeader
            level={1} title={t('pages.contact.title')} description={t('pages.contact.intro')} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <a href={`tel:${phone.raw}`} className={`${action} bg-white border border-[#E5EAF1] text-navy hover:border-blue`}>
            <Phone className="w-5 h-5 text-blue" aria-hidden="true" />
            {phone.number}
          </a>
          <a
            href={whatsappUrl(t('nav.whatsappInquiry', { clinic: clinic.name, doctor: doctor.name }))}
            target="_blank"
            rel="noopener noreferrer"
            className={`${action} bg-white border border-[#E5EAF1] text-navy hover:border-whatsapp`}
          >
            <WhatsAppIcon variant="brand" className="w-5 h-5" />
            {t('common.whatsapp')}
          </a>
          <a href={BOOKING_HREF} onClick={goToBooking} className={`${action} bg-blue hover:bg-blue-2 text-white`}>
            <Calendar className="w-5 h-5" aria-hidden="true" />
            {t('nav.bookAppointment')}
          </a>
        </div>

        <h3 className="mt-10 mb-3 text-[13px] font-semibold uppercase tracking-wider text-muted">{t('pages.contact.addresses')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {BRANCHES.map(id => (
            <BranchCard key={id} id={id} />
          ))}
        </div>
      </div>
    </section>
  );
};
