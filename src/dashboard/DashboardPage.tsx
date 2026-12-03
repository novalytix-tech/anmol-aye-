import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Ban, LogOut, Plus, Printer, RefreshCw, Search, Sparkles, X } from 'lucide-react';
import { getLocations } from '../lib/api';
import type { AdminBooking, BookingListData, ClinicLocation, SettableStatus } from '../types';
import { BRANCHES, type BranchId } from '../data/clinicData';
import { WhatsAppIcon } from '../components/common/WhatsAppIcon';
import { BranchToggle, readBranchChoice, storeBranchChoice } from './components/BranchToggle';
import { DashboardContext, type Admin, type DashboardContextValue, type ToastInput } from './admin';
import { ActionsContext, type ActionsContextValue, type WalkInPreset } from './actions';
import { closedWeekdays, istNowMinutes, istToday, openWindow } from './dates';
import { messageLink } from './messages';
import { buildSchedule, matchesFilters, type StatusFilter } from './schedule';
import { AffectedBookingsDialog } from './components/AffectedBookingsDialog';
import { BlockSlotModal } from './components/BlockSlotModal';
import { EditBookingModal } from './components/EditBookingModal';
import { Filters } from './components/Filters';
import { ConfirmDialog } from './components/Modal';
import { RescheduleModal } from './components/RescheduleModal';
import { PrintDayList, ScheduleView } from './components/ScheduleView';
import { STATUS_LABEL } from './components/StatusBadge';
import { SummaryBar } from './components/SummaryBar';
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
/** Full width with 16 / 24 / 32px side padding; capped at 1920px only on very wide screens.
    Shared by the header and the content so the logo lines up with the cards and tables. */
const PAGE = 'w-full max-w-[1920px] mx-auto px-4 md:px-6 xl:px-8';
const ACTIVE_STATUSES = ['Confirmed', 'Waitlisted'];

interface DashboardPageProps {
  admin: Admin;
  onLogout: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ admin, onLogout }) => {
  const [today, setToday] = useState(istToday);
  const [nowMin, setNowMin] = useState(istNowMinutes);
  const [date, setDate] = useState(today);
  // The branch on screen, remembered for this tab (Refresh and auto-refresh keep it).
  // First load: Yashoda Nagar before 4 PM India time, Kidwai Nagar after.
  const [branch, setBranchState] = useState<BranchId>(readBranchChoice);
  const setBranch = (v: BranchId) => {
    setBranchState(v);
    storeBranchChoice(v);
  };
  const [status, setStatus] = useState<StatusFilter>('active');
  const [query, setQuery] = useState('');

  const [data, setData] = useState<BookingListData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [locationsData, setLocationsData] = useState<{ locations: ClinicLocation[]; waitlistCap: number; daysAhead: number } | null>(null);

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
      const res = await admin.listBookings({ date }); // both branches: badges and search need them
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
    [admin, date]
  );

  useEffect(() => {
    setData(null);
    load('initial');
  }, [load]);

  useEffect(() => {
    getLocations().then(res => {
      if (res.ok) setLocationsData({ locations: res.locations, waitlistCap: res.waitlistCap, daysAhead: res.daysAhead });
    });
  }, []);

  // Auto-refresh every 60 s, paused while a modal is open or the tab is hidden.
  useEffect(() => {
    const tick = () => {
      setToday(istToday());
      setNowMin(istNowMinutes());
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

  // Recompute slot states every minute (aligned to minute boundary) even when modals are open or no refresh fires.
  useEffect(() => {
    let timer = 0;
    const syncClock = () => {
      setToday(istToday());
      setNowMin(istNowMinutes());
    };
    const scheduleNext = () => {
      const msUntilNextMinute = (60 - new Date().getSeconds()) * 1000 + 50;
      timer = window.setTimeout(() => {
        syncClock();
        scheduleNext();
      }, msUntilNextMinute);
    };
    scheduleNext();
    const onVisible = () => {
      if (document.visibilityState === 'visible') syncClock();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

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
    () => ({ admin, locations, waitlistCap: locationsData?.waitlistCap ?? 3, daysAhead: locationsData?.daysAhead ?? 3, today, nowMin, toast, locationName }),
    [admin, locations, locationsData, today, nowMin, toast, locationName]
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

  const confirmWaitlisted = async (b: AdminBooking) => {
    setBusyKey(b.bookingId, true);
    const res = await admin.reschedule({
      bookingId: b.bookingId,
      date: b.date,
      slotTime: b.slotTime,
      locationId: b.locationId,
    });
    setBusyKey(b.bookingId, false);
    if (!res.ok) {
      if (res.code !== 'AUTH') {
        toast({ kind: 'error', message: res.error });
        load('silent');
      }
      return false;
    }
    toast({
      kind: 'success',
      message: `${res.booking.name} confirmed for ${res.booking.slotLabel}.`,
      action: { label: 'Send confirmation on WhatsApp', href: messageLink('confirmation', res.booking) },
    });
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

  // Main date selector: today plus the selected branch's next open days; nothing after that window.
  const daysAhead = locationsData?.daysAhead ?? 3;
  const bookingWindow = openWindow(today, closedWeekdays(locations.find(l => l.id === branch)?.closedDays), daysAhead);
  const quickDates = [today, ...bookingWindow.filter(d => d !== today)];
  const maxDate = bookingWindow[bookingWindow.length - 1] ?? today;
  const isPast = date < today;

  useEffect(() => {
    if (date > maxDate) setDate(today); // e.g. after the branch filter changes
  }, [date, maxDate, today]);

  const actions: ActionsContextValue = {
    changeStatus: (b, s) => void changeStatus(b, s),
    confirmWaitlisted: b => void confirmWaitlisted(b),
    askCancel: b => push({ kind: 'cancel', booking: b }),
    openEdit: b => push({ kind: 'edit', booking: b }),
    openReschedule: b => push({ kind: 'reschedule', booking: b }),
    openWalkIn: preset => push({ kind: 'walkin', preset }),
    unblock: (loc, day, slot) => void unblock(loc, day, slot),
    busy,
    readOnly: isPast,
  };

  // ---- View: only the selected branch is shown -----------------------------------------------
  const slotMinutesByLoc = useMemo(() => {
    const map: Record<string, number> = {};
    locations.forEach(l => {
      if (l.slotMinutes > 0) map[l.id] = l.slotMinutes;
    });
    return map;
  }, [locations]);
  const schedules = useMemo(
    () => (data ? buildSchedule(data, { today, nowMin, slotMinutesByLoc }).filter(s => s.summary.locationId === branch) : []),
    [data, today, nowMin, slotMinutesByLoc, branch]
  );
  const summary = data?.summary.find(s => s.locationId === branch) ?? null;
  const filters = { status, query };
  // Active bookings (Confirmed + Waitlisted) per branch for the toggle's badges
  const counts = useMemo(() => {
    const c: Partial<Record<BranchId, number>> = {};
    (data?.bookings ?? []).forEach(b => {
      if (ACTIVE_STATUSES.includes(b.status)) c[b.locationId as BranchId] = (c[b.locationId as BranchId] ?? 0) + 1;
    });
    return c;
  }, [data]);
  // Search looks across both branches; matches at the other one are announced above the schedule.
  const otherBranch: BranchId = branch === 'yashoda' ? 'kidwai' : 'yashoda';
  const otherMatches = query.trim() && data ? data.bookings.filter(b => b.locationId === otherBranch && matchesFilters(b, filters)).length : 0;
  // Weekly closed day at this branch: no "Add booking" for this date.
  const branchClosed = !!summary?.closed;
  const defaultLocation = branch;
  const top = modals[modals.length - 1];

  return (
    <DashboardContext.Provider value={ctx}>
      <ActionsContext.Provider value={actions}>
        <div className="min-h-screen bg-surface-light/80">
          <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-warm-border print:hidden">
            <div className={`${PAGE} py-2.5 flex flex-wrap md:flex-nowrap items-center gap-1.5 sm:gap-2`}>
              <div className="min-w-0">
                {/* Below 1024px the name sits on its own small line, so the action buttons stay on one row */}
                <h1 className="font-display font-extrabold text-navy text-base sm:text-lg leading-tight whitespace-nowrap">
                  <a href="/" className="block lg:inline text-xs lg:text-lg font-bold lg:font-extrabold text-ink-muted lg:text-navy rounded hover:text-teal focus:outline-none focus-visible:ring-2 focus-visible:ring-teal">
                    Dr. Deepa Tewari
                  </a>
                  <span className="hidden lg:inline text-ink-muted font-bold"> · </span>
                  <span className="lg:text-ink-muted lg:font-bold">Reception</span>
                </h1>
                <p className="text-xs text-steel truncate">{data?.dateLabel ?? '…'}</p>
              </div>
              <BranchToggle value={branch} onChange={setBranch} counts={counts} className="hidden md:block mr-auto ml-1" />
              <button
                type="button"
                onClick={() => push({ kind: 'walkin', preset: { locationId: defaultLocation, date } })}
                disabled={branchClosed || isPast}
                title={isPast ? 'Past date, view only' : branchClosed ? `Closed on ${summary?.closedDay ?? 'this day'}` : undefined}
                className="btn-primary !px-3 sm:!px-3.5 ml-auto md:ml-0"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span className="sm:hidden">Add</span>
                <span className="hidden sm:inline">Add booking</span>
                {(branchClosed || isPast) && <span className="sr-only">{isPast ? ' (past date, view only)' : ' (clinic closed on this day)'}</span>}
              </button>
              <button type="button" onClick={() => push({ kind: 'block' })} className="btn-secondary !px-2.5 sm:!px-3.5" aria-label="Block slot or day">
                <Ban className="w-4 h-4" aria-hidden="true" />
                <span className="hidden xl:inline">Block slot / day</span>
              </button>
              <button type="button" onClick={() => window.print()} className="btn-secondary !px-2.5 sm:!px-3.5" aria-label="Print day list">
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span className="hidden xl:inline">Print</span>
              </button>
              <button type="button" onClick={onLogout} className="btn-secondary !px-2.5 sm:!px-3.5" aria-label="Log out">
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span className="hidden xl:inline">Log out</span>
              </button>
            </div>
          </header>

          <main className={`${PAGE} py-4 space-y-4`}>
            {/* Under 768px the clinic toggle gets its own full-width row */}
            <BranchToggle value={branch} onChange={setBranch} counts={counts} fullWidth className="md:hidden print:hidden" />
            <Filters
              today={today}
              quickDates={quickDates}
              maxDate={maxDate}
              viewOnly={isPast}
              date={date}
              onDate={setDate}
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
                {summary && <SummaryBar summary={summary} />}
                {otherMatches > 0 && (
                  <div role="status" className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-teal-subtle border border-teal/30 text-sm text-navy print:hidden">
                    <Search className="w-4 h-4 text-teal" aria-hidden="true" />
                    <span className="flex-1">
                      {otherMatches} match{otherMatches === 1 ? '' : 'es'} in {BRANCHES[otherBranch].area}
                    </span>
                    <button type="button" onClick={() => setBranch(otherBranch)} className="btn-chip">
                      Show
                    </button>
                  </div>
                )}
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
