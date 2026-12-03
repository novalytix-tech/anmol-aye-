import React, { useEffect, useId, useRef, useState } from 'react';
import { CalendarClock, Loader2, MoreHorizontal, Pencil, Undo2, UserX, XCircle } from 'lucide-react';
import { useActions } from '../actions';
import { useRT, type RT } from '../i18n';
import type { AdminBooking, SettableStatus } from '../../types';
import { WhatsAppMenu } from './WhatsAppMenu';

export interface PrimaryAction {
  /** The status step this button takes (styles the phone card's button) */
  kind: 'arrive' | 'complete' | 'undo' | 'confirm';
  label: string;
  ariaLabel: string;
  icon?: 'undo';
  onClick: () => void;
}

export interface MenuItem {
  id: string;
  label: string;
  icon: typeof Pencil;
  danger?: boolean;
  onClick: () => void;
}

function getPrimaryAction(
  rt: RT,
  b: AdminBooking,
  slotFree: boolean,
  readOnly: boolean,
  changeStatus: (b: AdminBooking, s: SettableStatus) => void,
  confirmWaitlisted: (b: AdminBooking) => void
): PrimaryAction | null {
  if (readOnly) return null;
  const { t } = rt;
  switch (b.status) {
    case 'Confirmed':
      return {
        kind: 'arrive',
        label: t('actions.markArrived'),
        ariaLabel: t('actions.markArrivedAria', { name: b.name }),
        onClick: () => changeStatus(b, 'Arrived'),
      };
    case 'Arrived':
      return {
        kind: 'complete',
        label: t('actions.complete'),
        ariaLabel: t('actions.completeAria', { name: b.name }),
        onClick: () => changeStatus(b, 'Completed'),
      };
    case 'Completed':
    case 'NoShow':
      return {
        kind: 'undo',
        label: t('actions.undo'),
        ariaLabel: t('actions.undoAria', { status: rt.status(b.status), name: b.name }),
        icon: 'undo',
        onClick: () => changeStatus(b, 'Confirmed'),
      };
    case 'Waitlisted':
      return slotFree
        ? {
            kind: 'confirm',
            label: t('actions.confirm'),
            ariaLabel: t('actions.confirmAria', { name: b.name }),
            onClick: () => confirmWaitlisted(b),
          }
        : null;
    case 'Cancelled':
      return null;
  }
}

/** Overflow "⋯" menu positioned fixed so a scrolling table never clips it. */
export const MoreActionsMenu: React.FC<{ bookingName: string; items: MenuItem[]; disabled: boolean; className?: string }> = ({
  bookingName,
  items,
  disabled,
  className = 'btn-chip px-2',
}) => {
  const { t } = useRT();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const toggle = () => {
    if (!open && buttonRef.current) {
      const r = buttonRef.current.getBoundingClientRect();
      const width = 200;
      const hasDangerDivider = items.some(i => i.danger) && items.some(i => !i.danger);
      const height = items.length * 36 + 12 + (hasDangerDivider ? 9 : 0);
      const below = r.bottom + 4 + height < window.innerHeight;
      setPos({
        top: below ? r.bottom + 4 : Math.max(8, r.top - height - 4),
        left: Math.min(Math.max(8, r.right - width), window.innerWidth - width - 8),
      });
    }
    setOpen(o => !o);
  };

  useEffect(() => {
    if (!open) return;
    const getButtons = () => Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []);
    getButtons()[0]?.focus();

    const close = () => setOpen(false);
    const onDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node) && !buttonRef.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close();
        buttonRef.current?.focus();
        return;
      }
      if (e.key === 'Tab') {
        close();
        return;
      }
      const btns = getButtons();
      if (!btns.length) return;
      const idx = btns.indexOf(document.activeElement as HTMLButtonElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        btns[(idx + 1) % btns.length]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        btns[(idx - 1 + btns.length) % btns.length]?.focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        btns[0]?.focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        btns[btns.length - 1]?.focus();
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey, true);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  if (items.length === 0) return null;

  const normalItems = items.filter(i => !i.danger);
  const dangerItems = items.filter(i => i.danger);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={t('actions.more', { name: bookingName })}
        title={t('actions.more', { name: bookingName })}
        className={className}
      >
        <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
      </button>
      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={t('actions.more', { name: bookingName })}
          style={{ position: 'fixed', top: pos.top, left: pos.left, width: 200 }}
          className="z-50 py-1.5 rounded-xl bg-white border border-line shadow-elevated"
        >
          {normalItems.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  item.onClick();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-left text-sm text-ink hover:bg-page focus:bg-page focus:outline-none"
              >
                <Icon className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
          {normalItems.length > 0 && dangerItems.length > 0 && <div role="separator" className="my-1 border-t border-line" />}
          {dangerItems.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  item.onClick();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-left text-sm font-medium text-red-700 hover:bg-red-50 focus:bg-red-50 focus:outline-none"
              >
                <Icon className="w-3.5 h-3.5 text-red-600 shrink-0" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
};

interface BookingActionsProps {
  booking: AdminBooking;
  /** True when this booking's slot is unblocked, not ended, and has no occupant */
  slotFree?: boolean;
  /** align="end" right-aligns the buttons (desktop table); cards keep them left-aligned. */
  align?: 'start' | 'end';
}

/**
 * The actions valid for a booking's current status: the next-step button (arrived -> completed, undo,
 * confirm a waitlisted patient) and the "⋯" menu items. Shared by the desktop row and the phone card.
 */
export function useBookingActions(b: AdminBooking, slotFree: boolean) {
  const rt = useRT();
  const { t } = rt;
  const { changeStatus, confirmWaitlisted, askCancel, openEdit, openReschedule, busy, readOnly } = useActions();
  const isBusy = !!busy[b.bookingId];

  const primary = getPrimaryAction(rt, b, slotFree, readOnly, changeStatus, confirmWaitlisted);

  const menuItems: MenuItem[] = [];
  if (!readOnly && (b.status === 'Confirmed' || b.status === 'Arrived')) {
    menuItems.push({ id: 'noshow', label: t('actions.noShow'), icon: UserX, onClick: () => changeStatus(b, 'NoShow') });
  }
  if (b.status !== 'Cancelled') {
    menuItems.push({ id: 'edit', label: t('actions.edit'), icon: Pencil, onClick: () => openEdit(b) });
  }
  if (!readOnly && (b.status === 'Confirmed' || b.status === 'Waitlisted')) {
    menuItems.push({ id: 'move', label: t('actions.move'), icon: CalendarClock, onClick: () => openReschedule(b) });
  }
  if (!readOnly && b.status === 'Arrived') {
    menuItems.push({ id: 'undo', label: t('actions.undo'), icon: Undo2, onClick: () => changeStatus(b, 'Confirmed') });
  }
  if (!readOnly && (b.status === 'Confirmed' || b.status === 'Waitlisted' || b.status === 'Arrived')) {
    menuItems.push({ id: 'cancel', label: t('actions.cancel'), icon: XCircle, danger: true, onClick: () => askCancel(b) });
  }
  return { primary, menuItems, isBusy };
}

/** Primary next-step button + WhatsApp menu + "⋯" overflow menu. */
export const BookingActions: React.FC<BookingActionsProps> = ({ booking: b, slotFree = false, align = 'start' }) => {
  const { t } = useRT();
  const { primary, menuItems, isBusy } = useBookingActions(b, slotFree);

  return (
    <div
      className={`flex items-center gap-1.5 ${align === 'end' ? 'justify-end flex-nowrap [&>*]:shrink-0' : 'flex-wrap'}`}
      aria-busy={isBusy}
    >
      {isBusy && <Loader2 className="w-4 h-4 animate-spin text-blue shrink-0" aria-label={t('actions.saving')} />}
      {primary && (
        <button
          type="button"
          disabled={isBusy}
          onClick={primary.onClick}
          aria-label={primary.ariaLabel}
          className={primary.icon === 'undo' ? 'btn-chip' : 'btn-chip-strong'}
        >
          {primary.icon === 'undo' && <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />}
          {primary.label}
        </button>
      )}
      <WhatsAppMenu booking={b} />
      <MoreActionsMenu bookingName={b.name} items={menuItems} disabled={isBusy} />
    </div>
  );
};

/** Long reasons (up to 500 characters) are cut to one or two lines with a More/Less toggle. */
export const ReasonText: React.FC<{ text: string; limit?: number }> = ({ text, limit = 70 }) => {
  const { t } = useRT();
  const [open, setOpen] = useState(false);
  if (!text) return <span className="text-muted">—</span>;
  if (text.length <= limit) return <span className="break-words">{text}</span>;
  return (
    <span className="break-words">
      {open ? text : `${text.slice(0, limit).trimEnd()}…`}{' '}
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="text-blue font-semibold text-xs underline underline-offset-2 print:hidden"
      >
        {open ? t('schedule.less') : t('schedule.more')}
      </button>
    </span>
  );
};

/** "Online" / "Walk-in" / "Phone" in the chosen language (unknown sources as stored) */
export const useSourceLabel = () => {
  const { t } = useRT();
  return (source: string) => (['Online', 'WalkIn', 'Reception'].includes(source) ? t(`source.${source}`) : source);
};
