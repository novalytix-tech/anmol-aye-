import React, { useState } from 'react';
import { useLang } from '../../lib/i18n';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  caption?: string;
  priority?: boolean;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = "",
  caption,
  priority = false
}) => {
  const [hasError, setHasError] = useState(false);
  const { t } = useLang();
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <figure className="relative w-full h-full overflow-hidden group">
      {!hasError ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
          className={`w-full h-full object-cover transition-all duration-700 ease-out ${
            isLoaded ? "opacity-100 scale-100" : "opacity-0 scale-[1.02]"
          } ${className}`}
        />
      ) : (
        /* Fallback medical graphic if image fails */
        <div className="w-full h-full min-h-[240px] bg-gradient-to-br from-navy/10 via-teal/10 to-surface flex flex-col items-center justify-center p-6 text-center border border-steel/20 rounded-xl">
          <div className="w-16 h-16 rounded-full bg-navy/10 text-teal flex items-center justify-center mb-3">
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </div>
          <p className="text-sm font-medium text-navy">{alt}</p>
          <span className="text-xs text-steel mt-1">{t('image.fallback')}</span>
        </div>
      )}

      {/* Subtle loader placeholder while image fetches */}
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 bg-surface/80 animate-pulse" aria-hidden="true" />
      )}

      {caption && (
        <figcaption className="sr-only">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};

