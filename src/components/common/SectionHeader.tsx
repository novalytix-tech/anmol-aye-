import React from 'react';

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  theme?: 'dark' | 'light';
  className?: string;
  /** 1 when this is the page's main heading (each standalone page has exactly one H1) */
  level?: 1 | 2;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  description,
  align = 'left',
  theme = 'light',
  className = '',
  level = 2,
}) => {
  const Heading = level === 1 ? 'h1' : 'h2';
  const isCenter = align === 'center';
  const isDark = theme === 'dark';

  return (
    <div className={`mb-6 md:mb-8 ${isCenter ? 'text-center mx-auto' : 'text-left'} ${className}`}>
      {eyebrow && (
        <div className={`inline-flex items-center gap-2 mb-3 ${isCenter ? 'justify-center' : 'justify-start'}`}>
          <span className="w-6 h-[2px] rounded-full bg-blue" aria-hidden="true"></span>
          <span className={`text-[13px] sm:text-sm font-bold tracking-wider uppercase ${isDark ? 'text-yellow' : 'text-highlight'}`}>
            {eyebrow}
          </span>
          {isCenter && <span className="w-6 h-[2px] rounded-full bg-blue" aria-hidden="true"></span>}
        </div>
      )}

      <Heading
        className={`font-display text-[25px] sm:text-[30px] lg:text-[36px] font-bold tracking-tight text-balance leading-tight ${
          isDark ? 'text-white' : 'text-heading'
        }`}
      >
        {title}
      </Heading>

      {description && (
        <p
          className={`mt-3 sm:mt-4 text-[15.5px] sm:text-[17px] leading-relaxed text-pretty ${
            isCenter ? 'max-w-2xl mx-auto' : 'max-w-2xl'
          } ${isDark ? 'text-white/90' : 'text-body'}`}
        >
          {description}
        </p>
      )}
    </div>
  );
};
