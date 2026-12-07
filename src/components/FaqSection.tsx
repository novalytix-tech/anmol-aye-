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
  const vars = {
    name: clinic.name,
    area: clinic.area,
    address: clinic.address.full,
    days: schedule.daysLong,
    hours: schedule.hours,
    phone: phone.number,
    doctor: doctor.name,
  };
  const [openIds, setOpenIds] = useState<string[]>([FAQS_DATA[0].id]);

  const toggleItem = (id: string) => {
    setOpenIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  return (
    <section
      id="faqs"
      className="py-10 sm:py-12 lg:py-16 bg-[#FFF8E7] border-t border-[#F2E5C4] relative"
      aria-labelledby="faq-title"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div id="faq-title">
          <SectionHeader
            level={1}
            eyebrow={t('faq.eyebrow')}
            title={t('faq.title')}
            description={t('faq.description', { area: clinic.area })}
            align="center"
          />
        </div>

        {/* Full-width Accessible Accordion List */}
        <div className="space-y-3">
          {FAQS_DATA.map((faq, index) => {
            const isOpen = openIds.includes(faq.id);
            const buttonId = `faq-btn-${faq.id}`;
            const panelId = `faq-panel-${faq.id}`;

            return (
              <div
                key={faq.id}
                className="bg-white border border-line rounded-2xl shadow-subtle overflow-hidden transition-all duration-200"
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    onClick={() => toggleItem(faq.id)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-3 sm:gap-4 hover:bg-blue-soft/35 transition-colors focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue"
                  >
                    <span className="flex items-start sm:items-center gap-3 min-w-0">
                      <span className="font-mono text-sm font-bold text-highlight w-7 shrink-0 pt-0.5 sm:pt-0">
                        0{index + 1}.
                      </span>
                      <span className="font-display font-bold text-[15.5px] sm:text-[17px] text-navy leading-snug">
                        {t(`faq.items.${faq.id}.question`, vars)}
                      </span>
                    </span>

                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 bg-blue text-white' : 'bg-blue-soft text-highlight'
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
                  className={`px-4 sm:px-6 pb-5 sm:pb-6 pt-3 text-[15px] text-body leading-relaxed border-t border-line ${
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
        <div className="mt-6 sm:mt-8 p-4 sm:p-5 rounded-2xl bg-white border border-line shadow-subtle flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 text-left">
            <div className="icon-phone-badge w-11 h-11 shrink-0">
              <PhoneCall className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-[15.5px] font-bold text-navy">{t('faq.moreTitle')}</p>
              <p className="text-[14px] text-muted mt-0.5">{t('faq.moreText')}</p>
            </div>
          </div>

          <a
            href={`tel:${phone.raw}`}
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#8B5E3C] hover:bg-[#744D30] text-white text-sm font-semibold transition-all shadow-[0_6px_16px_rgba(139,94,60,0.28)] hover:-translate-y-0.5 shrink-0"
          >
            <PhoneCall className="w-4 h-4 text-white shrink-0" aria-hidden="true" />
            {t('common.callNumber', { number: phone.number })}
          </a>
        </div>
      </div>
    </section>
  );
};
