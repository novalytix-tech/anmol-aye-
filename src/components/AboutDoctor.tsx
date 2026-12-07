import React from 'react';
import { useClinic, useDoctor } from '../context/BranchContext';
import { useLang } from '../lib/i18n';
import { BOOKING_HREF, goToBooking } from '../lib/router';
import { SectionHeader } from './common/SectionHeader';
import { Calendar, CheckCircle2, Eye, GraduationCap, Hospital, MapPin, Phone, ScanEye, Glasses, Stethoscope } from 'lucide-react';

const SPECIALITIES = [
  { id: 'phaco', icon: ScanEye },
  { id: 'refractive', icon: Glasses },
];

/** Services from the clinic board (text in src/locales, doctor.services) */
const BOARD_SERVICES = ['phaco', 'testing', 'glaucoma', 'retina', 'squint', 'nasoor'];

export const AboutDoctor: React.FC = () => {
  const { t } = useLang();
  const clinic = useClinic();
  const doctor = useDoctor();
  const phone = clinic.phones[0];

  const trustPoints = [
    {
      title: t('trust.consult.title'),
      subtitle: t('trust.consult.subtitle', { doctor: doctor.name, credentials: doctor.credentials }),
      icon: Stethoscope,
    },
    {
      title: t('trust.cataract.title'),
      subtitle: t('trust.cataract.subtitle'),
      icon: Eye,
    },
    {
      title: t('trust.vision.title'),
      subtitle: t('trust.vision.subtitle'),
      icon: Glasses,
    },
    {
      title: `${clinic.area}, ${t('common.kanpur')}`,
      subtitle: clinic.landmarkShort,
      icon: MapPin,
    },
  ];

  return (
    <section id="about-doctor" className="py-10 sm:py-12 lg:py-16 bg-[#FFF8E7] border-y border-[#F2E5C4]" aria-labelledby="about-doctor-title">
      <div className="site-container">
        <div id="about-doctor-title">
          <SectionHeader
            level={1}
            eyebrow={t('doctor.eyebrow')}
            title={doctor.name}
            description={t('doctor.description', { credentials: doctor.credentials })}
          />
        </div>

        {/* Integrated Trust Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8" aria-label={t('trust.label')}>
          {trustPoints.map((item) => {
            const IconComponent = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-3 p-3.5 sm:p-4 rounded-2xl bg-white border border-line shadow-subtle"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-soft border border-blue-line text-blue flex items-center justify-center shrink-0">
                  <IconComponent className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[14.5px] font-bold text-navy leading-snug">{item.title}</h3>
                  <p className="text-[13px] text-body mt-0.5 leading-snug">{item.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-10">
          {/* Qualifications, specialities, former hospitals */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl bg-white border border-line shadow-subtle">
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-heading">
                <GraduationCap className="w-4 h-4 text-blue" aria-hidden="true" />
                {t('doctor.qualifications')}
              </h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {doctor.qualifications.map(q => (
                  <li key={q} className="px-3.5 py-1.5 rounded-lg bg-blue-soft border border-blue-line text-highlight font-display font-bold text-[15px]">
                    {q}
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              {SPECIALITIES.map(({ id, icon: Icon }) => {
                return (
                  <div key={id} className="p-5 rounded-2xl bg-white border border-line shadow-subtle flex gap-3.5">
                    <span className="w-11 h-11 shrink-0 rounded-xl bg-blue-soft border border-blue-line text-blue flex items-center justify-center" aria-hidden="true">
                      <Icon className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display font-bold text-navy text-[16.5px] leading-snug">{t(`doctor.specialities.${id}.title`)}</h3>
                      <p className="mt-1 text-[15px] text-body leading-relaxed">{t(`doctor.specialities.${id}.detail`)}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-5 rounded-2xl bg-white border border-line shadow-subtle">
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-heading">
                <Hospital className="w-4 h-4 text-blue" aria-hidden="true" />
                {t('doctor.formerAt')}
              </h3>
              <ol className="mt-4 relative border-l-2 border-blue/30 ml-1.5 space-y-4">
                {doctor.formerHospitals.map(h => (
                  <li key={h.name} className="pl-5 relative">
                    <span className="absolute -left-[7px] top-1.5 w-3 h-3 rounded-full bg-white border-2 border-blue" aria-hidden="true" />
                    <p className="font-bold text-[15.5px] text-ink leading-snug">{h.name}</p>
                    <p className="text-sm text-muted mt-0.5">{h.place}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Services from her clinic board */}
          <div className="lg:col-span-7">
            <div className="h-full p-5 sm:p-7 rounded-2xl bg-white border border-line shadow-subtle flex flex-col">
              <h3 className="font-display font-bold text-heading text-xl sm:text-2xl">
                {t('doctor.servicesTitle')}
              </h3>
              <ul className="mt-4 divide-y divide-line">
                {BOARD_SERVICES.map(id => (
                  <li key={id} className="flex items-start gap-3 py-3.5">
                    <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0 text-blue" aria-hidden="true" />
                    <span className="font-semibold text-[15.5px] text-ink leading-snug">{t(`doctor.services.${id}`)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 px-4 py-2.5 rounded-xl bg-blue-soft border border-blue-line text-[14px] font-semibold text-label">
                {t('doctor.insurance')}
              </p>

              <div className="mt-auto pt-6 flex flex-col sm:flex-row gap-3">
                <a
                  href={BOOKING_HREF}
                  onClick={goToBooking}
                  className="btn-book-glow inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl liquid-btn bg-[#0866E9] hover:bg-[#0758C7] text-white text-[15px] font-semibold active:scale-[0.98]"
                >
                  <Calendar className="w-4 h-4 text-white" aria-hidden="true" />
                  {t('nav.bookAppointment')}
                </a>
                <a
                  href={`tel:${phone.raw}`}
                  className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 py-3 rounded-xl bg-white hover:bg-[#FFF8E7] text-navy border border-line hover:border-[#8B5E3C] text-[15px] font-semibold transition-colors"
                >
                  <span className="icon-phone-badge w-6 h-6 shrink-0">
                    <Phone className="w-3.5 h-3.5 text-white" aria-hidden="true" />
                  </span>
                  {t('common.callNumber', { number: phone.number })}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
