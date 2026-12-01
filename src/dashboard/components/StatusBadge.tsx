import React from 'react';
import type { BookingFullStatus } from '../../types';

export const STATUS_LABEL: Record<BookingFullStatus, string> = {
  Confirmed: 'Confirmed',
  Waitlisted: 'Waitlisted',
  Cancelled: 'Cancelled',
  Arrived: 'Arrived',
  Completed: 'Completed',
  NoShow: 'No-show',
};

const TONE: Record<BookingFullStatus, string> = {
  Confirmed: 'bg-teal-subtle text-teal-dark border-teal/30',
  Waitlisted: 'bg-amber-50 text-amber-800 border-amber-300',
  Cancelled: 'bg-steel-subtle text-steel border-steel-border line-through',
  Arrived: 'bg-violet-50 text-violet-800 border-violet-200',
  Completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  NoShow: 'bg-red-50 text-red-700 border-red-200',
};

export const StatusBadge: React.FC<{ status: BookingFullStatus; waitlistPos?: number | null }> = ({ status, waitlistPos }) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[11px] font-semibold whitespace-nowrap ${TONE[status]}`}>
    {STATUS_LABEL[status]}
    {status === 'Waitlisted' && waitlistPos ? ` #${waitlistPos}` : ''}
  </span>
);
