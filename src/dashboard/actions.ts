import { createContext, useContext } from 'react';
import type { AdminBooking, SettableStatus } from '../types';

export interface WalkInPreset {
  locationId?: string;
  date?: string;
  slotTime?: string;
}

/** Booking and slot actions, provided by DashboardPage to every row and card */
export interface ActionsContextValue {
  changeStatus: (b: AdminBooking, status: SettableStatus) => void;
  confirmWaitlisted: (b: AdminBooking) => void;
  askCancel: (b: AdminBooking) => void;
  openEdit: (b: AdminBooking) => void;
  openReschedule: (b: AdminBooking) => void;
  openWalkIn: (preset?: WalkInPreset) => void;
  unblock: (locationId: string, date: string, slotTime: string | null) => void;
  /** Keys of rows with a request in flight (booking IDs, or "block:<loc>|<slot>") */
  busy: Record<string, boolean>;
  /** Viewing a past date: no status changes, moves, cancels, unblocks or new bookings */
  readOnly: boolean;
}

export const ActionsContext = createContext<ActionsContextValue | null>(null);

export const useActions = () => {
  const ctx = useContext(ActionsContext);
  if (!ctx) throw new Error('useActions must be used inside DashboardPage');
  return ctx;
};
