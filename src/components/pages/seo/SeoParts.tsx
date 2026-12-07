import React from 'react';
import { CalendarPlus, ChevronRight, Clock, MapPin, Phone } from 'lucide-react';
import { BRANCHES, CLINIC_INFO, type BranchId } from '../../../data/clinicData';
import { hrefFor, linkTo, type PageId } from '../../../lib/router';
import { whatsappUrl } from '../../../lib/whatsapp';
import { CLINIC_PAGE_FOR, ROUTE_META, hoursText } from '../../../seo/meta';
import type { Faq } from '../../../seo/content';
import { WhatsAppIcon } from '../../common/WhatsAppIcon';

/** Marks text written for the doctor to check: an HTML comment in the page source, nothing visible */
export const DoctorReviewMarker: React.FC = () => (
  <div hidden dangerouslySetInnerHTML={{ __html: '<!-- CONTENT: needs doctor review -->' }} />
);

/** Home › Page (the BreadcrumbList JSON-LD says the same) */
export const Breadcrumbs: React.FC<{ page: PageId }> = ({ page }) => (
  <nav aria-label="Breadcrumb" className="text-[14px] text-muted">
    <ol className="flex flex-wrap items-center gap-1">
      <li>
        <a href={hrefFor('home')} onClick={linkTo('home')} className="hover:text-blue underline-offset-2 hover:underline">
          {ROUTE_META.home.crumb}
        </a>
      </li>
      <li aria-hidden="true">
        <ChevronRight className="w-3.5 h-3.5" />
      </li>
      <li aria-current="page" className="font-semibold text-navy">
        {ROUTE_META[page].crumb}
      </li>
    </ol>
  </nav>
);

const PHONE = CLINIC_INFO.phones[0];
const WA_TEXT = 'Hello, I would like to book an appointment with Dr. Deepa Tewari.';

/** Book appointment, Call and WhatsApp */
export const CtaRow: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex flex-wrap gap-2.5 sm:gap-3 ${className}`}>
    <a
      href={hrefFor('book')}
      onClick={linkTo('book')}
      className="inline-flex items-center gap-2 h-12 px-5 rounded-xl bg-[#0866E9] hover:bg-[#0758C7] text-white text-[16px] font-semibold shadow-[0_8px_18px_-10px_rgba(8,102,233,0.7)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2"
    >
      <CalendarPlus className="w-5 h-5 shrink-0" aria-hidden="true" />
      Book appointment
    </a>
    <a
      href={`tel:${PHONE.raw}`}
      className="inline-flex items-center gap-2 h-12 px-5 rounded-xl bg-white border border-line text-navy text-[16px] font-semibold hover:border-blue transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2"
    >
      <Phone className="w-5 h-5 shrink-0 text-blue" aria-hidden="true" />
      Call {PHONE.number}
    </a>
    <a
      href={whatsappUrl(WA_TEXT)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 h-12 px-5 rounded-xl bg-white border-2 border-[#25D366] text-navy text-[16px] font-semibold hover:bg-[#25D366]/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2"
    >
      <WhatsAppIcon variant="brand" className="w-5 h-5 shrink-0" />
      WhatsApp
    </a>
  </div>
);

/** Address, hours, phone and directions for one clinic */
export const ClinicCard: React.FC<{ branch: BranchId; headingLevel?: 'h2' | 'h3' }> = ({ branch, headingLevel = 'h3' }) => {
  const c = BRANCHES[branch];
  const H = headingLevel;
  const page = CLINIC_PAGE_FOR[branch];
  return (
    <div className="rounded-2xl bg-white border border-line p-5 shadow-[0_2px_12px_-6px_rgba(16,43,96,0.14)]">
      <H className="font-display text-[19px] font-bold text-navy">
        <a href={hrefFor(page)} onClick={linkTo(page)} className="hover:text-blue">
          {c.name}, {c.area}
        </a>
      </H>
      <ul className="mt-3 space-y-2.5 text-[15px] text-body">
        <li className="flex items-start gap-2.5">
          <MapPin className="w-4 h-4 mt-1 shrink-0 text-blue" aria-hidden="true" />
          <address className="not-italic">
            {c.address.full} {c.address.pincode}
          </address>
        </li>
        <li className="flex items-start gap-2.5">
          <Clock className="w-4 h-4 mt-1 shrink-0 text-blue" aria-hidden="true" />
          <span>{hoursText(branch)}</span>
        </li>
        <li className="flex items-start gap-2.5">
          <Phone className="w-4 h-4 mt-1 shrink-0 text-blue" aria-hidden="true" />
          <a href={`tel:${PHONE.raw}`} className="font-semibold text-navy hover:text-blue">
            {PHONE.number}
          </a>
        </li>
      </ul>
      <a
        href={c.googleMapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex items-center gap-1.5 text-[15px] font-semibold text-blue hover:underline underline-offset-2"
      >
        Get directions on Google Maps
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  );
};

/** Both clinics side by side */
export const ClinicsBlock: React.FC = () => (
  <section aria-labelledby="clinics-heading" className="mt-10 sm:mt-12">
    <h2 id="clinics-heading" className="font-display text-[24px] sm:text-[28px] font-bold text-heading">
      Where to see Dr. Deepa Tewari in Kanpur
    </h2>
    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
      <ClinicCard branch="yashoda" />
      <ClinicCard branch="kidwai" />
    </div>
    <p className="mt-3 text-[14px] text-muted">Timings can change; please call to confirm before visiting.</p>
  </section>
);

/** Questions as headings, answers as plain text (visible without clicking, for patients and search engines) */
export const FaqList: React.FC<{ faqs: Faq[] }> = ({ faqs }) => (
  <section aria-labelledby="faq-heading" className="mt-10 sm:mt-12">
    <h2 id="faq-heading" className="font-display text-[24px] sm:text-[28px] font-bold text-heading">
      Frequently asked questions
    </h2>
    <div className="mt-4 divide-y divide-line rounded-2xl bg-white border border-line">
      {faqs.map(f => (
        <div key={f.q} className="p-5">
          <h3 className="text-[17px] font-bold text-navy">{f.q}</h3>
          <p className="mt-1.5 text-[15.5px] text-body leading-relaxed">{f.a}</p>
        </div>
      ))}
    </div>
  </section>
);

/** Links to related pages */
export const RelatedLinks: React.FC<{ pages: PageId[]; title?: string }> = ({ pages, title = 'Related pages' }) => (
  <nav aria-label={title} className="mt-10 sm:mt-12">
    <h2 className="font-display text-[22px] sm:text-[24px] font-bold text-heading">{title}</h2>
    <ul className="mt-3 flex flex-wrap gap-2.5">
      {pages.map(p => (
        <li key={p}>
          <a
            href={hrefFor(p)}
            onClick={linkTo(p)}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-white border border-line text-[15px] font-semibold text-navy hover:border-blue hover:text-blue transition-colors"
          >
            {ROUTE_META[p].crumb}
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  </nav>
);

/** Page frame: light band, breadcrumbs, one H1 and the lead text */
export const SeoPageFrame: React.FC<{ page: PageId; h1: string; lead: string; children: React.ReactNode; review?: boolean }> = ({
  page,
  h1,
  lead,
  children,
  review = true,
}) => (
  <div lang="en" className="bg-page">
    {review && <DoctorReviewMarker />}
    <section className="bg-blue-soft border-b border-line">
      <div className="site-container max-w-[1040px] py-8 sm:py-10 lg:py-12">
        <Breadcrumbs page={page} />
        <h1 className="mt-3 font-display text-[30px] sm:text-[38px] lg:text-[44px] font-bold text-heading leading-tight text-balance">{h1}</h1>
        <p className="mt-4 max-w-[68ch] text-[17px] sm:text-[18px] text-body leading-relaxed">{lead}</p>
        <CtaRow className="mt-6" />
      </div>
    </section>
    <div className="site-container max-w-[1040px] py-8 sm:py-10 lg:py-12">{children}</div>
  </div>
);
