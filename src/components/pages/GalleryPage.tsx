import React from 'react';
import type { BranchId } from '../../data/clinicData';
import { clinicFor } from '../../context/BranchContext';
import { useLang } from '../../lib/i18n';
import { SectionHeader } from '../common/SectionHeader';
import { PhotoCarousel } from '../common/PhotoCarousel';

const BRANCHES: BranchId[] = ['yashoda', 'kidwai'];

/** Gallery page: the photos of both clinics, so patients recognise them when they arrive */
export const GalleryPage: React.FC = () => {
  const { t, lang } = useLang();
  return (
    <section id="gallery" aria-labelledby="gallery-title" className="py-10 sm:py-12 lg:py-16 bg-white">
      <div className="site-container">
        <div id="gallery-title">
          <SectionHeader
            level={1} title={t('pages.gallery.title')} description={t('pages.gallery.intro')} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {BRANCHES.map(id => {
            const c = clinicFor(id, lang);
            const label = `${c.name}, ${c.area}`;
            return (
              <figure key={id} className="min-w-0">
                <PhotoCarousel
                  photos={c.photos}
                  label={label}
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className="aspect-[4/3] w-full border border-line"
                />
                <figcaption className="mt-3">
                  <span className="block font-semibold text-navy text-[16px]">{label}</span>
                  <span className="block text-[14px] text-muted mt-0.5">{c.shortAddress}</span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
};
