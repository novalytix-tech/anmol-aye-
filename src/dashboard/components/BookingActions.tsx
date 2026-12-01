import React, { useState } from 'react';
import { CalendarClock, Loader2, Pencil, Undo2, XCircle } from 'lucide-react';
import { useActions } from '../actions';
import type { AdminBooking, SettableStatus } from '../../types';
import { STATUS_LABEL } from './StatusBadge';
import { WhatsAppMenu } from './WhatsAppMenu';

/** Status moves offered for each current status. "Confirmed" here is the backend's undo. */
const NEXT_STATUS: Record<AdminBooking['status'], SettableStatus[]> = {
  Confirmed: ['Arrived', 'Completed', 'NoShow'],
  Arrived: ['Completed', 'NoShow', 'Confirmed'],
  Completed: ['Confirmed'],
  NoShow: ['Confirmed'],
  Waitlisted: [],
  Cancelled: [],
};

const STATUS_BUTTON: Record<SettableStatus, string> = {
  Arrived: 'Arrived',
  Completed: 'Completed',
  NoShow: 'No-show',
  Confirmed: 'Undo',
  Cancelled: 'Cancel',
};

export const BookingActions: React.FC<{ booking: AdminBooking }> = ({ booking: b }) => {
  const { changeStatus, askCancel, openEdit, openReschedule, busy } = useActions();
  const isBusy = !!busy[b.bookingId];
  const canEdit = b.status !== 'Cancelled';
  const canReschedule = b.status === 'Confirmed' || b.status === 'Waitlisted';
  const canCancel = b.status === 'Confirmed' || b.status === 'Waitlisted' || b.status === 'Arrived';

  return (
    <div className="flex flex-wrap items-center gap-1.5" aria-busy={isBusy}>
      {isBusy && <Loader2 className="w-4 h-4 animate-spin text-teal" aria-label="Saving" />}
      {NEXT_STATUS[b.status].map(s => (
        <button
          key={s}
          type="button"
          disabled={isBusy}
          onClick={() => changeStatus(b, s)}
          aria-label={
            s === 'Confirmed'
              ? `Undo ${STATUS_LABEL[b.status]} for ${b.name}: set back to Confirmed`
              : `Mark ${b.name} as ${STATUS_LABEL[s]}`
          }
          className={s === 'Confirmed' ? 'btn-chip' : 'btn-chip-strong'}
        >
          {s === 'Confirmed' && <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />}
          {STATUS_BUTTON[s]}
        </button>
      ))}
      {canEdit && (
        <button type="button" disabled={isBusy} onClick={() => openEdit(b)} aria-label={`Edit details for ${b.name}`} className="btn-chip">
          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden lg:inline">Edit</span>
        </button>
      )}
      {canReschedule && (
        <button type="button" disabled={isBusy} onClick={() => openReschedule(b)} aria-label={`Reschedule ${b.name}`} className="btn-chip">
          <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden lg:inline">Move</span>
        </button>
      )}
      <WhatsAppMenu booking={b} />
      {canCancel && (
        <button type="button" disabled={isBusy} onClick={() => askCancel(b)} aria-label={`Cancel booking for ${b.name}`} className="btn-chip-danger">
          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden lg:inline">Cancel</span>
        </button>
      )}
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
