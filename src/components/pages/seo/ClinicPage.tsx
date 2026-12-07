import React from 'react';
import { BRANCHES } from '../../../data/clinicData';
import { CLINIC_CONTENT, SERVICE_PAGES, type ClinicPageId } from '../../../seo/content';
import { CLINIC_PAGE_FOR } from '../../../seo/meta';
import { ClinicPhotoImg } from '../../common/ClinicPhotoImg';
import { ClinicCard, CtaRow, FaqList, RelatedLinks, SeoPageFrame } from './SeoParts';

/**
 * One clinic: address, hours, phone, directions, a photo, services, FAQs and a link to the other clinic.
 * CONTENT: needs doctor review (src/seo/content.ts).
 */
export const ClinicPage: React.FC<{ page: ClinicPageId }> = ({ page }) => {
  const c = CLINIC_CONTENT[page];
  const branch = BRANCHES[c.branch];
  const other = c.branch === 'yashoda' ? 'kidwai' : 'yashoda';
  const photo = branch.photos[0];
  return (
    <SeoPageFrame page={page} h1={c.h1} lead={c.intro}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        <ClinicCard branch={c.branch} headingLevel="h2" />
        {photo && (
          <div className="relative min-h-[240px] rounded-2xl overflow-hidden border border-line bg-blue-soft">
            <ClinicPhotoImg photo={photo} sizes="(min-width: 768px) 50vw, 100vw" className="absolute inset-0" />
          </div>
        )}
      </div>
      <p className="mt-3 text-[14px] text-muted">Timings can change; please call to confirm before visiting.</p>

      <RelatedLinks pages={SERVICE_PAGES} title="Eye care at this clinic" />
      <FaqList faqs={c.faqs} />
      <RelatedLinks pages={[CLINIC_PAGE_FOR[other], 'about', 'locations']} title="Also see" />

      <div className="mt-10 sm:mt-12 rounded-2xl bg-blue-soft border border-line p-5 sm:p-6">
        <p className="font-display text-[20px] font-bold text-heading">Book an appointment at {branch.name}</p>
        <p className="mt-1 text-[15.5px] text-body">Choose a date and time online, or call or WhatsApp us.</p>
        <CtaRow className="mt-4" />
      </div>
    </SeoPageFrame>
  );
};
