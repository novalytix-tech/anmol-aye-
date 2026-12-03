import React from 'react';
import { Trans } from 'react-i18next';
import { useDoctor } from '../context/BranchContext';
import { useLang } from '../lib/i18n';
import { SectionHeader } from './common/SectionHeader';
import {
  FileText,
  HelpCircle,
  Eye,
  CheckCircle2,
  ShieldAlert
} from 'lucide-react';

interface SeekItem {
  title: string;
  desc: string;
}

export const PatientGuide: React.FC = () => {
  const { t } = useLang();
  const doctor = useDoctor();
  const whenToSeek = t('guide.seek.items', { returnObjects: true }) as SeekItem[];
  const whatToBring = t('guide.bring.items', { returnObjects: true }) as string[];
  const questionsToAsk = t('guide.ask.items', { returnObjects: true }) as string[];

  return (
    <section
      id="patient-guide"
      className="py-16 sm:py-24 relative"
      aria-labelledby="patient-guide-title"
    >
      <div className="site-container">

        {/* Section Header */}
        <SectionHeader
          eyebrow={t('guide.eyebrow')}
          title={t('guide.title')}
          description={t('guide.description', { doctor: doctor.name })}
        />

        {/* 1. Critical Medical Emergency Callout Banner (Prominent & Accessible) */}
        <div
          role="alert"
          className="mb-12 rounded-2xl glass-panel border-l-4 border-l-red-500 p-6 sm:p-7"
        >
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base sm:text-lg text-navy mb-1.5 flex items-center gap-2">
                {t('guide.emergency.title')}
              </h3>
              <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed">
                <Trans
                  t={t}
                  i18nKey="guide.emergency.body"
                  components={{ b: <strong className="text-navy" /> }}
                />
              </p>
            </div>
          </div>
        </div>

        {/* 2. Three Editorial Information Columns: When to Seek, What to Bring, Questions to Ask */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Card 1: Common Reasons to Seek Consultation */}
          <div className="glass-panel rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-teal-subtle text-teal flex items-center justify-center mb-5">
                <Eye className="w-6 h-6" />
              </div>

              <h3 className="font-display text-lg font-bold text-navy mb-3">
                {t('guide.seek.title')}
              </h3>

              <p className="text-xs text-steel mb-5">
                {t('guide.seek.intro')}
              </p>

              <ul className="space-y-3.5 text-xs sm:text-sm text-charcoal">
                {whenToSeek.map((item, idx) => (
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

            <div className="mt-6 pt-4 border-t border-steel/15 text-xs text-steel">
              {t('guide.seek.footer')}
            </div>
          </div>

          {/* Card 2: What to Bring Along */}
          <div className="glass-panel rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-gold-subtle text-gold flex items-center justify-center mb-5">
                <FileText className="w-6 h-6" />
              </div>

              <h3 className="font-display text-lg font-bold text-navy mb-3">
                {t('guide.bring.title')}
              </h3>

              <p className="text-xs text-steel mb-5">
                {t('guide.bring.intro')}
              </p>

              <div className="space-y-3">
                {whatToBring.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-white/60 border border-white">
                    <CheckCircle2 className="w-4 h-4 text-teal shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-charcoal font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-steel/15 text-xs text-steel">
              {t('guide.bring.footer')}
            </div>
          </div>

          {/* Card 3: Useful Questions to Ask */}
          <div className="glass-panel rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-navy/10 text-navy flex items-center justify-center mb-5">
                <HelpCircle className="w-6 h-6" />
              </div>

              <h3 className="font-display text-lg font-bold text-navy mb-3">
                {t('guide.ask.title')}
              </h3>

              <p className="text-xs text-steel mb-5">
                {t('guide.ask.intro')}
              </p>

              <ul className="space-y-3 text-xs sm:text-sm text-charcoal-muted">
                {questionsToAsk.map((q, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 p-2.5 rounded-lg hover:bg-warm-ivory transition-colors">
                    <span className="font-mono text-xs font-semibold text-teal shrink-0">0{idx + 1}.</span>
                    <span className="leading-snug">{q}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-steel/15 text-xs text-steel">
              {t('guide.ask.footer')}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
