import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { useRT } from '../i18n';
import { TEMPLATE_ORDER, useMessages, type MessageBooking, type TemplateId } from '../messages';

interface WhatsAppMenuProps {
  booking: MessageBooking;
  /** Templates to offer (default: all) */
  templates?: TemplateId[];
  /** Trigger button style (default: the small table chip) */
  buttonClassName?: string;
}

/**
 * WhatsApp button with a small menu of message templates. The menu is positioned "fixed" so a
 * scrolling table never clips it.
 */
export const WhatsAppMenu: React.FC<WhatsAppMenuProps> = ({ booking, templates = TEMPLATE_ORDER, buttonClassName = 'btn-chip' }) => {
  const { t } = useRT();
  const messages = useMessages();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const toggle = () => {
    if (!open && buttonRef.current) {
      const r = buttonRef.current.getBoundingClientRect();
      const width = 240;
      const height = templates.length * 40 + 12;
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
    menuRef.current?.querySelector<HTMLElement>('a')?.focus();
    const close = () => setOpen(false);
    const onDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node) && !buttonRef.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close();
        buttonRef.current?.focus();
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

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={t('actions.whatsapp', { name: booking.name })}
        title={t('actions.whatsapp', { name: booking.name })}
        className={buttonClassName}
      >
        <WhatsAppIcon variant="brand" className="w-4 h-4" />
        <ChevronDown className="w-3 h-3" aria-hidden="true" />
      </button>
      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={t('actions.whatsappMenu', { name: booking.name })}
          style={{ position: 'fixed', top: pos.top, left: pos.left, width: 240 }}
          className="z-50 py-1.5 rounded-xl bg-white border border-line shadow-elevated"
        >
          {templates.map(id => (
            <a
              key={id}
              role="menuitem"
              href={messages.link(id, booking)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-3 py-2 text-sm text-ink hover:bg-page focus:bg-page focus:outline-none"
            >
              <WhatsAppIcon variant="brand" className="w-3.5 h-3.5" />
              {messages.label(id)}
            </a>
          ))}
        </div>
      )}
    </>
  );
};
