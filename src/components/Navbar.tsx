import React, { useEffect, useSyncExternalStore } from 'react';
import { WhatsAppIcon } from './common/WhatsAppIcon';
import { DoctorBrand } from './common/DoctorBrand';
import { BranchSelector } from './common/BranchSelector';
import { BranchChangeNotice } from './common/BranchChangeNotice';
import { StaffLoginLink } from './common/StaffLoginLink';
import { LanguageSwitcher } from './common/LanguageSwitcher';
import { HEADER_PILL_BASE } from './common/pill';
import { CalendarIcon } from './common/WireIcons';
import { useLang } from '../lib/i18n';
import { useClinic } from '../context/BranchContext';
import { useBranchSchedule } from '../lib/schedule';
import { BOOKING_HREF, hrefFor, linkTo, navigate, type PageId } from '../lib/router';
import { Phone, Calendar, X, ChevronRight, Menu } from 'lucide-react';

export const MENU_ID = 'site-menu';

/** True at desktop width (>= 1024px, Tailwind's lg), kept in sync as the window is resized */
const DESKTOP_QUERY = '(min-width: 1024px)';
const useIsDesktop = () =>
  useSyncExternalStore(
    onChange => {
      const mq = window.matchMedia(DESKTOP_QUERY);
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    },
    () => window.matchMedia(DESKTOP_QUERY).matches,
    // Build-time render (prerender): no window; the phone layout is the safe default
    () => false
  );

/** Header links (desktop): one per page; the brand links home (addresses are in the hero) */
const HEADER_LINKS: { page: PageId; key: string }[] = [
  { page: 'home', key: 'home' },
  { page: 'about', key: 'aboutShort' },
  { page: 'services', key: 'servicesShort' },
  { page: 'locations', key: 'locationShort' },
  { page: 'faq', key: 'faqShort' },
  { page: 'contact', key: 'contact' },
];

interface NavbarProps {
  menuOpen: boolean;
  onMenuChange: (open: boolean) => void;
  /** Current page, for the active link */
  page: PageId;
}

/**
 * Responsive sticky header:
 * - Mobile / Tablet (< 1024px): compact brand + Login + Language + Hamburger menu button.
 * - Desktop (>= 1024px): brand + section links + Login + Language + Book CTA + WhatsApp.
 */
export const Navbar: React.FC<NavbarProps> = ({ menuOpen, onMenuChange, page }) => {
  const clinic = useClinic();
  const schedule = useBranchSchedule(clinic.id);
  const { t, lang } = useLang();
  const setMobileMenuOpen = onMenuChange;

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onMenuChange(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen, onMenuChange]);

  useEffect(() => {
    document.body.classList.toggle('overflow-hidden', menuOpen);
    return () => {
      document.body.classList.remove('overflow-hidden');
    };
  }, [menuOpen]);

  const navLinks: { label: string; page: PageId; section?: string }[] = [
    { label: t('nav.links.home'), page: 'home' },
    { label: t('nav.links.about'), page: 'about' },
    { label: t('nav.links.services'), page: 'services' },
    { label: t('nav.bookAppointment'), page: 'home', section: 'appointment' },
    { label: t('nav.links.faq'), page: 'faq' },
    { label: t('nav.links.contact'), page: 'contact' },
  ];

  /** Closes the menu, then goes to the page (and section); Ctrl/Cmd clicks keep the browser's behaviour */
  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, to: PageId, section?: string) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setMobileMenuOpen(false);
    document.body.classList.remove('overflow-hidden');
    setTimeout(() => navigate(to, section), 60);
  };

  const isDesktop = useIsDesktop();
  const whatsappInquiryUrl = `https://wa.me/${clinic.whatsappNumber}?text=${encodeURIComponent(
    t('nav.whatsappInquiry', { clinic: clinic.name, doctor: clinic.doctor.name })
  )}`;

  return (
    <>
      <header className="sticky top-0 z-40 glass-nav">
        <div className="w-full mx-auto flex items-center justify-between gap-2 lg:gap-4 xl:gap-6 px-3 sm:px-5 py-2.5 lg:px-5 xl:px-8 2xl:px-10 lg:py-3">
          {/* LEFT ZONE: Brand */}
          <a
            href={hrefFor('home')}
            onClick={(e) => handleNavClick(e, 'home')}
            aria-label={t('brand.homeLink', { doctor: clinic.doctor.name })}
            className="flex items-center min-w-0 shrink-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <DoctorBrand />
          </a>

          {/* CENTER ZONE: Desktop section links evenly distributed */}
          <nav
            className="hidden lg:flex flex-1 items-center justify-evenly gap-3 xl:gap-6 px-4 xl:px-8 border-x border-[#D7E4F5] text-[15px] xl:text-[15.5px] font-semibold text-[#172B4D] whitespace-nowrap min-w-0"
            aria-label={t('nav.mainNav')}
          >
            {HEADER_LINKS.map(link => {
              const on = page === link.page;
              return (
                <a
                  key={link.page}
                  href={hrefFor(link.page)}
                  onClick={linkTo(link.page)}
                  aria-current={on ? 'page' : undefined}
                  className={`relative py-1 transition-colors hover:text-[#0866E9] ${
                    on ? 'text-[#0866E9] font-bold after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-[#0866E9]' : ''
                  }`}
                >
                  {t(`nav.links.${link.key}`)}
                </a>
              );
            })}
          </nav>

          {/* RIGHT ZONE: Login, Language, Hamburger (mobile/tablet) or Book + WhatsApp (desktop) */}
          <div className="flex items-center gap-1.5 sm:gap-2 xl:gap-2.5 shrink-0">
            <StaffLoginLink variant="nav" compact={lang === 'hinglish'} />
            <LanguageSwitcher variant="nav" />

            {/* Mobile/tablet hamburger trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls={MENU_ID}
              aria-label={t('nav.openMenu')}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 min-[390px]:w-10 min-[390px]:h-10 rounded-full border border-[#D7E4F5] bg-white text-[#102B60] hover:border-[#0866E9] hover:text-[#0866E9] transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <a
              href={BOOKING_HREF}
              onClick={(e) => handleNavClick(e, 'home', 'appointment')}
              title={t('nav.book')}
              aria-label={t('nav.book')}
              className={`hidden lg:inline-flex ${HEADER_PILL_BASE} btn-book-glow border-[#0866E9] bg-[#0866E9] text-white hover:bg-[#0758C7] hover:border-[#0758C7]`}
            >
              <CalendarIcon size={18} className="shrink-0 text-white" />
              <span>{t('nav.book')}</span>
            </a>
            {/* Desktop only, and not rendered at all below 1024px. A CSS "hidden" cannot hide it:
                .icon-wa-badge sets display after Tailwind's utilities. Phones reach WhatsApp from the bottom bar and the menu. */}
            {isDesktop && (
              <a
                href={whatsappInquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('nav.chatWhatsApp')}
                title={t('nav.chatWhatsApp')}
                className="icon-wa-badge w-10 h-10 xl:w-11 xl:h-11 border-2 border-[#25D366]"
              >
                <WhatsAppIcon variant="current" className="w-[21px] h-[21px] text-white" />
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Mobile / tablet slide-over menu drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end animate-in fade-in duration-200">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-navy/35 backdrop-blur-sm transition-opacity"
            aria-hidden="true"
          />

          <div
            id={MENU_ID}
            className="relative w-full max-w-sm bg-white border-l border-line h-full shadow-2xl flex flex-col justify-between overflow-y-auto p-5 sm:p-6 z-10 animate-in slide-in-from-right duration-300"
            role="dialog"
            aria-modal="true"
            aria-label={t('nav.menu')}
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-line">
                <DoctorBrand variant="plain" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2.5 rounded-full text-navy hover:text-blue bg-page border border-line hover:border-blue transition-colors"
                  aria-label={t('nav.closeMenu')}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <LanguageSwitcher variant="menu" className="mt-5" />
              <BranchSelector variant="full" className="mt-4" />

              <nav className="mt-5 space-y-1" aria-label={t('nav.mobileNav')}>
                {navLinks.map((link) => (
                  <a
                    key={link.page + (link.section ?? '')}
                    href={hrefFor(link.page, link.section)}
                    onClick={(e) => handleNavClick(e, link.page, link.section)}
                    aria-current={!link.section && page === link.page ? 'page' : undefined}
                    className="flex items-center justify-between px-3.5 py-3 rounded-xl text-[15px] font-semibold text-navy hover:text-blue hover:bg-blue-soft/60 transition-all border border-transparent hover:border-blue-line"
                  >
                    <span>{link.label}</span>
                    <ChevronRight className="w-4 h-4 text-muted" />
                  </a>
                ))}
              </nav>

              <div className="mt-6 pt-5 border-t border-line space-y-2.5">
                <a
                  href={BOOKING_HREF}
                  onClick={(e) => handleNavClick(e, 'home', 'appointment')}
                  className="btn-book-glow w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-full bg-[#0866E9] hover:bg-[#0758C7] text-white text-[15px] font-semibold"
                >
                  <Calendar className="w-4 h-4 text-white" />
                  <span>{t('nav.requestAppointment')}</span>
                </a>

                <a
                  href={whatsappInquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-full bg-white border-2 border-[#25D366] text-[#102B60] hover:bg-[#25D366]/10 text-[15px] font-semibold transition-all"
                >
                  <span className="icon-wa-badge w-7 h-7 shrink-0">
                    <WhatsAppIcon variant="current" className="w-4 h-4 text-white" />
                  </span>
                  <span>{t('nav.chatWhatsApp')}</span>
                </a>

                <a
                  href={`tel:${clinic.phones[0].raw}`}
                  className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-full bg-white border border-line text-[#102B60] text-sm font-semibold hover:border-[#8B5E3C] transition-all"
                >
                  <span className="icon-phone-badge w-7 h-7 shrink-0">
                    <Phone className="w-3.5 h-3.5 text-white" />
                  </span>
                  <span>{t('common.callNumber', { number: clinic.phones[0].number })}</span>
                </a>
              </div>

              <div className="mt-5 pt-5 border-t border-line">
                <StaffLoginLink variant="menu" />
              </div>
            </div>

            <div className="pt-5 mt-6 border-t border-line text-xs text-body leading-relaxed">
              <p className="font-bold text-navy">{clinic.name}, {clinic.area}</p>
              <p className="mt-0.5 text-muted">{clinic.address.street}, {clinic.area}, {clinic.address.city}</p>
              <p className="text-highlight font-semibold mt-1">
                {schedule.summary}
                {schedule.closedText && ` · ${schedule.closedText}`}
              </p>
            </div>
          </div>
        </div>
      )}

      <BranchChangeNotice />
    </>
  );
};

