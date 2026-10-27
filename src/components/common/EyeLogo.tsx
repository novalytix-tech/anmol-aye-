import React from 'react';

interface EyeLogoProps {
  className?: string;
  size?: number;
  variant?: 'light' | 'dark' | 'color';
}

export const EyeLogo: React.FC<EyeLogoProps> = ({ 
  className = "w-9 h-9", 
  variant = 'color' 
}) => {
  return (
    <div className={`relative flex items-center justify-center shrink-0 ${className}`} aria-hidden="true">
      <svg 
        viewBox="0 0 36 36" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-sm"
      >
        {/* Outer protective precision lens shape */}
        <path 
          d="M3 18C7.5 9 13.5 6 18 6C22.5 6 28.5 9 33 18C28.5 27 22.5 30 18 30C13.5 30 7.5 27 3 18Z" 
          stroke={variant === 'light' ? '#FFFFFF' : '#142B46'} 
          strokeWidth="2.2" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
        />
        
        {/* Iris - Deep Teal */}
        <circle 
          cx="18" 
          cy="18" 
          r="6.5" 
          fill={variant === 'light' ? '#126B68' : '#126B68'} 
          stroke={variant === 'light' ? '#FAF8F3' : '#C49A52'} 
          strokeWidth="1.2" 
        />
        
        {/* Pupil - High authority midnight */}
        <circle 
          cx="18" 
          cy="18" 
          r="3.2" 
          fill={variant === 'light' ? '#0D1E31' : '#142B46'} 
        />
        
        {/* Light reflection accent - Precision highlight */}
        <circle 
          cx="20" 
          cy="16" 
          r="1.2" 
          fill="#FFFFFF" 
        />
        
        {/* Subtle optical calibration marks */}
        <line x1="18" y1="2" x2="18" y2="4.5" stroke="#C49A52" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="18" y1="31.5" x2="18" y2="34" stroke="#C49A52" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
};

