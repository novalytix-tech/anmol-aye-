import React, { useEffect, useState } from 'react';
import { Ban, CalendarDays, LayoutDashboard, LogOut, MoreHorizontal, Printer, UserCheck, X } from 'lucide-react';
import { useRT } from '../i18n';
import { LangSwitch } from './LangSwitch';

export type ReceptionTab = 'dashboard' | 'appointments' | 'arrivals';

interface ReceptionTabBarProps {
  active: ReceptionTab;
  /** Patients marked Arrived at the selected clinic and date (badge) */
  arrivedCount: number;
  onDashboard: () => void;
  onAppointments: () => void;
  onArrivals: () => void;
  onBlock: () => void;
  onPrint: () => void;
  onLogout: () => void;
}

/**
 * Phones only (under 768px): fixed bar at the bottom of the reception dashboard.
 * Dashboard = back to the top (summary), Appointments = the schedule, Arrivals = the schedule filtered
 * to patients marked Arrived, More = block, print, language and log out in a bottom sheet.
 */
export const ReceptionTabBar: React.FC<ReceptionTabBarProps> = props => {
  const { t } = useRT();
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMoreOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [moreOpen]);

  const tab = (id: ReceptionTab | 'more', label: string, Icon: React.ElementType, onClick: () => void, badge?: number) => {
    const current = id === 'more' ? moreOpen : !moreOpen && props.active === id;
    return (
      <button
        type="button"
        onClick={onClick}
        aria-current={id !== 'more' && current ? 'page' : undefined}
        aria-expanded={id === 'more' ? moreOpen : undefined}
        className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[56px] px-1 text-[11px] font-semibold leading-tight transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue/40 ${
          current ? 'text-blue' : 'text-body hover:text-ink'
        }`}
      >
        <span className={`absolute top-0 inset-x-4 h-0.5 rounded-b-full ${current ? 'bg-blue' : 'bg-transparent'}`} aria-hidden="true" />
        <span className="relative">
          <Icon className="w-5 h-5" aria-hidden="true" />
          {badge ? (
            <span
              aria-hidden="true"
              className="absolute -top-1.5 -right-2.5 min-w-[1.1rem] px-1 rounded-full bg-yellow text-navy text-[10px] leading-4 font-bold text-center"
            >
              {badge}
            </span>
          ) : null}
        </span>
        <span className="max-w-full truncate">{label}</span>
        {badge ? <span className="sr-only">, {t('tabs.arrivedCount', { count: badge })}</span> : null}
      </button>
    );
  };

  const sheetItem = (label: string, Icon: React.ElementType, onClick: () => void) => (
    <li>
      <button
        type="button"
        onClick={() => {
          setMoreOpen(false);
          onClick();
        }}
        className="w-full min-h-[48px] flex items-center gap-3 px-3 rounded-lg text-[15px] font-medium text-ink hover:bg-page focus:outline-none focus-visible:ring-2 focus-visible:ring-blue/40"
      >
        <Icon className="w-5 h-5 text-blue" aria-hidden="true" />
        {label}
      </button>
    </li>
  );

  return (
    <div className="md:hidden print:hidden">
      {moreOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-ink/30" onClick={() => setMoreOpen(false)} aria-hidden="true" />
          <div
            role="dialog"
            aria-label={t('tabs.more')}
            className="fixed inset-x-0 bottom-0 z-40 rounded-t-2xl bg-white border-t border-line shadow-elevated px-3 pt-3 pb-[calc(4.5rem+env(safe-area-inset-bottom))]"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="px-1 text-sm font-bold text-navy">{t('tabs.more')}</p>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label={t('header.closeMenu')}
                className="p-2 rounded-lg text-muted hover:text-ink hover:bg-page"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="px-1 pb-3 mb-1 border-b border-line">
              <p className="mb-1.5 text-xs font-semibold text-muted">{t('lang.label')}</p>
              <LangSwitch fullWidth />
            </div>
            <ul>
              {sheetItem(t('header.block'), Ban, props.onBlock)}
              {sheetItem(t('header.printAria'), Printer, props.onPrint)}
              {sheetItem(t('header.logout'), LogOut, props.onLogout)}
            </ul>
          </div>
        </>
      )}
      <nav
        aria-label={t('tabs.label')}
        className="fixed inset-x-0 bottom-0 z-[45] bg-white/95 backdrop-blur border-t border-line shadow-[0_-2px_10px_rgba(16,43,96,0.06)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4">
          {tab('dashboard', t('tabs.dashboard'), LayoutDashboard, () => {
            setMoreOpen(false);
            props.onDashboard();
          })}
          {tab('appointments', t('tabs.appointments'), CalendarDays, () => {
            setMoreOpen(false);
            props.onAppointments();
          })}
          {tab(
            'arrivals',
            t('tabs.arrivals'),
            UserCheck,
            () => {
              setMoreOpen(false);
              props.onArrivals();
            },
            props.arrivedCount
          )}
          {tab('more', t('tabs.more'), MoreHorizontal, () => setMoreOpen(o => !o))}
        </div>
      </nav>
    </div>
  );
};
