import React from 'react';
import { clinicFor, useBranch, useClinic, useDoctor } from '../context/BranchContext';
import type { BranchId } from '../data/clinicData';
import { useLang } from '../lib/i18n';
import { useBranchSchedule } from '../lib/schedule';
import { SectionHeader } from './common/SectionHeader';
import { WhatsAppIcon } from './common/WhatsAppIcon';
import { PhotoCarousel } from './common/PhotoCarousel';
import { MapPin, Phone, Clock, Navigation, Building2 } from 'lucide-react';

export const ContactSection: React.FC = () => {
  const { t, lang } = useLang();
  const { branchId, setBranch } = useBranch();
  const clinic = useClinic();
  const doctor = useDoctor();
  const schedule = useBranchSchedule(clinic.id);
  const yashodaSchedule = useBranchSchedule('yashoda');
  const kidwaiSchedule = useBranchSchedule('kidwai');
  const branchSchedules = { yashoda: yashodaSchedule, kidwai: kidwaiSchedule } as const;
  const label = `${clinic.name}, ${clinic.area}`;
  const officialPhone = clinic.phones[0];
  const whatsappInquiryUrl = `https://wa.me/${clinic.whatsappNumber}?text=${encodeURIComponent(
    t('location.whatsappMessage', { doctor: doctor.name, clinic: clinic.name, area: clinic.area, city: t('common.kanpur') })
  )}`;

  return (
    <section id="location" className="py-10 sm:py-12 lg:py-16 bg-white border-y border-line relative" aria-labelledby="contact-heading">
      <div className="site-container">
        <div id="contact-heading">
          <SectionHeader
            level={1}
            eyebrow={t('location.eyebrow')}
            title={t('location.title', { doctor: doctor.name })}
            description={t('location.description')}
          />
        </div>

        {/* Both Clinic Branches + Clear Switcher */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5 sm:mb-6" role="group" aria-label={t('branch.chooseClinic')}>
          {(['yashoda', 'kidwai'] as BranchId[]).map(id => {
            const b = clinicFor(id, lang);
            const bSched = branchSchedules[id];
            const active = id === branchId;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setBranch(id)}
                className={`text-left p-4 rounded-2xl border-2 transition-all flex items-start justify-between gap-3 ${
                  active
                    ? 'bg-[#EAF3FF] border-[#0866E9] shadow-subtle'
                    : 'bg-page border-line hover:border-[#0866E9] hover:bg-white'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display font-bold text-[16px] text-navy">{b.name}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[11.5px] font-bold ${active ? 'bg-[#0866E9] text-white' : 'bg-white text-[#174A91] border border-blue-line'}`}>
                      {b.area}
                    </span>
                  </div>
                  <p className="text-[13.5px] text-body mt-1 leading-snug">{b.shortAddress}</p>
                  <p className="text-[13px] font-semibold text-highlight mt-1">{bSched.summary}</p>
                </div>
                <MapPin className={`w-5 h-5 shrink-0 mt-0.5 ${active ? 'text-[#0866E9]' : 'text-muted'}`} aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Photos and details of the selected branch */}
          <div key={clinic.id} className="photo-fade flex flex-col gap-4">
            <div id="gallery" className="scroll-mt-[84px]">
              <PhotoCarousel
                photos={clinic.photos}
                label={label}
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="aspect-[4/3] w-full border border-line shadow-subtle"
              />
            </div>

            <div className="bg-page border border-line rounded-2xl p-5 sm:p-6 shadow-subtle">
              <h3 className="font-display font-bold text-xl text-navy leading-tight">{label}</h3>

              <address className="not-italic mt-3 flex items-start gap-2.5 text-[15px] text-body leading-relaxed">
                <MapPin className="w-5 h-5 mt-0.5 shrink-0 text-blue" aria-hidden="true" />
                <span>
                  {clinic.address.full}
                  <span className="mt-1.5 flex items-center gap-1.5 text-[14px] font-semibold text-navy">
                    <Building2 className="w-4 h-4 text-blue shrink-0" aria-hidden="true" />
                    {clinic.address.landmark}
                  </span>
                </span>
              </address>

              <div className="mt-3.5 flex items-start gap-2.5 text-[15px]">
                <Clock className="w-5 h-5 mt-0.5 shrink-0 text-blue" aria-hidden="true" />
                <div>
                  <p className="font-bold text-navy">
                    {schedule.days}: {schedule.hours}
                  </p>
                  {schedule.closedText && <p className="text-body text-[14px] mt-0.5">{schedule.closedText}</p>}
                  <p className={`mt-1 flex items-center gap-1.5 text-sm font-semibold ${schedule.open ? 'text-highlight' : 'text-muted'}`}>
                    <span className={`w-2 h-2 shrink-0 rounded-full ${schedule.open ? 'bg-blue' : 'bg-muted'}`} aria-hidden="true" />
                    {schedule.statusText}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={clinic.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-xl bg-blue hover:bg-blue-2 text-white text-[15px] font-semibold transition-colors shadow-btn"
                >
                  <Navigation className="w-4 h-4" aria-hidden="true" />
                  {t('location.getDirections')}
                </a>
                <a
                  href={`tel:${clinic.phones[0].raw}`}
                  className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-4 py-3 rounded-xl bg-white border border-line hover:border-[#8B5E3C] text-navy text-[15px] font-semibold transition-colors"
                >
                  <span className="icon-phone-badge w-6 h-6 shrink-0">
                    <Phone className="w-3.5 h-3.5 text-white" aria-hidden="true" />
                  </span>
                  {t('common.callNumber', { number: clinic.phones[0].number })}
                </a>
              </div>
              <p className="mt-3 text-[13.5px] text-muted">{t('location.verificationNotice')}</p>
            </div>
          </div>

          {/* Map, phones, how to reach */}
          <div className="flex flex-col gap-4">
            <div className="w-full aspect-[4/3] lg:aspect-auto lg:flex-1 lg:min-h-[320px] rounded-2xl overflow-hidden border border-line bg-blue-soft shadow-subtle">
              <iframe
                key={clinic.id}
                title={t('location.mapTitle', { place: label })}
                src={`https://maps.google.com/maps?q=${clinic.mapEmbedQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <div className="bg-page border border-line rounded-2xl p-5 sm:p-6 shadow-subtle">
              <h3 className="text-sm font-bold uppercase tracking-wider text-heading">{t('location.callOrWhatsApp')}</h3>
              <div className="mt-3">
                <a
                  href={`tel:${officialPhone.raw}`}
                  className="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-line hover:border-[#8B5E3C] transition-colors"
                >
                  <span className="icon-phone-badge w-8 h-8 shrink-0">
                    <Phone className="w-4 h-4 text-white" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-medium text-muted leading-none">{doctor.name}</span>
                    <span className="block mt-1 font-bold text-[15.5px] text-navy">{officialPhone.number}</span>
                  </span>
                </a>
              </div>
              <a
                href={whatsappInquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 w-full min-h-[48px] flex items-center justify-center gap-2.5 p-3 rounded-xl bg-white hover:bg-[#25D366]/10 text-[#102B60] border-2 border-[#25D366] transition-colors text-[15px] font-semibold"
              >
                <span className="icon-wa-badge w-7 h-7 shrink-0">
                  <WhatsAppIcon variant="current" className="w-4 h-4 text-white" />
                </span>
                {t('location.whatsappButton', { number: clinic.phones[0].number })}
              </a>

              <div className="mt-4 pt-4 border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-[14.5px] text-body">
                <div>
                  <span className="font-bold text-navy block mb-0.5">{t('location.route')}</span>
                  {t(`location.branches.${clinic.id}.route`)}
                </div>
                <div>
                  <span className="font-bold text-navy block mb-0.5">{t('location.landmark')}</span>
                  {t(`location.branches.${clinic.id}.landmark`, { doctor: doctor.name })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
