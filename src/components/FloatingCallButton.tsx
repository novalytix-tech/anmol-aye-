import React from 'react';
import { Phone } from 'lucide-react';
import { useClinic } from '../context/BranchContext';
import { useLang } from '../lib/i18n';

/**
 * Phones and tablets (< 1024px, where the bottom tab bar is shown): a round brown call button, fixed to the
 * viewport at the bottom right, just above the tab bar (whose height includes the phone's safe area).
 * It stays visible on every section while scrolling and calls the selected clinic's own number.
 * Desktop keeps the floating contact pill (FloatingQuickContact).
 */
export const FloatingCallButton: React.FC = () => {
  const { t } = useLang();
  const clinic = useClinic();
  const phone = clinic.phones[0];

  return (
    <a
      href={`tel:${phone.raw}`}
      aria-label={t('quick.callAria', { number: phone.number })}
      title={t('quick.callClinic')}
      className="lg:hidden fixed z-40 grid place-items-center w-14 h-14 rounded-full bg-[#79502F] text-white border-2 border-white shadow-[0_6px_18px_rgba(121,80,47,0.45)] active:scale-95 transition-transform duration-200 print:hidden float-contact"
      style={{ bottom: 'calc(var(--tabbar-h) + 14px)', right: 'max(1rem, env(safe-area-inset-right))' }}
    >
      <Phone className="w-6 h-6 text-white anim-call-ring" strokeWidth={2.2} aria-hidden="true" />
    </a>
  );
};
