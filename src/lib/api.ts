import type {
  AdminBooking,
  ApiError,
  ApiResult,
  AvailabilityData,
  BlockResult,
  BlockSlotParams,
  BookingChange,
  BookingEditFields,
  BookingListData,
  BookingPayload,
  BookingResult,
  CampaignsData,
  LocationsData,
  LoginData,
  SettableStatus,
  WalkInPayload,
} from '../types';

/**
 * Small client for the Apps Script booking backend (apps-script/README.md).
 * Every call is a POST with a text/plain JSON body (no CORS preflight). Every function resolves,
 * never rejects: either the backend's success object or { ok: false, error, code }.
 */

const API_URL = (import.meta.env.VITE_APPS_SCRIPT_URL ?? '').trim();
const TIMEOUT_MS = 15_000;

const networkError = (error: string): ApiError => ({ ok: false, code: 'NETWORK', error });

const isApiResponse = (data: unknown): data is { ok: boolean } =>
  typeof data === 'object' && data !== null && typeof (data as { ok?: unknown }).ok === 'boolean';

async function call<T extends object>(action: string, params: object = {}): Promise<ApiResult<T>> {
  if (!API_URL) {
    return {
      ok: false,
      code: 'NOT_CONFIGURED',
      error: 'Online booking is not available right now. Please call the clinic to book.',
    };
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ...params, action }),
      signal: controller.signal,
    });
    if (!res.ok) {
      return networkError('The booking system is not responding right now. Please try again in a moment.');
    }
    const data: unknown = await res.json();
    if (!isApiResponse(data)) {
      return networkError('We received an unexpected reply from the booking system. Please try again.');
    }
    if (!data.ok) {
      const err = data as Partial<ApiError>;
      return {
        ok: false,
        code: err.code ?? 'SERVER',
        error: err.error || 'Something went wrong. Please try again, or call the clinic.',
        ...(err.field ? { field: err.field } : {}),
      };
    }
    return data as ApiResult<T>;
  } catch {
    return controller.signal.aborted
      ? networkError('The booking system took too long to respond. Please check your connection and try again.')
      : networkError("We couldn't reach the booking system. Please check your internet connection and try again.");
  } finally {
    window.clearTimeout(timer);
  }
}

export const getLocations = () => call<LocationsData>('getLocations');

export const getAvailability = (locationId: string) => call<AvailabilityData>('getAvailability', { locationId });

/** Opened from the clinic's QR table tent (?src=qr). Read once on page load, so language switches and in-app navigation keep it. */
export const fromQr = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('src') === 'qr';

export const book = (payload: BookingPayload) => call<BookingResult>('book', fromQr ? { ...payload, src: 'qr' } : payload);

export const getCampaigns = () => call<CampaignsData>('getCampaigns');

// ---------------------------------------------------------------------------
// Reception (admin) actions. Every call needs the session token from login().
// A response with code "AUTH" means the session has expired.
// ---------------------------------------------------------------------------

export const login = (password: string) => call<LoginData>('login', { password });

export const logout = (token: string) => call<Record<string, never>>('logout', { token });

export const listBookings = (token: string, params: { date?: string; locationId?: string; status?: string } = {}) =>
  call<BookingListData>('listBookings', { token, ...params });

export const updateBooking = (token: string, bookingId: string, fields: BookingEditFields) =>
  call<{ booking: AdminBooking }>('updateBooking', { token, bookingId, fields });

export const setStatus = (token: string, bookingId: string, status: SettableStatus) =>
  call<BookingChange>('setStatus', { token, bookingId, status });

export const reschedule = (
  token: string,
  params: { bookingId: string; date: string; slotTime: string; locationId?: string }
) => call<BookingChange>('reschedule', { token, ...params });

export const addWalkIn = (token: string, payload: WalkInPayload) => call<BookingResult>('addWalkIn', { token, ...payload });

export const blockSlot = (token: string, params: BlockSlotParams) => call<BlockResult>('blockSlot', { token, ...params });

export const unblockSlot = (token: string, params: { locationId: string; date: string; slotTime?: string }) =>
  call<{ removed: number; promoted: AdminBooking[] }>('unblockSlot', { token, ...params });
