import { useCallback, useEffect, useRef, useState } from 'react';
import { getAvailability } from '../lib/api';
import { loadLocationsResult } from '../lib/schedule';
import type { ApiError, AvailabilityData, LocationsData } from '../types';

/** Clinic locations and booking rules: the page's one shared getLocations request (see lib/schedule). */
export function useLocations() {
  const [data, setData] = useState<LocationsData | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadLocationsResult().then(res => {
      if (cancelled) return;
      if (res.ok) setData(res);
      else setError(res);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, error };
}

type AvailabilityStatus = 'loading' | 'ready' | 'error';

interface AvailabilityState {
  status: AvailabilityStatus;
  data: AvailabilityData | null;
  error: ApiError | null;
}

/**
 * Live slots for one location. Refetches when the location changes; only the newest request's
 * answer is used. `refresh({ silent: true })` keeps the current slots on screen while loading
 * and keeps them if the refresh fails. Resolves to the fresh data, or null.
 */
export function useAvailability(locationId: string) {
  const [state, setState] = useState<AvailabilityState>({ status: 'loading', data: null, error: null });
  const requestId = useRef(0);
  const lastFetchedAt = useRef(0);

  const refresh = useCallback(
    async (opts: { silent?: boolean } = {}): Promise<AvailabilityData | null> => {
      const id = ++requestId.current;
      lastFetchedAt.current = Date.now();
      // Slots from another branch must never stay on screen.
      const keep = (prev: AvailabilityState) => (prev.data?.locationId === locationId ? prev.data : null);
      if (!opts.silent) setState(prev => ({ status: 'loading', data: keep(prev), error: null }));

      const res = await getAvailability(locationId);
      if (id !== requestId.current) return null; // a newer request has started

      if (res.ok) {
        setState({ status: 'ready', data: res, error: null });
        return res;
      }
      setState(prev => {
        const data = keep(prev);
        return opts.silent && data ? { status: 'ready', data, error: null } : { status: 'error', data, error: res };
      });
      return null;
    },
    [locationId]
  );

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { ...state, refresh, lastFetchedAt };
}
