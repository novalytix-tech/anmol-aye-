import React from 'react';

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  theme?: 'dark' | 'light';
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  description,
  align = 'left',
  theme = 'light',
  className = ''
}) => {
  const isCenter = align === 'center';
  const isDark = theme === 'dark';

  return (
    <div className={`mb-10 md:mb-14 ${isCenter ? 'text-center mx-auto' : 'text-left'} ${className}`}>
      {eyebrow && (
        <div className={`inline-flex items-center gap-2 mb-3.5 ${isCenter ? 'justify-center' : 'justify-start'}`}>
          <span className="w-5 h-px bg-gold" aria-hidden="true"></span>
          <span className={`text-xs md:text-sm font-semibold tracking-wider uppercase ${isDark ? 'text-gold-light' : 'text-teal'}`}>
            {eyebrow}
          </span>
          {isCenter && <span className="w-5 h-px bg-gold" aria-hidden="true"></span>}
        </div>
      )}
      
      <h2 className={`font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-balance leading-tight ${
        isDark ? 'text-white' : 'text-navy'
      }`}>
        {title}
      </h2>

      {description && (
        <p className={`mt-4 text-base sm:text-lg leading-relaxed text-pretty ${
          isCenter ? 'max-w-2xl mx-auto' : 'max-w-2xl'
        } ${isDark ? 'text-steel-subtle' : 'text-charcoal-muted'}`}>
          {description}
        </p>
      )}
    </div>
  );
};

