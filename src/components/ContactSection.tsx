import React from 'react';
import { useClinic, useDoctor } from '../context/BranchContext';
import { useLang } from '../lib/i18n';
import { useBranchSchedule } from '../lib/schedule';
import { SectionHeader } from './common/SectionHeader';
import { WhatsAppIcon } from './common/WhatsAppIcon';
import { PhotoCarousel } from './common/PhotoCarousel';
import { MapPin, Phone, Clock, Navigation, Building2 } from 'lucide-react';

export const ContactSection: React.FC = () => {
  const { t } = useLang();
  const clinic = useClinic();
  const doctor = useDoctor();
  const schedule = useBranchSchedule(clinic.id);
  const label = `${clinic.name}, ${clinic.area}`;
  const callNumbers = [
    { ...clinic.phones[0], label: doctor.name },
    { ...clinic.secondPhone, label: t('location.secondNumber') },
  ];
  const whatsappInquiryUrl = `https://wa.me/${clinic.whatsappNumber}?text=${encodeURIComponent(
    t('location.whatsappMessage', { doctor: doctor.name, clinic: clinic.name, area: clinic.area, city: t('common.kanpur') })
  )}`;

  return (
    <section id="location" className="py-14 sm:py-20 lg:py-24 relative" aria-labelledby="contact-heading">
      <div className="site-container">
        <div id="contact-heading">
          <SectionHeader
            eyebrow={t('location.eyebrow')}
            title={t('location.title', { doctor: doctor.name })}
            description={t('location.description')}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Photos and details of the selected branch */}
          <div key={clinic.id} className="photo-fade flex flex-col gap-4">
            <PhotoCarousel
              photos={clinic.photos}
              label={label}
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="aspect-[4/3] w-full border border-warm-border shadow-subtle"
            />

            <div className="glass-panel rounded-2xl p-5 sm:p-6">
              <h3 className="font-display font-bold text-xl text-navy leading-tight">{label}</h3>

              <address className="not-italic mt-3 flex items-start gap-2.5 text-[15px] text-ink leading-relaxed">
                <MapPin className="w-5 h-5 mt-0.5 shrink-0 text-teal" aria-hidden="true" />
                <span>
                  {clinic.address.full}
                  <span className="mt-1 flex items-center gap-1.5 text-sm font-medium text-navy">
                    <Building2 className="w-4 h-4 text-teal" aria-hidden="true" />
                    {clinic.address.landmark}
                  </span>
                </span>
              </address>

              <div className="mt-3 flex items-start gap-2.5 text-[15px]">
                <Clock className="w-5 h-5 mt-0.5 shrink-0 text-teal" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-navy">
                    {schedule.days}: {schedule.hours}
                  </p>
                  {schedule.closedText && <p className="text-ink">{schedule.closedText}</p>}
                  <p className={`mt-1 flex items-baseline gap-1.5 text-sm font-semibold ${schedule.open ? 'text-emerald-700' : 'text-ink-muted'}`}>
                    <span className={`w-2 h-2 shrink-0 rounded-full ${schedule.open ? 'bg-emerald-500' : 'bg-steel'}`} aria-hidden="true" />
                    {schedule.statusText}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={clinic.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-teal hover:bg-teal-hover text-white text-sm font-semibold transition-colors"
                >
                  <Navigation className="w-4 h-4" aria-hidden="true" />
                  {t('location.getDirections')}
                </a>
                <a
                  href={`tel:${clinic.phones[0].raw}`}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white border border-steel/30 hover:border-teal text-navy text-sm font-semibold transition-colors"
                >
                  <Phone className="w-4 h-4 text-teal" aria-hidden="true" />
                  {t('common.callNumber', { number: clinic.phones[0].number })}
                </a>
              </div>
              <p className="mt-3 text-xs text-ink-muted">{t('location.verificationNotice')}</p>
            </div>
          </div>

          {/* Map, phones, how to reach */}
          <div className="flex flex-col gap-4">
            <div className="w-full aspect-[4/3] lg:aspect-auto lg:flex-1 lg:min-h-[320px] rounded-xl overflow-hidden border border-warm-border bg-surface">
              <iframe
                key={clinic.id}
                title={t('location.mapTitle', { place: label })}
                src={`https://maps.google.com/maps?q=${clinic.mapEmbedQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <div className="glass-panel rounded-2xl p-5 sm:p-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-teal">{t('location.callOrWhatsApp')}</h3>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {callNumbers.map(p => (
                  <a
                    key={p.raw}
                    href={`tel:${p.raw}`}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/70 border border-white hover:border-teal transition-colors"
                  >
                    <Phone className="w-4 h-4 shrink-0 text-teal" aria-hidden="true" />
                    <span>
                      <span className="block text-xs text-ink-muted leading-none">{p.label}</span>
                      <span className="block mt-1 font-bold text-navy">{p.number}</span>
                    </span>
                  </a>
                ))}
              </div>
              <a
                href={whatsappInquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 w-full flex items-center justify-center gap-2.5 p-3 rounded-xl bg-white hover:bg-emerald-50 text-navy border border-emerald-300 hover:border-[#25D366] transition-colors text-sm font-semibold"
              >
                <WhatsAppIcon variant="brand" className="w-5 h-5 shrink-0" />
                {t('location.whatsappButton', { number: clinic.phones[0].number })}
              </a>

              <div className="mt-4 pt-4 border-t border-warm-border/70 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-ink">
                <div>
                  <span className="font-semibold text-navy block">{t('location.route')}</span>
                  {t(`location.branches.${clinic.id}.route`)}
                </div>
                <div>
                  <span className="font-semibold text-navy block">{t('location.landmark')}</span>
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
