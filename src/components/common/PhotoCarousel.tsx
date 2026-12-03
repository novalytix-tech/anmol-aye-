import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ClinicPhoto } from '../../data/clinicData';
import { ClinicPhotoImg } from './ClinicPhotoImg';
import { useLang } from '../../lib/i18n';

interface PhotoCarouselProps {
  photos: ClinicPhoto[];
  /** Names the set for screen readers, e.g. "Hemlata Clinic, Kidwai Nagar" */
  label: string;
  sizes: string;
  className?: string;
}

/**
 * Swipeable photo strip (native scroll-snap, so swiping feels right on phones), with arrows and dots
 * on larger screens. Photos after the first load lazily.
 */
export const PhotoCarousel: React.FC<PhotoCarouselProps> = ({ photos, label, sizes, className = '' }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const { t } = useLang();
  const [index, setIndex] = useState(0);

  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const next = (i + photos.length) % photos.length;
    track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' });
  };

  const onScroll = () => {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;
    const i = Math.round(track.scrollLeft / track.clientWidth);
    if (i !== index) setIndex(Math.max(0, Math.min(photos.length - 1, i)));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(index + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(index - 1);
    }
  };

  const arrow =
    'hidden md:flex absolute top-1/2 -translate-y-1/2 w-10 h-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-elevated border border-white hover:bg-white hover:text-blue transition-colors';

  return (
    <div className={`relative rounded-xl overflow-hidden bg-blue-soft ${className}`} role="region" aria-roledescription="carousel" aria-label={t('carousel.photos', { label })}>
      <div
        ref={trackRef}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
        tabIndex={0}
        className="snap-carousel flex h-full overflow-x-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-inset"
      >
        {photos.map((photo, i) => (
          <div
            key={photo.src800}
            className="relative h-full w-full shrink-0 overflow-hidden"
            role="group"
            aria-roledescription="slide"
            aria-label={t('carousel.slide', { n: i + 1, total: photos.length })}
          >
            <ClinicPhotoImg photo={photo} sizes={sizes} eager={i === 0} />
          </div>
        ))}
      </div>

      {photos.length > 1 && (
        <>
          <button type="button" onClick={() => goTo(index - 1)} className={`${arrow} left-3`} aria-label={t('carousel.previous')}>
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button type="button" onClick={() => goTo(index + 1)} className={`${arrow} right-3`} aria-label={t('carousel.next')}>
            <ChevronRight className="w-5 h-5" />
          </button>
          <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5 pointer-events-none">
            {photos.map((photo, i) => (
              <button
                key={photo.src800}
                type="button"
                onClick={() => goTo(i)}
                aria-label={t('carousel.show', { n: i + 1 })}
                aria-current={i === index}
                className="pointer-events-auto p-1.5 -m-1"
              >
                <span
                  className={`block h-2 rounded-full transition-all ${i === index ? 'w-5 bg-white' : 'w-2 bg-white/60'} shadow`}
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
