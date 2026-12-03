import React, { useState } from 'react';
import { FAQS_DATA } from '../data/clinicData';
import { useClinic, useDoctor } from '../context/BranchContext';
import { useLang } from '../lib/i18n';
import { useBranchSchedule } from '../lib/schedule';
import { SectionHeader } from './common/SectionHeader';
import { ChevronDown, PhoneCall } from 'lucide-react';

export const FaqSection: React.FC = () => {
  const { t } = useLang();
  const clinic = useClinic();
  const doctor = useDoctor();
  const schedule = useBranchSchedule(clinic.id);
  const phone = clinic.phones[0];
  // Fill-ins for the questions and answers (selected branch, in the current language)
  const vars = {
    name: clinic.name,
    area: clinic.area,
    address: clinic.address.full,
    days: schedule.daysLong,
    hours: schedule.hours,
    phone: phone.number,
    doctor: doctor.name,
  };
  // First item open by default
  const [openIds, setOpenIds] = useState<string[]>([FAQS_DATA[0].id]);

  const toggleItem = (id: string) => {
    setOpenIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  return (
    <section 
      id="faqs" 
      className="py-16 sm:py-24 relative"
      aria-labelledby="faq-title"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <SectionHeader
          eyebrow={t('faq.eyebrow')}
          title={t('faq.title')}
          description={t('faq.description', { area: clinic.area })}
          align="center"
        />

        {/* Accessible Accordion List */}
        <div className="space-y-4">
          {FAQS_DATA.map((faq, index) => {
            const isOpen = openIds.includes(faq.id);
            const buttonId = `faq-btn-${faq.id}`;
            const panelId = `faq-panel-${faq.id}`;

            return (
              <div 
                key={faq.id}
                className="glass-panel rounded-2xl overflow-hidden transition-all duration-200"
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    onClick={() => toggleItem(faq.id)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 hover:bg-warm-ivory/50 transition-colors focus:outline-none focus:ring-2 focus:ring-teal"
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold text-teal w-6 shrink-0">
                        0{index + 1}.
                      </span>
                      <span className="font-display font-bold text-sm sm:text-base text-navy leading-snug">
                        {t(`faq.items.${faq.id}.question`, vars)}
                      </span>
                    </span>

                    <span 
                      className={`w-8 h-8 rounded-full bg-warm-ivory flex items-center justify-center shrink-0 text-steel transition-transform duration-200 ${
                        isOpen ? 'rotate-180 bg-teal-subtle text-teal' : ''
                      }`}
                      aria-hidden="true"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className={`px-5 sm:px-6 pb-6 pt-1 text-xs sm:text-sm text-charcoal-muted leading-relaxed border-t border-warm-border/50 ${
                    !isOpen ? 'hidden' : 'block'
                  }`}
                >
                  <p>{t(`faq.items.${faq.id}.answer`, vars)}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Additional Help Callout */}
        <div className="mt-10 p-5 rounded-2xl glass-panel text-center flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-teal-subtle text-teal flex items-center justify-center shrink-0">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-navy">{t('faq.moreTitle')}</p>
              <p className="text-xs text-steel">{t('faq.moreText')}</p>
            </div>
          </div>

          <a
            href={`tel:${phone.raw}`}
            className="px-4 py-2 rounded-lg bg-teal text-white text-xs font-semibold hover:bg-teal-hover transition-colors shrink-0"
          >
            {t('common.callNumber', { number: phone.number })}
          </a>
        </div>

      </div>
    </section>
  );
};
