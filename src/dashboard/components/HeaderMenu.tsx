import React, { useEffect, useRef, useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import { useRT } from '../i18n';
import { LangSwitch } from './LangSwitch';

export interface HeaderMenuItem {
  label: string;
  icon: React.ElementType;
  onSelect: () => void;
}

/**
 * Phones and tablets (below 1024px): the header's secondary actions (block, print, log out) and the
 * language switch in one "⋯" menu, so the header stays a single row with "Add booking" always visible.
 */
export const HeaderMenu: React.FC<{ items: HeaderMenuItem[]; className?: string }> = ({ items, className = '' }) => {
  const { t } = useRT();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={open ? t('header.closeMenu') : t('header.menu')}
        title={t('header.menu')}
        onClick={() => setOpen(o => !o)}
        className="btn-secondary !px-2.5"
      >
        <MoreHorizontal className="w-5 h-5" aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 w-[min(17rem,calc(100vw-2rem))] rounded-xl border border-line bg-white shadow-lg p-2 z-40">
          <div className="px-1 pb-2 mb-1 border-b border-line">
            <p className="px-1 mb-1.5 text-xs font-semibold text-muted">{t('lang.label')}</p>
            <LangSwitch fullWidth />
          </div>
          <ul>
            {items.map(item => {
              const Icon = item.icon;
              return (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      item.onSelect();
                    }}
                    className="w-full min-h-[44px] flex items-center gap-2.5 px-2.5 rounded-lg text-sm font-medium text-ink hover:bg-page focus:outline-none focus-visible:ring-2 focus-visible:ring-blue/40"
                  >
                    <Icon className="w-4 h-4 text-blue" aria-hidden="true" />
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};
