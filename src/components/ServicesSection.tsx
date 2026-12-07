import React from 'react';
import { SERVICES_DATA } from '../data/clinicData';
import { useClinic, useDoctor } from '../context/BranchContext';
import { IMAGES } from '../data/images';
import { useLang, i18n } from '../lib/i18n';
import { BOOKING_HREF, goToBooking } from '../lib/router';
import { SectionHeader } from './common/SectionHeader';
import { SafeImage } from './common/SafeImage';
import {
  Eye,
  Activity,
  Search,
  Glasses,
  Droplets,
  ShieldAlert,
  Disc,
  Target,
  Compass,
  HeartHandshake,
  Check,
  Calendar,
} from 'lucide-react';

const iconMap: Record<string, React.ElementType> = {
  Eye,
  Activity,
  Search,
  Glasses,
  Droplets,
  ShieldAlert,
  Disc,
  Target,
  Compass,
  HeartHandshake
};

export const ServicesSection: React.FC = () => {
  const { t, lang } = useLang();
  const clinic = useClinic();
  const doctor = useDoctor();
  const diagnosticServices = SERVICES_DATA.filter(s => s.category === 'diagnostic');
  const specialtyServices = SERVICES_DATA.filter(s => s.category === 'specialty' || s.id === 'geriatric-eye-care');

  const item = (id: string, field: string) => t(`services.items.${id}.${field}`);
  const benefits = (id: string) => t(`services.items.${id}.keyBenefits`, { returnObjects: true }) as string[];
  const hasTag = (id: string) => i18n.exists(`services.items.${id}.tag`);

  return (
    <section
      id="services"
      className="py-10 sm:py-12 lg:py-16 bg-white border-y border-line relative"
      aria-labelledby="services-title"
    >
      <div className="site-container">
        <div id="services-title">
          <SectionHeader
            level={1}
            eyebrow={t('services.eyebrow')}
            title={t('services.title')}
            description={t('services.description', { clinic: clinic.name, area: clinic.area })}
          />
        </div>

        {/* 1. FEATURED COMPOSITION: Cataract Care & Phacoemulsification */}
        <div className="mb-8 sm:mb-10 bg-blue-soft/70 rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-8 shadow-card border border-blue-line relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center relative z-10">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white text-highlight border border-blue-line text-[13px] font-bold mb-4">
                <span>{t('services.feature.badge', { doctor: doctor.name })}</span>
              </div>

              <h3 className={`font-display text-[22px] sm:text-[28px] font-bold text-navy mb-3.5 leading-tight ${lang === 'hi' ? '' : 'tracking-tight'}`}>
                {t('services.feature.title')}
              </h3>

              <p className="text-body text-[15.5px] sm:text-base leading-relaxed mb-6">
                {t('services.feature.body')}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 mb-6 sm:mb-8">
                <div className="p-4 rounded-xl bg-white border border-line shadow-subtle">
                  <h4 className="text-[15px] font-bold text-heading mb-1.5 flex items-center gap-2">
                    <Check className="w-4 h-4 text-blue shrink-0" />
                    {t('services.feature.grading.title')}
                  </h4>
                  <p className="text-[14px] text-body leading-relaxed">
                    {t('services.feature.grading.desc')}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white border border-line shadow-subtle">
                  <h4 className="text-[15px] font-bold text-heading mb-1.5 flex items-center gap-2">
                    <Check className="w-4 h-4 text-blue shrink-0" />
                    {t('services.feature.counseling.title')}
                  </h4>
                  <p className="text-[14px] text-body leading-relaxed">
                    {t('services.feature.counseling.desc')}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4">
                <a
                  href={BOOKING_HREF}
                  onClick={goToBooking}
                  className="btn-book-glow inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl liquid-btn bg-[#0866E9] hover:bg-[#0758C7] text-white text-[15px] font-semibold"
                >
                  <Calendar className="w-4 h-4 shrink-0 text-white" />
                  <span>{t('services.feature.cta')}</span>
                </a>
                <span className="text-[13.5px] font-medium text-label">
                  {t('services.feature.ctaNote')}
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-line shadow-card h-[250px] sm:h-[320px] lg:h-[340px] bg-white">
                <SafeImage
                  src={IMAGES.cataractFeature.src}
                  alt={t(IMAGES.cataractFeature.altKey)}
                  caption={t(IMAGES.cataractFeature.captionKey)}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-sm border border-line p-3 rounded-xl shadow-card">
                  <p className="font-bold text-sm text-navy">{t('services.feature.imageLabel')}</p>
                  <p className="text-[13px] text-body mt-0.5">{t('services.feature.imageDesc')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. STRUCTURED GRID: Diagnostic & General Care Services */}
        <div className="mb-6">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-5 sm:mb-6">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-heading">
              {t('services.diagnostic.title')}
            </h3>
            <span className="text-[13.5px] font-medium text-muted">{t('services.diagnostic.subtitle', { area: clinic.area })}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
            {diagnosticServices.map((service) => {
              const IconComponent = iconMap[service.icon] || Eye;
              return (
                <div
                  key={service.id}
                  className="bg-page rounded-2xl border border-line p-5 sm:p-6 shadow-subtle hover:border-blue hover:shadow-card transition-all duration-300 flex flex-col justify-between group"
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-blue-soft border border-blue-line text-blue group-hover:bg-blue group-hover:text-white transition-colors flex items-center justify-center mb-4">
                      <IconComponent className="w-6 h-6" />
                    </div>

                    <h4 className="font-display text-[17px] font-bold text-navy mb-2 leading-snug group-hover:text-blue transition-colors">
                      {item(service.id, 'title')}
                    </h4>

                    <p className="text-[14.5px] sm:text-[15px] text-body leading-relaxed mb-4">
                      {item(service.id, 'shortDesc')}
                    </p>
                  </div>

                  <ul className="space-y-2 pt-4 border-t border-line text-[13.5px] text-label font-medium">
                    {benefits(service.id).map((benefit, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-blue shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. SPECIALTY CARE & TARGETED EVALUATIONS */}
        <div className="mt-8 sm:mt-10 pt-6 sm:pt-8 border-t border-line">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-4 sm:mb-5">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-heading">
              {t('services.specialty.title')}
            </h3>
            <span className="text-[13.5px] font-medium text-muted">{t('services.specialty.subtitle')}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {specialtyServices.map((service) => {
              const IconComponent = iconMap[service.icon] || Eye;
              return (
                <div
                  key={service.id}
                  className="bg-page rounded-2xl border border-line p-4 sm:p-5 shadow-subtle hover:border-blue hover:shadow-card transition-all flex flex-col sm:flex-row gap-3.5 sm:gap-4 items-start"
                >
                  <div className="w-11 h-11 rounded-xl bg-blue-soft border border-blue-line text-blue shrink-0 flex items-center justify-center">
                    <IconComponent className="w-5 h-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h4 className="font-display text-[16.5px] font-bold text-navy leading-snug">
                        {item(service.id, 'title')}
                      </h4>
                      {hasTag(service.id) && (
                        <span className="px-2 py-0.5 rounded-md text-[12px] font-bold bg-yellow-bg text-navy border border-yellow-dark/40">
                          {item(service.id, 'tag')}
                        </span>
                      )}
                    </div>

                    <p className="text-[14px] sm:text-[14.5px] text-body leading-relaxed mb-3">
                      {item(service.id, 'detailedDesc')}
                    </p>

                    <div className="flex flex-wrap gap-1.5 text-[12.5px] font-medium text-label">
                      {benefits(service.id).map((benefit, i) => (
                        <span key={i} className="bg-white px-2.5 py-0.5 rounded-lg border border-line">
                          {benefit}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
