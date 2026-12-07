import React from 'react';
import { Check } from 'lucide-react';
import { SERVICE_CONTENT, type ServicePageId } from '../../../seo/content';
import { CtaRow, ClinicsBlock, FaqList, RelatedLinks, SeoPageFrame } from './SeoParts';

/**
 * A treatment / test page (cataract, eye test, glaucoma, retina, squint): a direct answer at the top,
 * then signs, treatment and what to expect, FAQs, both clinics and related pages.
 * CONTENT: needs doctor review (src/seo/content.ts).
 */
export const ServicePage: React.FC<{ page: ServicePageId }> = ({ page }) => {
  const c = SERVICE_CONTENT[page];
  return (
    <SeoPageFrame page={page} h1={c.h1} lead={c.answer}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {c.sections.map(s => (
          <section key={s.heading} className="rounded-2xl bg-white border border-line p-5 sm:p-6 shadow-[0_2px_12px_-6px_rgba(16,43,96,0.14)]">
            <h2 className="font-display text-[21px] sm:text-[22px] font-bold text-heading">{s.heading}</h2>
            {s.intro && <p className="mt-2 text-[15.5px] text-body leading-relaxed">{s.intro}</p>}
            {s.points && (
              <ul className="mt-3 space-y-2">
                {s.points.map(point => (
                  <li key={point} className="flex items-start gap-2 text-[15.5px] text-body leading-relaxed">
                    <Check className="w-4 h-4 mt-1 shrink-0 text-blue" strokeWidth={3} aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <FaqList faqs={c.faqs} />
      <ClinicsBlock />
      <RelatedLinks pages={c.related} />

      <div className="mt-10 sm:mt-12 rounded-2xl bg-blue-soft border border-line p-5 sm:p-6">
        <p className="font-display text-[20px] font-bold text-heading">Book an appointment with Dr. Deepa Tewari</p>
        <p className="mt-1 text-[15.5px] text-body">Choose a clinic, date and time online, or call or WhatsApp us.</p>
        <CtaRow className="mt-4" />
      </div>
    </SeoPageFrame>
  );
};
