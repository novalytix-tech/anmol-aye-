import React from 'react';
import type { ClinicPhoto } from '../../data/clinicData';
import { useLang } from '../../lib/i18n';

interface ClinicPhotoImgProps {
  photo: ClinicPhoto;
  /** CSS sizes for srcset, e.g. "(min-width: 1024px) 40vw, 100vw" */
  sizes: string;
  eager?: boolean;
  /** Where the board should sit vertically when the photo is zoomed, in % of the frame (default 50) */
  targetY?: number;
  className?: string;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** "/clinics/kidwai/kidwai-2-800.webp" -> "kidwai-2": the key of its alt text in src/locales (section "photos") */
export const photoId = (photo: ClinicPhoto) => photo.src800.split('/').pop()!.replace(/-800\.webp$/, '');

/**
 * A clinic photo with its 800/1600 versions. object-position keeps Dr. Deepa Tewari's board in the
 * crop; photos with `zoom` are also enlarged around the board (moved to the centre, never leaving
 * empty edges), so other doctors' signs on the building fall out of the frame.
 */
export const ClinicPhotoImg: React.FC<ClinicPhotoImgProps> = ({ photo, sizes, eager = false, targetY = 50, className = '' }) => {
  const { t } = useLang();
  const zoom = photo.zoom ?? 1;
  let transform: string | undefined;
  if (zoom > 1) {
    // With object-position at the board point, the board sits at that same % of the frame.
    const [x, y] = photo.position.split(/\s+/).map(v => parseFloat(v));
    const tx = clamp(50 - x * zoom, 100 - 100 * zoom, 0);
    const ty = clamp(targetY - y * zoom, 100 - 100 * zoom, 0);
    transform = `translate(${tx}%, ${ty}%) scale(${zoom})`;
  }
  return (
    <img
      src={photo.src800}
      srcSet={`${photo.src800} ${photo.width800}w, ${photo.src1600} ${photo.width1600}w`}
      sizes={zoom > 1 ? sizes.replace(/(\d+)vw/g, (_, n) => `${Math.round(Number(n) * zoom)}vw`) : sizes}
      alt={t(`photos.${photoId(photo)}`)}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      style={{ objectPosition: photo.position, transform, transformOrigin: '0 0' }}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};
