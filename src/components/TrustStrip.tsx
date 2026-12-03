import React from 'react';
import { useClinic, useDoctor } from '../context/BranchContext';
import { useLang } from '../lib/i18n';
import { Eye, Stethoscope, Glasses, MapPin } from 'lucide-react';

export const TrustStrip: React.FC = () => {
  const { t } = useLang();
  const clinic = useClinic();
  const doctor = useDoctor();
  const trustPoints = [
    {
      title: t('trust.consult.title'),
      subtitle: t('trust.consult.subtitle', { doctor: doctor.name, credentials: doctor.credentials }),
      icon: Stethoscope
    },
    {
      title: t('trust.cataract.title'),
      subtitle: t('trust.cataract.subtitle'),
      icon: Eye
    },
    {
      title: t('trust.vision.title'),
      subtitle: t('trust.vision.subtitle'),
      icon: Glasses
    },
    {
      title: `${clinic.area}, ${t('common.kanpur')}`,
      subtitle: clinic.landmarkShort,
      icon: MapPin
    }
  ];

  return (
    <section 
      aria-label={t('trust.label')} 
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

