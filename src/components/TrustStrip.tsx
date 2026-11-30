import React from 'react';
import { useClinic } from '../context/BranchContext';
import { Eye, Stethoscope, Glasses, MapPin } from 'lucide-react';

export const TrustStrip: React.FC = () => {
  const clinic = useClinic();
  const trustPoints = [
    {
      title: "Ophthalmology Consultation",
      subtitle: "Dr. Deepa Tewari (MBBS, DNB)",
      icon: Stethoscope
    },
    {
      title: "Cataract & Phaco Care",
      subtitle: "Clinical grading & counseling",
      icon: Eye
    },
    {
      title: "Comprehensive Vision Check",
      subtitle: "Refraction & eye pressure check",
      icon: Glasses
    },
    {
      title: `${clinic.area}, Kanpur`,
      subtitle: clinic.landmarkShort,
      icon: MapPin
    }
  ];

  return (
    <section 
      aria-label="Clinic Highlights" 
      className="glass-panel py-6 sm:py-8 relative z-20"
    >
      <div className="site-container">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-4 divide-y md:divide-y-0 md:divide-x divide-steel/15">
          {trustPoints.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <div 
                key={item.title} 
                className={`flex items-center gap-3.5 ${
                  index !== 0 ? 'pt-4 md:pt-0 md:pl-6' : ''
                }`}
              >
                <div className="w-10 h-10 rounded-lg bg-teal-subtle text-teal flex items-center justify-center shrink-0">
                  <IconComponent className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-navy leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-xs text-steel mt-0.5 font-normal">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

