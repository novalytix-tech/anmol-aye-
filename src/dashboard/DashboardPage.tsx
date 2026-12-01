import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Ban, LogOut, Plus, Printer, RefreshCw, Sparkles, X } from 'lucide-react';
import { getLocations } from '../lib/api';
import type { AdminBooking, BookingListData, ClinicLocation, SettableStatus } from '../types';
import { WhatsAppIcon } from '../components/common/WhatsAppIcon';
import { DashboardContext, type Admin, type DashboardContextValue, type ToastInput } from './admin';
import { ActionsContext, type ActionsContextValue, type WalkInPreset } from './actions';
import { istToday } from './dates';
import { messageLink } from './messages';
import { buildSchedule, type StatusFilter } from './schedule';
import { AffectedBookingsDialog } from './components/AffectedBookingsDialog';
import { BlockSlotModal } from './components/BlockSlotModal';
import { EditBookingModal } from './components/EditBookingModal';
import { Filters } from './components/Filters';
import { ConfirmDialog } from './components/Modal';
import { RescheduleModal } from './components/RescheduleModal';
import { PrintDayList, ScheduleView } from './components/ScheduleView';
import { STATUS_LABEL } from './components/StatusBadge';
import { SummaryCards } from './components/SummaryCards';
import { Toasts, type Toast } from './components/Toasts';
import { WalkInModal } from './components/WalkInModal';

type ModalEntry =
  | { kind: 'edit'; booking: AdminBooking }
  | { kind: 'reschedule'; booking: AdminBooking; fromAffected?: boolean }
  | { kind: 'walkin'; preset?: WalkInPreset }
  | { kind: 'block' }
  | { kind: 'cancel'; booking: AdminBooking; fromAffected?: boolean }
  | { kind: 'affected'; label: string; items: AdminBooking[]; handled: Record<string, string> };

const AUTO_REFRESH_MS = 60_000;

interface DashboardPageProps {
  admin: Admin;
  onLogout: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ admin, onLogout }) => {
  const [today, setToday] = useState(istToday);
  const [date, setDate] = useState(today);
  const [branch, setBranch] = useState('all');
  const [status, setStatus] = useState<StatusFilter>('active');
  const [query, setQuery] = useState('');

  const [data, setData] = useState<BookingListData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [locationsData, setLocationsData] = useState<{ locations: ClinicLocation[]; waitlistCap: number } | null>(null);

  const [modals, setModals] = useState<ModalEntry[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [promoted, setPromoted] = useState<AdminBooking[]>([]);
  const [busy, setBusy] = useState<Record<string, boolean>>({});

  const modalOpenRef = useRef(false);
  modalOpenRef.current = modals.length > 0;
  const lastLoadAt = useRef(0);
  const requestId = useRef(0);
  const toastId = useRef(0);

  // ---- Toasts -----------------------------------------------------------------------------
  const dismissToast = useCallback((id: number) => setToasts(list => list.filter(t => t.id !== id)), []);
  const toast = useCallback(
    (t: ToastInput) => {
      const id = ++toastId.current;
      setToasts(list => [...list.slice(-3), { ...t, id }]);
      window.setTimeout(() => dismissToast(id), t.kind === 'error' ? 10_000 : t.action ? 9_000 : 5_000);
    },
    [dismissToast]
  );

  // ---- Data -------------------------------------------------------------------------------
  const load = useCallback(
    async (mode: 'initial' | 'refresh' | 'silent' = 'refresh') => {
      const id = ++requestId.current;
      lastLoadAt.current = Date.now();
      if (mode !== 'silent') setRefreshing(true);
      const res = await admin.listBookings({ date, locationId: branch === 'all' ? undefined : branch });
      if (id !== requestId.current) return;
      setRefreshing(false);
      if (res.ok) {
        setData(res);
        setLoadError(null);
        setLastUpdated(new Date());
      } else if (res.code !== 'AUTH') {
        setLoadError(res.error);
      }
    },
    [admin, date, branch]
  );

  useEffect(() => {
    setData(null);
    load('initial');
  }, [load]);

  useEffect(() => {
    getLocations().then(res => {
      if (res.ok) setLocationsData({ locations: res.locations, waitlistCap: res.waitlistCap });
    });
  }, []);

  // Auto-refresh every 60 s, paused while a modal is open or the tab is hidden.
  useEffect(() => {
    const tick = () => {
      setToday(istToday());
      if (document.visibilityState === 'visible' && !modalOpenRef.current) load('silent');
    };
    const timer = window.setInterval(tick, AUTO_REFRESH_MS);
    const onVisible = () => {
      if (document.visibilityState === 'visible' && !modalOpenRef.current && Date.now() - lastLoadAt.current > AUTO_REFRESH_MS) tick();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [load]);

  // ---- Locations: getLocations names, falling back to the summary ----------------------------
  const locations: ClinicLocation[] = useMemo(() => {
    if (locationsData) return locationsData.locations;
    return (data?.summary ?? []).map(s => ({
      id: s.locationId,
      name: s.locationName,
      startTime: '',
      endTime: '',
      slotMinutes: 0,
      slotsPerDay: s.totalSlots,
    }));
  }, [locationsData, data]);

  const locationName = useCallback(
    (id: string) => locations.find(l => l.id === id)?.name ?? data?.summary.find(s => s.locationId === id)?.locationName ?? id,
    [locations, data]
  );

  const ctx: DashboardContextValue = useMemo(
    () => ({ admin, locations, waitlistCap: locationsData?.waitlistCap ?? 3, today, toast, locationName }),
    [admin, locations, locationsData, today, toast, locationName]
  );

  // ---- Modal stack --------------------------------------------------------------------------
  const push = (m: ModalEntry) => setModals(list => [...list, m]);
  const pop = () => setModals(list => list.slice(0, -1));
  const markHandled = (bookingId: string, label: string) =>
    setModals(list => list.map(m => (m.kind === 'affected' ? { ...m, handled: { ...m.handled, [bookingId]: label } } : m)));

  const setBusyKey = (key: string, on: boolean) =>
    setBusy(prev => {
      const next = { ...prev };
      if (on) next[key] = true;
      else delete next[key];
      return next;
    });

  const addPromoted = (b: AdminBooking | null) => {
    if (b) setPromoted(list => [b, ...list.filter(p => p.bookingId !== b.bookingId)]);
  };

  // ---- Actions ------------------------------------------------------------------------------
  const changeStatus = async (b: AdminBooking, next: SettableStatus) => {
    setBusyKey(b.bookingId, true);
    const res = await admin.setStatus(b.bookingId, next);
    setBusyKey(b.bookingId, false);
    if (!res.ok) {
      if (res.code !== 'AUTH') {
        toast({ kind: 'error', message: res.error });
        load('silent');
      }
      return false;
    }
    if (next === 'Cancelled') {
      toast({ kind: 'success', message: `Booking for ${b.name} cancelled.`, action: { label: 'Send cancellation on WhatsApp', href: messageLink('cancelled', b) } });
    } else if (next === 'Confirmed') {
      toast({ kind: 'success', message: `${b.name} set back to Confirmed.` });
    } else {
      toast({ kind: 'success', message: `${b.name} marked ${STATUS_LABEL[next]}.` });
    }
    addPromoted(res.promoted);
    load('silent');
    return true;
  };

  const unblock = async (locationId: string, day: string, slotTime: string | null) => {
    const key = `block:${locationId}|${slotTime ?? ''}`;
    setBusyKey(key, true);
    const res = await admin.unblockSlot({ locationId, date: day, slotTime: slotTime ?? undefined });
    setBusyKey(key, false);
    if (res.ok) {
      const promotedNow = res.promoted ?? []; // older backends return no list
      promotedNow.forEach(addPromoted);
      toast({
        kind: 'success',
        message:
          (slotTime ? 'Slot unblocked.' : 'Day unblocked.') +
          (promotedNow.length ? ` ${promotedNow.length} waitlisted patient${promotedNow.length === 1 ? '' : 's'} confirmed.` : ''),
      });
      load('silent');
    } else if (res.code !== 'AUTH') {
      toast({ kind: 'error', message: res.error });
    }
  };

  const actions: ActionsContextValue = {
    changeStatus: (b, s) => void changeStatus(b, s),
    askCancel: b => push({ kind: 'cancel', booking: b }),
    openEdit: b => push({ kind: 'edit', booking: b }),
    openReschedule: b => push({ kind: 'reschedule', booking: b }),
    openWalkIn: preset => push({ kind: 'walkin', preset }),
    unblock: (loc, day, slot) => void unblock(loc, day, slot),
    busy,
  };

  // ---- View ---------------------------------------------------------------------------------
  const schedules = useMemo(() => (data ? buildSchedule(data) : []), [data]);
  const filters = { status, query };
  // Weekly closed day for every branch on screen: no "Add booking" for this date.
  const allClosed = !!data && data.summary.length > 0 && data.summary.every(s => s.closed);
  const openSummary = data?.summary.find(s => !s.closed);
  const defaultLocation = branch !== 'all' ? branch : openSummary?.locationId ?? locations[0]?.id ?? 'yashoda';
  const top = modals[modals.length - 1];

  return (
    <DashboardContext.Provider value={ctx}>
      <ActionsContext.Provider value={actions}>
        <div className="min-h-screen bg-surface-light/80">
          <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-warm-border print:hidden">
            <div className="max-w-7xl mx-auto px-3 sm:px-5 py-2.5 flex flex-wrap items-center gap-2">
              <div className="mr-auto min-w-0">
                <h1 className="font-display font-extrabold text-navy text-base sm:text-lg leading-tight">Reception</h1>
                <p className="text-xs text-steel truncate">Anmol Eye Clinic · {data?.dateLabel ?? '…'}</p>
              </div>
              <button
                type="button"
                onClick={() => push({ kind: 'walkin', preset: { locationId: defaultLocation, date } })}
                disabled={allClosed}
                title={allClosed ? `Closed on ${data?.summary[0]?.closedDay ?? 'this day'}` : undefined}
                className="btn-primary"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add booking</span>
                {allClosed && <span className="sr-only"> (clinic closed on this day)</span>}
              </button>
              <button type="button" onClick={() => push({ kind: 'block' })} className="btn-secondary" aria-label="Block slot or day">
                <Ban className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Block slot / day</span>
              </button>
              <button type="button" onClick={() => window.print()} className="btn-secondary" aria-label="Print day list">
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Print</span>
              </button>
              <button type="button" onClick={onLogout} className="btn-secondary" aria-label="Log out">
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span className="hidden md:inline">Log out</span>
              </button>
            </div>
          </header>

          <main className="max-w-7xl mx-auto px-3 sm:px-5 py-4 space-y-4">
            <Filters
              today={today}
              date={date}
              onDate={setDate}
              locations={locations}
              branch={branch}
              onBranch={setBranch}
              status={status}
              onStatus={setStatus}
              query={query}
              onQuery={setQuery}
              onRefresh={() => load('refresh')}
              refreshing={refreshing}
              lastUpdated={lastUpdated}
            />

            {/* Waitlist promotions: prominent until dismissed */}
            <div aria-live="polite" className="space-y-2 empty:hidden print:hidden">
              {promoted.map(p => (
                <div key={p.bookingId} className="flex flex-wrap items-center gap-2 p-3 rounded-xl border-2 border-emerald-400 bg-emerald-50 text-sm text-emerald-900">
                  <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                  <p className="flex-1 min-w-[12rem]">
                    <strong>{p.name}</strong> moved from waitlist to confirmed for <strong>{p.slotLabel}</strong> ({p.dateLabel},{' '}
                    {locationName(p.locationId)}).
                  </p>
                  <a href={messageLink('promoted', p)} target="_blank" rel="noopener noreferrer" className="btn-primary !bg-[#25D366] hover:!bg-[#20ba5a] !border-[#25D366]">
                    <WhatsAppIcon variant="brand" className="w-4 h-4" /> Notify on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setPromoted(list => list.filter(x => x.bookingId !== p.bookingId))}
                    aria-label={`Dismiss notice about ${p.name}`}
                    className="p-1.5 rounded-lg text-emerald-800 hover:bg-emerald-100"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {loadError && (
              <div role="alert" className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 print:hidden">
                <AlertCircle className="w-4 h-4" aria-hidden="true" />
                <span className="flex-1">{loadError}</span>
                <button type="button" onClick={() => load('refresh')} className="btn-chip">
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" /> Retry
                </button>
              </div>
            )}

            {!data && !loadError && (
              <div className="space-y-3" aria-busy="true" aria-label="Loading bookings">
                <div className="h-28 rounded-xl bg-steel/10 animate-pulse" />
                <div className="h-72 rounded-xl bg-steel/10 animate-pulse" />
              </div>
            )}

            {data && (
              <>
                <SummaryCards summary={data.summary} />
                {schedules.map(s => (
                  <ScheduleView key={s.summary.locationId} schedule={s} date={data.date} filters={filters} isPast={data.date < today} />
                ))}
                <PrintDayList data={data} schedules={schedules} />
              </>
            )}
          </main>
        </div>

        {/* Only the top modal is mounted; closing it returns to the one below. */}
        {top?.kind === 'edit' && (
          <EditBookingModal
            booking={top.booking}
            onClose={pop}
            onSaved={b => {
              pop();
              toast({ kind: 'success', message: `Details updated for ${b.name}.` });
              load('silent');
            }}
          />
        )}
        {top?.kind === 'reschedule' && (
          <RescheduleModal
            booking={top.booking}
            onClose={pop}
            onDone={res => {
              pop();
              if (top.fromAffected) markHandled(top.booking.bookingId, 'Rescheduled');
              toast({
                kind: 'success',
                message: `${res.booking.name} moved to ${res.booking.dateLabel}, ${res.booking.slotLabel}.`,
                action: { label: 'Send new time on WhatsApp', href: messageLink('rescheduled', res.booking) },
              });
              addPromoted(res.promoted);
              load('silent');
            }}
          />
        )}
        {top?.kind === 'walkin' && (
          <WalkInModal
            preset={top.preset}
            defaultLocationId={defaultLocation}
            onClose={pop}
            onDone={(res, payload) => {
              pop();
              const msgBooking = {
                bookingId: res.bookingId,
                name: payload.name.trim().replace(/\s+/g, ' '),
                phone: payload.phone.replace(/\D/g, '').slice(-10),
                locationId: res.locationId,
                dateLabel: res.dateLabel,
                slotLabel: res.slotLabel,
                status: res.status,
                waitlistPos: res.waitlistPos,
              };
              toast({
                kind: 'success',
                message:
                  res.status === 'Waitlisted'
                    ? `${msgBooking.name} added to the waitlist (#${res.waitlistPos}) for ${res.slotLabel}, ${res.dateLabel}.`
                    : `${msgBooking.name} booked for ${res.slotLabel}, ${res.dateLabel}. ID ${res.bookingId}.`,
                action: { label: 'Send confirmation on WhatsApp', href: messageLink('confirmation', msgBooking) },
              });
              load('silent');
            }}
          />
        )}
        {top?.kind === 'block' && (
          <BlockSlotModal
            defaultLocationId={defaultLocation}
            defaultDate={date}
            onClose={pop}
            onDone={res => {
              pop();
              const where = `${locationName(res.blocked.locationId)} · ${res.affectedBookings[0]?.dateLabel ?? res.blocked.date}${
                res.blocked.slotTime ? `, ${res.affectedBookings[0]?.slotLabel ?? res.blocked.slotTime}` : ' (whole day)'
              }`;
              toast({ kind: 'success', message: `Blocked ${where}.` });
              if (res.affectedBookings.length > 0) {
                push({ kind: 'affected', label: where, items: res.affectedBookings, handled: {} });
              }
              load('silent');
            }}
          />
        )}
        {top?.kind === 'affected' && (
          <AffectedBookingsDialog
            blockedLabel={top.label}
            items={top.items}
            handled={top.handled}
            onReschedule={b => push({ kind: 'reschedule', booking: b, fromAffected: true })}
            onCancel={b => push({ kind: 'cancel', booking: b, fromAffected: true })}
            onClose={pop}
          />
        )}
        {top?.kind === 'cancel' && (
          <ConfirmDialog
            title="Cancel this booking?"
            danger
            confirmLabel="Cancel booking"
            busy={!!busy[top.booking.bookingId]}
            message={
              <>
                <p>
                  Cancel <strong>{top.booking.name}</strong>'s appointment on {top.booking.dateLabel} at {top.booking.slotLabel} (
                  <span className="font-mono">{top.booking.bookingId}</span>)?
                </p>
                {top.booking.status !== 'Waitlisted' && (
                  <p className="mt-2 text-steel">If someone is on the waitlist for this slot, the first in line is confirmed automatically.</p>
                )}
              </>
            }
            onClose={pop}
            onConfirm={async () => {
              const entry = top;
              const ok = await changeStatus(entry.booking, 'Cancelled');
              pop();
              if (ok && entry.fromAffected) markHandled(entry.booking.bookingId, 'Cancelled');
            }}
          />
        )}

        <Toasts toasts={toasts} onDismiss={dismissToast} />
      </ActionsContext.Provider>
    </DashboardContext.Provider>
  );
};
