import React from 'react';
import { CLINIC_INFO } from '../data/clinicData';
import { IMAGES } from '../data/images';
import { SafeImage } from './common/SafeImage';
import { Phone, Calendar, MapPin, Clock, ShieldCheck, ArrowRight } from 'lucide-react';

export const Hero: React.FC = () => {
  return (
    <section 
      id="hero" 
      className="relative overflow-hidden pt-8 pb-16 md:pt-14 md:pb-24 bg-warm-ivory"
      aria-labelledby="hero-heading"
    >
      {/* Subtle organic light accent behind hero */}
      <div 
        className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-teal-subtle/50 via-warm-subtle/30 to-transparent rounded-full blur-3xl -z-10 pointer-events-none" 
        aria-hidden="true"
      />
      <div 
        className="absolute -bottom-10 left-0 w-72 h-72 bg-gold-subtle/40 rounded-full blur-2xl -z-10 pointer-events-none" 
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Asymmetrical 2-Column Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Left Column: Editorial Content (7 cols on desktop) */}
          <div className="lg:col-span-7 flex flex-col justify-center text-left">
            
            {/* Eyebrow Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-warm-card border border-warm-border text-teal text-xs font-semibold tracking-wider uppercase mb-5 w-fit shadow-subtle">
              <span className="w-2 h-2 rounded-full bg-gold animate-pulse-subtle" />
              <span>Personalized Eye Care · Yashoda Nagar, Kanpur</span>
            </div>

            {/* Main Headline */}
            <h1 
              id="hero-heading"
              className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-[3.25rem] font-bold text-navy tracking-tight leading-[1.15] text-balance mb-6"
            >
              Clearer Vision Starts with the Right Eye Care.
            </h1>

            {/* Supporting Copy */}
            <p className="text-base sm:text-lg text-charcoal-muted leading-relaxed max-w-2xl mb-8 text-pretty">
              Thoughtful eye consultations, vision assessments, and cataract care for you and your family at <strong className="text-navy font-semibold">{CLINIC_INFO.name}</strong>, led by <span className="text-teal font-semibold">Dr. Deepa Tewari (MBBS, DNB)</span>.
            </p>

            {/* CTAs & Microactions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-10">
              <a
                href="#appointment"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-teal hover:bg-teal-hover transition-all rounded-xl shadow-md hover:shadow-lg active:scale-[0.98] group"
              >
                <Calendar className="w-4 h-4 text-white/90" />
                <span>Book an Appointment</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </a>

              <a
                href={`tel:${CLINIC_INFO.phones[0].raw}`}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-semibold text-navy bg-white hover:bg-warm-card transition-all rounded-xl border border-steel/30 hover:border-teal/50 shadow-subtle active:scale-[0.98]"
              >
                <Phone className="w-4 h-4 text-teal" />
                <span>Call Clinic: {CLINIC_INFO.phones[0].number}</span>
              </a>
            </div>

            {/* Subtle Location & Timing Strip */}
            <div className="pt-6 border-t border-warm-border/80 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-charcoal">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-teal shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-navy">Yashoda Nagar, Kanpur</p>
                  <p className="text-steel leading-relaxed">R-26, Nr Shukla Bakery & Central Bank</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-navy">Consultation Timings</p>
                  <p className="text-steel leading-relaxed">Mon – Sun: 11:00 AM – 2:00 PM <span className="text-[10px] text-steel/80">(Verify by call)</span></p>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Editorial Image Composition with Glassmorphism Overlay (5 cols) */}
          <div className="lg:col-span-5 relative mt-4 lg:mt-0">
            
            {/* Elegant Outer Frame */}
            <div className="relative rounded-2xl p-2.5 bg-gradient-to-b from-white to-warm-card border border-warm-border shadow-elevated">
              
              <div className="relative h-[380px] sm:h-[440px] md:h-[480px] w-full rounded-xl overflow-hidden bg-surface">
                <SafeImage
                  src={IMAGES.hero.src}
                  alt={IMAGES.hero.alt}
                  caption={IMAGES.hero.caption}
                  priority={true}
                  className="h-full w-full object-cover"
                />

                {/* Subtle gradient vignette at bottom for text contrast */}
                <div 
                  className="absolute inset-0 bg-gradient-to-t from-navy/60 via-transparent to-transparent opacity-80" 
                  aria-hidden="true" 
                />

                {/* Micro Top Tag */}
                <div className="absolute top-4 left-4 z-10">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-navy/85 backdrop-blur-md text-white border border-white/20">
                    <ShieldCheck className="w-3.5 h-3.5 text-gold-light" />
                    MBBS · DNB Ophthalmology
                  </span>
                </div>
              </div>

              {/* Realistic Glassmorphism Floating Panel Overlapping Image */}
              <div 
                className="glass-panel absolute -bottom-6 -left-4 sm:-left-6 right-6 sm:right-auto sm:max-w-xs p-4 rounded-xl shadow-glass border border-white/80 animate-float"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-teal/15 text-teal flex items-center justify-center shrink-0 mt-0.5">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold tracking-wider uppercase text-teal block">
                      Consultation Hours
                    </span>
                    <p className="text-sm font-bold text-navy mt-0.5">
                      11:00 AM – 2:00 PM
                    </p>
                    <p className="text-[11px] text-steel mt-0.5 leading-snug">
                      Dr. Deepa Tewari · Yashoda Nagar
                    </p>
                  </div>
                </div>
              </div>

            </div>

            {/* Editorial Caption below image */}
            <p className="text-[11px] text-steel mt-8 text-center lg:text-left italic">
              * Clinical biomicroscopy evaluation. Timings subject to clinic confirmation prior to visit.
            </p>

          </div>

        </div>

      </div>
    </section>
  );
};

