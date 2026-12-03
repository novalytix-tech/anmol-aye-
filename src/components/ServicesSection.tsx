import React from 'react';
import { SERVICES_DATA } from '../data/clinicData';
import { useClinic, useDoctor } from '../context/BranchContext';
import { IMAGES } from '../data/images';
import { useLang, i18n } from '../lib/i18n';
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
  Calendar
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

  // Service texts live in the locale files under services.items.<id>
  const item = (id: string, field: string) => t(`services.items.${id}.${field}`);
  const benefits = (id: string) => t(`services.items.${id}.keyBenefits`, { returnObjects: true }) as string[];
  const hasTag = (id: string) => i18n.exists(`services.items.${id}.tag`);

  return (
    <section
      id="services"
      className="py-16 sm:py-24 relative"
      aria-labelledby="services-title"
    >
      <div className="site-container">

        {/* Section Header */}
        <SectionHeader
          eyebrow={t('services.eyebrow')}
          title={t('services.title')}
          description={t('services.description', { clinic: clinic.name, area: clinic.area })}
        />

        {/* 1. FEATURED COMPOSITION: Cataract Care & Phacoemulsification (Distinctive Hero Feature) */}
        <div className="mb-14 bg-gradient-to-br from-teal-subtle via-white to-white rounded-3xl p-6 sm:p-8 lg:p-10 shadow-card border border-teal/15 relative overflow-hidden">

          <div
            className="absolute top-0 right-0 w-96 h-96 bg-teal/20 rounded-full blur-3xl pointer-events-none"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">

            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-subtle text-teal-dark border border-teal/25 text-xs font-semibold mb-4">
                <span>{t('services.feature.badge', { doctor: doctor.name })}</span>
              </div>

              <h3 className={`font-display text-2xl sm:text-3xl font-bold text-navy mb-4 ${lang === 'hi' ? '' : 'tracking-tight'}`}>
                {t('services.feature.title')}
              </h3>

              <p className="text-ink text-base leading-relaxed mb-6">
                {t('services.feature.body')}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <div className="p-4 rounded-xl bg-white border border-warm-border">
                  <h4 className="text-sm font-semibold text-teal mb-1 flex items-center gap-2">
                    <Check className="w-4 h-4 text-gold shrink-0" />
                    {t('services.feature.grading.title')}
                  </h4>
                  <p className="text-xs text-ink leading-relaxed">
                    {t('services.feature.grading.desc')}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white border border-warm-border">
                  <h4 className="text-sm font-semibold text-teal mb-1 flex items-center gap-2">
                    <Check className="w-4 h-4 text-gold shrink-0" />
                    {t('services.feature.counseling.title')}
                  </h4>
                  <p className="text-xs text-ink leading-relaxed">
                    {t('services.feature.counseling.desc')}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="#appointment"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl liquid-btn bg-teal hover:bg-teal-hover text-white text-sm font-semibold transition-all shadow-sm"
                >
                  <Calendar className="w-4 h-4 shrink-0" />
                  <span>{t('services.feature.cta')}</span>
                </a>
                <span className="text-xs text-steel">
                  {t('services.feature.ctaNote')}
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-warm-border shadow-card h-[280px] sm:h-[340px]">
                <SafeImage
                  src={IMAGES.cataractFeature.src}
                  alt={t(IMAGES.cataractFeature.altKey)}
                  caption={t(IMAGES.cataractFeature.captionKey)}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 left-3 right-3 glass-dark p-3 rounded-lg text-xs text-navy">
                  <p className="font-semibold text-teal">{t('services.feature.imageLabel')}</p>
                  <p className="text-xs text-ink">{t('services.feature.imageDesc')}</p>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* 2. STRUCTURED GRID: Diagnostic & General Care Services (4 Distinct Cards) */}
        <div className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 mb-6">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-navy">
              {t('services.diagnostic.title')}
            </h3>
            <span className="text-xs text-steel">{t('services.diagnostic.subtitle', { area: clinic.area })}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {diagnosticServices.map((service) => {
              const IconComponent = iconMap[service.icon] || Eye;
              return (
                <div
                  key={service.id}
                  className="glass-panel rounded-2xl p-6 hover:border-teal/40 transition-all duration-300 hover:shadow-card flex flex-col justify-between group"
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-teal-subtle text-teal group-hover:bg-teal group-hover:text-white transition-colors flex items-center justify-center mb-4">
                      <IconComponent className="w-6 h-6" />
                    </div>

                    <h4 className="font-display text-base font-bold text-navy mb-2 leading-snug group-hover:text-teal transition-colors">
                      {item(service.id, 'title')}
                    </h4>

                    <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed mb-4">
                      {item(service.id, 'shortDesc')}
                    </p>
                  </div>

                  <ul className="space-y-1.5 pt-4 border-t border-warm-border/60 text-xs text-steel">
                    {benefits(service.id).map((benefit, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-teal shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. EDITORIAL LIST: Specialty & Support Care (4 Complementary Cards) */}
        <div className="mt-12 pt-10 border-t border-warm-border">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 mb-6">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-navy">
              {t('services.specialty.title')}
            </h3>
            <span className="text-xs text-steel">{t('services.specialty.subtitle')}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {specialtyServices.map((service) => {
              const IconComponent = iconMap[service.icon] || Eye;
              return (
                <div
                  key={service.id}
                  className="glass-panel rounded-2xl p-6 hover:border-teal/30 transition-all flex flex-col sm:flex-row gap-5 items-start"
                >
                  <div className="w-12 h-12 rounded-xl bg-teal-subtle text-teal shrink-0 flex items-center justify-center">
                    <IconComponent className="w-6 h-6" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <h4 className="font-display text-base font-bold text-navy">
                        {item(service.id, 'title')}
                      </h4>
                      {hasTag(service.id) && (
                        <span className="px-2 py-0.5 rounded text-xs font-semibold bg-gold-subtle text-gold border border-gold/30">
                          {item(service.id, 'tag')}
                        </span>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed mb-3">
                      {item(service.id, 'detailedDesc')}
                    </p>

                    <div className="flex flex-wrap gap-2 text-xs text-steel">
                      {benefits(service.id).map((benefit, i) => (
                        <span key={i} className="bg-white/60 px-2.5 py-1 rounded-md border border-white">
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

        {/* Reassurance note */}
        <div className="mt-12 p-4 rounded-xl bg-white/60 border border-white text-center text-xs text-charcoal-muted max-w-2xl mx-auto">
          <p>
            {t('services.note')}
          </p>
        </div>

      </div>
    </section>
  );
};
