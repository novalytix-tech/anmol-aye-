import { createContext, useContext } from 'react';
import * as api from '../lib/api';
import type {
  ApiResult,
  BlockSlotParams,
  BookingEditFields,
  ClinicLocation,
  SettableStatus,
  WalkInPayload,
} from '../types';

/**
 * Admin calls bound to the session token. Any response with code "AUTH" (expired or unknown
 * session) calls onAuthLost, which sends the receptionist back to the login page.
 */
export function createAdmin(token: string, onAuthLost: () => void) {
  const guard = async <T>(request: Promise<ApiResult<T>>): Promise<ApiResult<T>> => {
    const res = await request;
    if (!res.ok && res.code === 'AUTH') onAuthLost();
    return res;
  };
  return {
    listBookings: (params: { date?: string; locationId?: string }) => guard(api.listBookings(token, params)),
    updateBooking: (bookingId: string, fields: BookingEditFields) => guard(api.updateBooking(token, bookingId, fields)),
    setStatus: (bookingId: string, status: SettableStatus) => guard(api.setStatus(token, bookingId, status)),
    reschedule: (params: { bookingId: string; date: string; slotTime: string; locationId?: string }) =>
      guard(api.reschedule(token, params)),
    addWalkIn: (payload: WalkInPayload) => guard(api.addWalkIn(token, payload)),
    blockSlot: (params: BlockSlotParams) => guard(api.blockSlot(token, params)),
    unblockSlot: (params: { locationId: string; date: string; slotTime?: string }) => guard(api.unblockSlot(token, params)),
    logout: () => api.logout(token),
  };
}

export type Admin = ReturnType<typeof createAdmin>;

export type ToastKind = 'success' | 'error' | 'info';
export interface ToastInput {
  kind: ToastKind;
  message: string;
  action?: { label: string; href: string };
}

/** Shared by everything inside the dashboard page */
export interface DashboardContextValue {
  admin: Admin;
  /** Active clinic locations (names from getLocations, falling back to listBookings) */
  locations: ClinicLocation[];
  waitlistCap: number;
  /** Open days reception (and patients) can book: today plus the next open days */
  daysAhead: number;
  today: string;
  /** Current minute of day (0..1439) in India time, updated every minute */
  nowMin: number;
  toast: (t: ToastInput) => void;
  locationName: (id: string) => string;
}

export const DashboardContext = createContext<DashboardContextValue | null>(null);

export const useDashboard = () => {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used inside DashboardPage');
  return ctx;
};
