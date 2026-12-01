import React, { useEffect, useId, useRef, useState } from 'react';
import { CalendarClock, Loader2, MoreHorizontal, Pencil, Undo2, UserX, XCircle } from 'lucide-react';
import { useActions } from '../actions';
import type { AdminBooking, SettableStatus } from '../../types';
import { STATUS_LABEL } from './StatusBadge';
import { WhatsAppMenu } from './WhatsAppMenu';

interface PrimaryAction {
  label: string;
  ariaLabel: string;
  icon?: 'undo';
  onClick: () => void;
}

interface MenuItem {
  id: string;
  label: string;
  icon: typeof Pencil;
  danger?: boolean;
  onClick: () => void;
}

function getPrimaryAction(
  b: AdminBooking,
  slotFree: boolean,
  readOnly: boolean,
  changeStatus: (b: AdminBooking, s: SettableStatus) => void,
  confirmWaitlisted: (b: AdminBooking) => void
): PrimaryAction | null {
  if (readOnly) return null;
  switch (b.status) {
    case 'Confirmed':
      return {
        label: 'Mark arrived',
        ariaLabel: `Mark ${b.name} as Arrived`,
        onClick: () => changeStatus(b, 'Arrived'),
      };
    case 'Arrived':
      return {
        label: 'Complete',
        ariaLabel: `Mark ${b.name} as Completed`,
        onClick: () => changeStatus(b, 'Completed'),
      };
    case 'Completed':
    case 'NoShow':
      return {
        label: 'Undo',
        ariaLabel: `Undo ${STATUS_LABEL[b.status]} for ${b.name}: set back to Confirmed`,
        icon: 'undo',
        onClick: () => changeStatus(b, 'Confirmed'),
      };
    case 'Waitlisted':
      return slotFree
        ? {
            label: 'Confirm',
            ariaLabel: `Confirm waitlisted booking for ${b.name}`,
            onClick: () => confirmWaitlisted(b),
          }
        : null;
    case 'Cancelled':
      return null;
  }
}

/** Overflow "⋯" menu positioned fixed so a scrolling table never clips it. */
const MoreActionsMenu: React.FC<{ bookingName: string; items: MenuItem[]; disabled: boolean }> = ({ bookingName, items, disabled }) => {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const toggle = () => {
    if (!open && buttonRef.current) {
      const r = buttonRef.current.getBoundingClientRect();
      const width = 176;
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
        aria-label={`More actions for ${bookingName}`}
        className="btn-chip px-2"
      >
        <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
      </button>
      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={`More actions for ${bookingName}`}
          style={{ position: 'fixed', top: pos.top, left: pos.left, width: 176 }}
          className="z-50 py-1.5 rounded-xl bg-white border border-warm-border shadow-elevated"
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
                className="w-full flex items-center gap-2 px-3 py-2 text-left text-sm text-navy hover:bg-warm-card focus:bg-warm-card focus:outline-none"
              >
                <Icon className="w-3.5 h-3.5 text-steel shrink-0" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
          {normalItems.length > 0 && dangerItems.length > 0 && <div role="separator" className="my-1 border-t border-warm-border" />}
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

/** Primary next-step button + WhatsApp menu + "⋯" overflow menu. */
export const BookingActions: React.FC<BookingActionsProps> = ({ booking: b, slotFree = false, align = 'start' }) => {
  const { changeStatus, confirmWaitlisted, askCancel, openEdit, openReschedule, busy, readOnly } = useActions();
  const isBusy = !!busy[b.bookingId];

  const primary = getPrimaryAction(b, slotFree, readOnly, changeStatus, confirmWaitlisted);

  const menuItems: MenuItem[] = [];
  if (!readOnly && (b.status === 'Confirmed' || b.status === 'Arrived')) {
    menuItems.push({ id: 'noshow', label: 'No-show', icon: UserX, onClick: () => changeStatus(b, 'NoShow') });
  }
  if (b.status !== 'Cancelled') {
    menuItems.push({ id: 'edit', label: 'Edit', icon: Pencil, onClick: () => openEdit(b) });
  }
  if (!readOnly && (b.status === 'Confirmed' || b.status === 'Waitlisted')) {
    menuItems.push({ id: 'move', label: 'Move', icon: CalendarClock, onClick: () => openReschedule(b) });
  }
  if (!readOnly && b.status === 'Arrived') {
    menuItems.push({ id: 'undo', label: 'Undo', icon: Undo2, onClick: () => changeStatus(b, 'Confirmed') });
  }
  if (!readOnly && (b.status === 'Confirmed' || b.status === 'Waitlisted' || b.status === 'Arrived')) {
    menuItems.push({ id: 'cancel', label: 'Cancel', icon: XCircle, danger: true, onClick: () => askCancel(b) });
  }

  return (
    <div
      className={`flex items-center gap-1.5 ${align === 'end' ? 'justify-end flex-nowrap [&>*]:shrink-0' : 'flex-wrap'}`}
      aria-busy={isBusy}
    >
      {isBusy && <Loader2 className="w-4 h-4 animate-spin text-teal shrink-0" aria-label="Saving" />}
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
  const [open, setOpen] = useState(false);
  if (!text) return <span className="text-steel-light">—</span>;
  if (text.length <= limit) return <span className="break-words">{text}</span>;
  return (
    <span className="break-words">
      {open ? text : `${text.slice(0, limit).trimEnd()}…`}{' '}
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="text-teal font-semibold text-xs underline underline-offset-2 print:hidden"
      >
        {open ? 'Less' : 'More'}
      </button>
    </span>
  );
};

export const SOURCE_LABEL: Record<string, string> = { Online: 'Online', WalkIn: 'Walk-in', Reception: 'Phone' };
