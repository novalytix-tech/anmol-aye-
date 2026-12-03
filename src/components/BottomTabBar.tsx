import React from 'react';
import { useClinic } from '../context/BranchContext';
import { useLang } from '../lib/i18n';
import { BOOKING_HREF, goToBooking, hrefFor, linkTo, type PageId } from '../lib/router';
import { CalendarIcon, TabHomeIcon, TabPinIcon } from './common/WireIcons';
import { WhatsAppIcon } from './common/WhatsAppIcon';
import { Eye } from 'lucide-react';

const TAB =
  'relative flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[48px] px-2.5 py-1 rounded-xl text-white text-[12.5px] sm:text-sm font-semibold transition-colors';
const ON =
  'bg-white/20 after:absolute after:-bottom-[5px] after:left-1/2 after:-translate-x-1/2 after:w-8 after:h-[3px] after:rounded-full after:bg-[#FFD23F]';

/**
 * Sticky bottom navigation bar for phones & tablets (< 1024px):
 * Home, WhatsApp, Book, Location, Services (the menu button is in the header).
 */
export const BottomTabBar: React.FC<{ page: PageId }> = ({ page }) => {
  const { t } = useLang();
  const clinic = useClinic();
  const active = page;

  const whatsappUrl = `https://wa.me/${clinic.whatsappNumber}?text=${encodeURIComponent(
    t('nav.whatsappInquiry', { clinic: clinic.name, doctor: clinic.doctor.name })
  )}`;

  const cls = (id: string) => `${TAB} ${active === id ? ON : 'hover:bg-white/10'}`;

  return (
    <nav
      aria-label={t('tabs.label')}
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-[#0866E9] text-white border-t border-[#0758C7] shadow-[0_-4px_16px_rgba(16,43,96,0.18)] flex justify-around items-center"
      style={{ height: 'var(--tabbar-h)', paddingBottom: 'calc(4px + env(safe-area-inset-bottom, 0px))' }}
    >
      <a href={hrefFor('home')} onClick={linkTo('home')} className={cls('home')} aria-current={active === 'home' ? 'page' : undefined}>
        <TabHomeIcon />
        <span>{t('tabs.home')}</span>
      </a>
      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={cls('whatsapp')}>
        <span className="icon-wa-badge w-6 h-6 border border-white/60">
          <WhatsAppIcon variant="current" className="w-[15px] h-[15px] text-white" />
        </span>
        <span>{t('tabs.whatsapp')}</span>
      </a>
      <a
        href={BOOKING_HREF}
        onClick={goToBooking}
        className={`${cls('appointment')} btn-book-glow bg-[#0758C7] border border-white/55`}
      >
        <CalendarIcon size={24} strokeWidth={1.9} />
        <span>{t('tabs.book')}</span>
      </a>
      <a
        href={hrefFor('locations')}
        onClick={linkTo('locations')}
        className={cls('locations')}
        aria-current={active === 'locations' ? 'page' : undefined}
      >
        <TabPinIcon />
        <span>{t('tabs.location')}</span>
      </a>
      <a
        href={hrefFor('services')}
        onClick={linkTo('services')}
        className={cls('services')}
        aria-current={active === 'services' ? 'page' : undefined}
      >
        <Eye className="w-6 h-6" strokeWidth={1.9} aria-hidden="true" />
        <span>{t('tabs.services')}</span>
      </a>
    </nav>
  );
};
