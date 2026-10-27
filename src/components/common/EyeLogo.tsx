import React from 'react';
import logoImg from '../../assets/anmol-logo.png';

interface EyeLogoProps {
  className?: string;
  variant?: 'light' | 'dark' | 'color';
  withRing?: boolean;
}

export const EyeLogo: React.FC<EyeLogoProps> = ({ 
  className = "w-10 h-10", 
  variant = 'color',
  withRing = false
}) => {
  return (
    <div 
      className={`relative flex items-center justify-center shrink-0 rounded-full transition-transform ${
        variant === 'light' 
          ? 'bg-white p-0.5 shadow-md ring-2 ring-white/20' 
          : withRing 
            ? 'ring-2 ring-teal/30 p-0.5' 
            : ''
      } ${className}`} 
      aria-hidden="true"
    >
      <img
        src={logoImg}
        alt="Anmol Eye Clinic Logo"
        className="w-full h-full object-contain rounded-full drop-shadow-sm select-none"
        loading="eager"
      />
    </div>
  );
};
