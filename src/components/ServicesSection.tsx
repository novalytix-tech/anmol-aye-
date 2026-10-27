import React from 'react';
import { SERVICES_DATA } from '../data/clinicData';
import { IMAGES } from '../data/images';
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
  const diagnosticServices = SERVICES_DATA.filter(s => s.category === 'diagnostic');
  const specialtyServices = SERVICES_DATA.filter(s => s.category === 'specialty' || s.id === 'geriatric-eye-care');

  return (
    <section 
      id="services" 
      className="py-16 sm:py-24 bg-warm-ivory relative"
      aria-labelledby="services-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <SectionHeader
          eyebrow="Clinical Ophthalmology & Consultations"
          title="Eye Care for Different Stages of Life."
          description="From routine vision check-ups to specialized cataract grading and phacoemulsification counseling, Anmol Eye Clinic offers patient-focused ophthalmic care in Yashoda Nagar, Kanpur."
        />

        {/* 1. FEATURED COMPOSITION: Cataract Care & Phacoemulsification (Distinctive Hero Feature) */}
        <div className="mb-14 bg-gradient-to-br from-navy to-navy-dark text-white rounded-3xl p-6 sm:p-8 lg:p-10 shadow-elevated border border-navy-light/40 relative overflow-hidden">
          
          <div 
            className="absolute top-0 right-0 w-96 h-96 bg-teal/20 rounded-full blur-3xl pointer-events-none" 
            aria-hidden="true" 
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
            
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/20 text-gold-light border border-gold/40 text-xs font-semibold mb-4">
                <span>Specialty Focus · Dr. Deepa Tewari</span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mb-4">
                Cataract Consultation & Phacoemulsification Guidance
              </h3>

              <p className="text-steel-subtle text-base leading-relaxed mb-6">
                Cataracts develop naturally as the eye's natural lens becomes cloudy over time, causing glare, dim colors, and blurred vision. We provide comprehensive slit-lamp evaluation, cataract density grading, and clear counseling regarding modern micro-incision phacoemulsification surgery and intraocular lens (IOL) choices.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <h4 className="text-sm font-semibold text-gold-light mb-1 flex items-center gap-2">
                    <Check className="w-4 h-4 text-gold" />
                    Clinical Lens Grading
                  </h4>
                  <p className="text-xs text-steel-subtle leading-relaxed">
                    Precise biomicroscopy to determine lens opacity level and visual interference.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <h4 className="text-sm font-semibold text-gold-light mb-1 flex items-center gap-2">
                    <Check className="w-4 h-4 text-gold" />
                    Surgical Counseling
                  </h4>
                  <p className="text-xs text-steel-subtle leading-relaxed">
                    Detailed explanation of phacoemulsification, monofocal and toric lens options.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="#appointment"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-teal hover:bg-teal-light text-white text-sm font-semibold transition-all shadow-sm"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Request Cataract Consultation</span>
                </a>
                <span className="text-xs text-steel-light">
                  * Clinical assessment & pre-operative guidance
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-white/20 shadow-glass-dark h-[280px] sm:h-[340px]">
                <SafeImage
                  src={IMAGES.cataractFeature.src}
                  alt={IMAGES.cataractFeature.alt}
                  caption={IMAGES.cataractFeature.caption}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 left-3 right-3 glass-dark p-3 rounded-lg text-xs text-white">
                  <p className="font-semibold text-gold-light">Optical Diagnostics</p>
                  <p className="text-[11px] text-steel-subtle">Precision biomicroscope for ocular assessment</p>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* 2. STRUCTURED GRID: Diagnostic & General Care Services (4 Distinct Cards) */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-navy">
              Comprehensive Diagnostic & Care Services
            </h3>
            <span className="text-xs text-steel">Clinical evaluations in Yashoda Nagar</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {diagnosticServices.map((service) => {
              const IconComponent = iconMap[service.icon] || Eye;
              return (
                <div 
                  key={service.id}
                  className="bg-white rounded-2xl p-6 border border-warm-border hover:border-teal/40 transition-all duration-300 shadow-subtle hover:shadow-card flex flex-col justify-between group"
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-warm-ivory text-teal group-hover:bg-teal group-hover:text-white transition-colors flex items-center justify-center mb-4">
                      <IconComponent className="w-6 h-6" />
                    </div>

                    <h4 className="font-display text-base font-bold text-navy mb-2 leading-snug group-hover:text-teal transition-colors">
                      {service.title}
                    </h4>

                    <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed mb-4">
                      {service.shortDesc}
                    </p>
                  </div>

                  {service.keyBenefits && (
                    <ul className="space-y-1.5 pt-4 border-t border-warm-border/60 text-xs text-steel">
                      {service.keyBenefits.map((benefit, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <Check className="w-3.5 h-3.5 text-teal shrink-0 mt-0.5" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. EDITORIAL LIST: Specialty & Support Care (4 Complementary Cards) */}
        <div className="mt-12 pt-10 border-t border-warm-border">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-navy">
              Specialized Care & Targeted Evaluations
            </h3>
            <span className="text-xs text-steel">Retina, Dry Eye, Squint & Senior Care</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {specialtyServices.map((service) => {
              const IconComponent = iconMap[service.icon] || Eye;
              return (
                <div 
                  key={service.id}
                  className="bg-white/80 rounded-2xl p-6 border border-steel/20 hover:border-teal/30 hover:bg-white transition-all shadow-subtle flex flex-col sm:flex-row gap-5 items-start"
                >
                  <div className="w-12 h-12 rounded-xl bg-teal-subtle text-teal shrink-0 flex items-center justify-center">
                    <IconComponent className="w-6 h-6" />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1.5">
                      <h4 className="font-display text-base font-bold text-navy">
                        {service.title}
                      </h4>
                      {service.tag && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-gold-subtle text-gold border border-gold/30">
                          {service.tag}
                        </span>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed mb-3">
                      {service.detailedDesc}
                    </p>

                    {service.keyBenefits && (
                      <div className="flex flex-wrap gap-2 text-[11px] text-steel">
                        {service.keyBenefits.map((benefit, i) => (
                          <span key={i} className="bg-warm-card px-2.5 py-1 rounded-md border border-warm-border">
                            {benefit}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Reassurance note */}
        <div className="mt-12 p-4 rounded-xl bg-warm-card border border-warm-border text-center text-xs text-charcoal-muted max-w-2xl mx-auto">
          <p>
            * All surgical procedures or interventions are discussed following a complete in-person clinical examination. We prioritize clinical indications and transparent patient education.
          </p>
        </div>

      </div>
    </section>
  );
};
