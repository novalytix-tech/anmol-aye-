import React from 'react';
import { CLINIC_INFO } from '../data/clinicData';
import { IMAGES } from '../data/images';
import { SafeImage } from './common/SafeImage';
import { CheckCircle2, Calendar, Phone } from 'lucide-react';

export const AboutDoctor: React.FC = () => {
  return (
    <section 
      id="about-doctor" 
      className="py-16 sm:py-24 bg-navy text-white relative overflow-hidden"
      aria-labelledby="about-doctor-title"
    >
      {/* Subtle background radial glow */}
      <div 
        className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 bg-teal/15 rounded-full blur-3xl pointer-events-none -z-0" 
        aria-hidden="true" 
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Two-Column Editorial Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Doctor Image & Clinical Context (5 cols) */}
          <div className="lg:col-span-5 order-2 lg:order-1">
            <div className="relative rounded-2xl p-2 bg-white/10 backdrop-blur-md border border-white/15 shadow-glass-dark">
              
              <div className="h-[380px] sm:h-[440px] rounded-xl overflow-hidden bg-navy-dark relative">
                <SafeImage
                  src={IMAGES.doctor.src}
                  alt={IMAGES.doctor.alt}
                  caption={IMAGES.doctor.caption}
                  className="w-full h-full object-cover object-top"
                />

                <div 
                  className="absolute inset-0 bg-gradient-to-t from-navy-dark via-transparent to-transparent opacity-90"
                  aria-hidden="true"
                />

                {/* Overlaid Doctor Details */}
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="glass-dark p-3.5 rounded-lg border border-white/20">
                    <p className="font-display font-bold text-white text-base">
                      {CLINIC_INFO.doctor.name}
                    </p>
                    <p className="text-gold-light text-xs font-semibold">
                      {CLINIC_INFO.doctor.credentials} · {CLINIC_INFO.doctor.specialty}
                    </p>
                    <p className="text-[10px] text-steel-subtle mt-1 italic">
                      * Illustrative clinical consultation setting
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Doctor Introduction & Philosophy (7 cols) */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="w-6 h-px bg-gold" aria-hidden="true"></span>
              <span className="text-xs sm:text-sm font-semibold tracking-wider uppercase text-gold-light">
                Consultant Ophthalmologist
              </span>
            </div>

            <h2 
              id="about-doctor-title"
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight leading-tight mb-6"
            >
              Care That Begins with Listening.
            </h2>

            <div className="space-y-4 text-steel-subtle text-base sm:text-lg leading-relaxed">
              <p>
                <strong className="text-white font-medium">{CLINIC_INFO.doctor.name} ({CLINIC_INFO.doctor.credentials})</strong> provides ophthalmology consultations and eye care services at <strong className="text-white font-medium">{CLINIC_INFO.name}</strong> in Yashoda Nagar, Kanpur.
              </p>
              
              <p className="text-sm sm:text-base text-steel-subtle/90">
                Focusing on thorough clinical examination and clear, empathetic patient communication, Dr. Tewari evaluates cataracts, phacoemulsification readiness, refractive issues, and general eye disorders. Every consultation is structured to give patients and their families the time needed to understand visual changes and available management steps.
              </p>
            </div>

            {/* Core Clinical Focus Areas */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/5 border border-white/10">
                <CheckCircle2 className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-white">Cataract & Phaco Care</h3>
                  <p className="text-xs text-steel-subtle mt-0.5">Clinical grading and modern surgical options counseling.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/5 border border-white/10">
                <CheckCircle2 className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-white">Patient-Paced Evaluations</h3>
                  <p className="text-xs text-steel-subtle mt-0.5">Unhurried check-ups with special attention for senior patients.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/5 border border-white/10">
                <CheckCircle2 className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-white">Transparent Medical Advice</h3>
                  <p className="text-xs text-steel-subtle mt-0.5">Straightforward assessments without unnecessary interventions.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/5 border border-white/10">
                <CheckCircle2 className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-white">Kanpur Community Care</h3>
                  <p className="text-xs text-steel-subtle mt-0.5">Conveniently located for Yashoda Nagar & South Kanpur residents.</p>
                </div>
              </div>
            </div>

            {/* Consultation Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-4 pt-4 border-t border-white/15">
              <a
                href="#appointment"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-teal hover:bg-teal-light text-white text-sm font-semibold transition-all shadow-sm active:scale-[0.98]"
              >
                <Calendar className="w-4 h-4" />
                <span>Request Doctor Consultation</span>
              </a>

              <a
                href={`tel:${CLINIC_INFO.phones[0].raw}`}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 text-sm font-medium transition-all"
              >
                <Phone className="w-4 h-4 text-gold" />
                <span>Clinic Desk: {CLINIC_INFO.phones[0].number}</span>
              </a>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
