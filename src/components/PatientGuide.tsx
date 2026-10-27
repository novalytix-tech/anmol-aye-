import React from 'react';
import { PATIENT_GUIDELINES } from '../data/clinicData';
import { SectionHeader } from './common/SectionHeader';
import { 
  FileText, 
  HelpCircle, 
  Eye, 
  CheckCircle2, 
  ShieldAlert 
} from 'lucide-react';

export const PatientGuide: React.FC = () => {
  return (
    <section 
      id="patient-guide" 
      className="py-16 sm:py-24 bg-surface-light relative"
      aria-labelledby="patient-guide-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <SectionHeader
          eyebrow="Practical Patient Guidance"
          title="Your Eye Health Deserves Attention."
          description="A well-prepared eye consultation helps Dr. Deepa Tewari understand your visual lifestyle and medical history to provide tailored care."
        />

        {/* 1. Critical Medical Emergency Callout Banner (Prominent & Accessible) */}
        <div 
          role="alert"
          className="mb-12 rounded-2xl bg-white border-l-4 border-l-red-500 border-y border-r border-steel/20 p-6 sm:p-7 shadow-subtle"
        >
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base sm:text-lg text-navy mb-1.5 flex items-center gap-2">
                When to Seek Urgent Emergency Care
              </h3>
              <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed">
                If you experience <strong className="text-navy">sudden painless vision loss</strong>, acute severe eye pain with nausea, sudden appearance of bright light flashes, or a dense shower of new floaters, please proceed directly to an emergency eye hospital. These symptoms indicate urgent conditions that require immediate emergency intervention rather than scheduled outpatient visits.
              </p>
            </div>
          </div>
        </div>

        {/* 2. Three Editorial Information Columns: When to Seek, What to Bring, Questions to Ask */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Card 1: Common Reasons to Seek Consultation */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-steel/20 shadow-subtle flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-teal-subtle text-teal flex items-center justify-center mb-5">
                <Eye className="w-6 h-6" />
              </div>

              <h3 className="font-display text-lg font-bold text-navy mb-3">
                Signs You Need an Eye Exam
              </h3>
              
              <p className="text-xs text-steel mb-5">
                Subtle vision changes frequently occur gradually. Schedule a check-up if you notice:
              </p>

              <ul className="space-y-3.5 text-xs sm:text-sm text-charcoal">
                {PATIENT_GUIDELINES.whenToSeek.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal shrink-0 mt-2" />
                    <div>
                      <strong className="text-navy font-semibold block">{item.title}</strong>
                      <span className="text-steel leading-relaxed">{item.desc}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-steel/15 text-[11px] text-steel">
              Regular annual check-ups are advised for patients over 40.
            </div>
          </div>

          {/* Card 2: What to Bring Along */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-steel/20 shadow-subtle flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-gold-subtle text-gold flex items-center justify-center mb-5">
                <FileText className="w-6 h-6" />
              </div>

              <h3 className="font-display text-lg font-bold text-navy mb-3">
                What to Bring to the Clinic
              </h3>
              
              <p className="text-xs text-steel mb-5">
                Carrying your prior ophthalmic and medical history ensures a comprehensive evaluation:
              </p>

              <div className="space-y-3">
                {PATIENT_GUIDELINES.whatToBring.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-warm-ivory border border-warm-border">
                    <CheckCircle2 className="w-4 h-4 text-teal shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-charcoal font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-steel/15 text-[11px] text-steel">
              If your pupils are dilated during the exam, bring dark sunglasses for comfort afterwards.
            </div>
          </div>

          {/* Card 3: Useful Questions to Ask */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-steel/20 shadow-subtle flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-navy/10 text-navy flex items-center justify-center mb-5">
                <HelpCircle className="w-6 h-6" />
              </div>

              <h3 className="font-display text-lg font-bold text-navy mb-3">
                Questions for Your Doctor
              </h3>
              
              <p className="text-xs text-steel mb-5">
                We encourage questions. Here are meaningful topics to discuss during your consultation:
              </p>

              <ul className="space-y-3 text-xs sm:text-sm text-charcoal-muted">
                {PATIENT_GUIDELINES.questionsToAsk.map((q, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 p-2.5 rounded-lg hover:bg-warm-ivory transition-colors">
                    <span className="font-mono text-xs font-semibold text-teal shrink-0">0{idx + 1}.</span>
                    <span className="leading-snug">{q}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-steel/15 text-[11px] text-steel">
              Our clinic strives to answer all your questions thoroughly without rushing.
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
