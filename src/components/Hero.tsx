import React from 'react';
import { useClinic, useDoctor } from '../context/BranchContext';
import { useBranchSchedule } from '../lib/schedule';
import { useLang } from '../lib/i18n';
import { ClinicPhotoImg } from './common/ClinicPhotoImg';
import { Phone, Calendar, MapPin, Clock, ArrowRight, BadgeCheck } from 'lucide-react';

const scrollToBooking = (e: React.MouseEvent<HTMLAnchorElement>) => {
  e.preventDefault();
  document.getElementById('appointment')?.scrollIntoView({ behavior: 'smooth' });
};

export const Hero: React.FC = () => {
  const { t } = useLang();
  const clinic = useClinic();
  const doctor = useDoctor();
  const [h0, h1, h2] = doctor.formerHospitals;
  const trustChips = [
    t('hero.chips.formerSurgeon', { hospital: h0.name, place: h0.place }),
    h1.name,
    t('hero.chips.hospitalPlace', { hospital: h2.name, place: h2.place }),
    t('hero.chips.cghs'),
    t('hero.chips.phaco'),
  ];
  const schedule = useBranchSchedule(clinic.id);
  const phone = clinic.phones[0];
  const photo = clinic.photos[0];

  return (
    <section id="hero" className="relative overflow-hidden pt-6 pb-14 sm:pt-10 md:pt-14 md:pb-20" aria-labelledby="hero-heading">
      <div
        className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-teal-subtle/50 via-warm-subtle/30 to-transparent rounded-full blur-3xl -z-10 pointer-events-none"
        aria-hidden="true"
      />

      <div className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          {/* Doctor */}
          <div className="lg:col-span-7 flex flex-col text-left">
            <p className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-panel text-teal text-xs font-semibold tracking-wider uppercase mb-4 w-fit">
              <span className="w-2 h-2 rounded-full bg-gold animate-pulse-subtle" aria-hidden="true" />
              {t('hero.eyebrow')}
            </p>

            <h1
              id="hero-heading"
              className="font-display text-[2.5rem] leading-[1.05] sm:text-5xl md:text-6xl xl:text-7xl font-bold text-navy tracking-tight"
            >
              {doctor.name}
            </h1>
            <p className="mt-3 text-lg sm:text-xl xl:text-2xl font-semibold text-teal-dark leading-snug text-balance">
              {t('hero.headline')}
            </p>
            <p className="mt-1.5 text-base sm:text-lg font-medium text-ink">{doctor.credentials}</p>

            {/* Trust chips */}
            <ul className="mt-6 flex flex-wrap gap-2" aria-label={t('hero.chipsLabel')}>
              {trustChips.map(chip => (
                <li
                  key={chip}
                  className="inline-flex items-start gap-1.5 px-3 py-1.5 rounded-xl bg-white/85 border border-warm-border text-[13px] sm:text-sm font-medium text-navy leading-snug shadow-subtle"
                >
                  <BadgeCheck className="w-4 h-4 mt-px shrink-0 text-teal" aria-hidden="true" />
                  <span>{chip}</span>
                </li>
              ))}
            </ul>

            {/* Actions */}
            <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <a
                href="#appointment"
                onClick={scrollToBooking}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-base font-semibold text-white liquid-btn bg-teal hover:bg-teal-hover transition-all rounded-xl shadow-md hover:shadow-lg active:scale-[0.98] group"
              >
                <Calendar className="w-4 h-4 text-white/90" aria-hidden="true" />
                <span>{t('nav.bookAppointment')}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </a>
              <a
                href={`tel:${phone.raw}`}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-base font-semibold text-navy bg-white hover:bg-warm-card transition-all rounded-xl border border-steel/30 hover:border-teal/50 shadow-subtle active:scale-[0.98]"
              >
                <Phone className="w-4 h-4 text-teal" aria-hidden="true" />
                <span>{t('common.callNumber', { number: phone.number })}</span>
              </a>
            </div>
          </div>

          {/* Portrait, or the selected clinic's photo until a portrait is added */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl p-2 bg-white border border-warm-border shadow-elevated">
              {/* Clinic photos are landscape (the boards are wide), so the frame is 4:3 and the card
                  overlaps only the photo's bottom edge, never the board. */}
              <div
                className={`relative ${doctor.photo ? 'aspect-[4/5]' : 'aspect-[4/3]'} w-full rounded-xl overflow-hidden bg-surface`}
              >
                {doctor.photo ? (
                  <img
                    src={doctor.photo}
                    alt={t('hero.photoAlt', { doctor: doctor.name })}
                    className="w-full h-full object-cover object-top"
                    fetchPriority="high"
                  />
                ) : (
                  <div key={clinic.id} className="photo-fade absolute inset-0">
                    <ClinicPhotoImg photo={photo} sizes="(min-width: 1024px) 40vw, 100vw" eager targetY={42} />
                  </div>
                )}
              </div>

              {!doctor.photo && (
                  <div key={`card-${clinic.id}`} className="photo-fade relative -mt-10 sm:-mt-14 mx-2 sm:mx-3 mb-1">
                    <div className="rounded-xl bg-white/95 backdrop-blur-md border border-warm-border shadow-elevated p-3.5 sm:p-4">
                      <p className="font-display font-bold text-navy text-base sm:text-lg leading-tight">
                        {clinic.name}, {clinic.area}
                      </p>
                      <p className="mt-1 flex items-start gap-1.5 text-[13px] sm:text-sm text-ink leading-snug">
                        <MapPin className="w-4 h-4 mt-px shrink-0 text-teal" aria-hidden="true" />
                        <span>{clinic.shortAddress}, {t('common.kanpur')}</span>
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] sm:text-sm">
                        <span className="inline-flex items-center gap-1.5 text-navy font-medium">
                          <Clock className="w-4 h-4 shrink-0 text-teal" aria-hidden="true" />
                          {schedule.todayHours ? t('schedule.today', { hours: schedule.todayHours }) : t('schedule.closedToday')}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold ${
                            schedule.open ? 'bg-emerald-50 text-emerald-700' : 'bg-surface text-ink'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${schedule.open ? 'bg-emerald-500' : 'bg-steel'}`} aria-hidden="true" />
                          {schedule.statusText}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
