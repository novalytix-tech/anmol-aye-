import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Trans } from 'react-i18next';
import { AlertCircle, Ban, LogOut, Plus, Printer, RefreshCw, Search, Sparkles, X } from 'lucide-react';
import { getLocations } from '../lib/api';
import type { AdminBooking, ApiError, BookingListData, ClinicLocation, SettableStatus } from '../types';
import type { BranchId } from '../data/clinicData';
import { WhatsAppIcon } from '../components/common/WhatsAppIcon';
import { BranchToggle, readBranchChoice, storeBranchChoice } from './components/BranchToggle';
import { DashboardContext, type Admin, type DashboardContextValue, type ToastInput } from './admin';
import { ActionsContext, type ActionsContextValue, type WalkInPreset } from './actions';
import { closedWeekdays, istNowMinutes, istToday, openWindow } from './dates';
import { useRT } from './i18n';
import { useMessages } from './messages';
import { buildSchedule, matchesFilters, type StatusFilter } from './schedule';
import { AffectedBookingsDialog } from './components/AffectedBookingsDialog';
import { BlockSlotModal } from './components/BlockSlotModal';
import { EditBookingModal } from './components/EditBookingModal';
import { Filters } from './components/Filters';
import { ConfirmDialog } from './components/Modal';
import { RescheduleModal } from './components/RescheduleModal';
import { PrintDayList, ScheduleView } from './components/ScheduleView';
import { HeaderMenu } from './components/HeaderMenu';
import { LangSwitch } from './components/LangSwitch';
import { ReceptionTabBar, type ReceptionTab } from './components/ReceptionTabBar';
import { SummaryBar } from './components/SummaryBar';
import { Toasts, type Toast } from './components/Toasts';
import { WalkInModal } from './components/WalkInModal';

type ModalEntry =
  | { kind: 'edit'; booking: AdminBooking }
  | { kind: 'reschedule'; booking: AdminBooking; fromAffected?: boolean }
  | { kind: 'walkin'; preset?: WalkInPreset }
  | { kind: 'block' }
  | { kind: 'cancel'; booking: AdminBooking; fromAffected?: boolean }
  | { kind: 'affected'; blocked: BlockedWhat; items: AdminBooking[]; handled: Record<string, HandledAs> };

/** What was blocked; the dialog's label is built at render so it follows the language */
type BlockedWhat = { locationId: string; date: string; slotLabel: string | null };
type HandledAs = 'rescheduled' | 'cancelled';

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
  const { t, fmtDate, clinicName, clinicArea, weekday, status: statusLabel, errorText } = useRT();
  const messages = useMessages();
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
  // Kept as data and translated at render, so a language switch also changes the message
  const [loadError, setLoadError] = useState<Pick<ApiError, 'code' | 'field' | 'error'> | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [locationsData, setLocationsData] = useState<{ locations: ClinicLocation[]; waitlistCap: number; daysAhead: number } | null>(null);

  const [modals, setModals] = useState<ModalEntry[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [promoted, setPromoted] = useState<AdminBooking[]>([]);
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  // Phones: whether the schedule has reached the top of the screen (highlights "Appointments" in the bottom bar)
  const [onSchedule, setOnSchedule] = useState(false);
  const scheduleRef = useRef<HTMLDivElement>(null);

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
        setLoadError({ code: res.code, field: res.field, error: res.error });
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

  // Phones: track whether the schedule is on screen for the bottom bar's highlight
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const el = scheduleRef.current;
      setOnSchedule(!!el && el.getBoundingClientRect().top < window.innerHeight * 0.45);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [data]);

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
    (id: string) => clinicName(id, locations.find(l => l.id === id)?.name ?? data?.summary.find(s => s.locationId === id)?.locationName ?? id),
    [locations, data, clinicName]
  );

  const ctx: DashboardContextValue = useMemo(
    () => ({ admin, locations, waitlistCap: locationsData?.waitlistCap ?? 3, daysAhead: locationsData?.daysAhead ?? 7, today, nowMin, toast, locationName }),
    [admin, locations, locationsData, today, nowMin, toast, locationName]
  );

  // ---- Modal stack --------------------------------------------------------------------------
  const push = (m: ModalEntry) => setModals(list => [...list, m]);
  const pop = () => setModals(list => list.slice(0, -1));
  const markHandled = (bookingId: string, label: HandledAs) =>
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
        toast({ kind: 'error', message: errorText(res) });
        load('silent');
      }
      return false;
    }
    if (next === 'Cancelled') {
      toast({
        kind: 'success',
        message: t('toast.cancelled', { name: b.name }),
        action: { label: t('toast.sendCancellation'), href: messages.link('cancelled', b) },
      });
    } else if (next === 'Confirmed') {
      toast({ kind: 'success', message: t('toast.backToConfirmed', { name: b.name }) });
    } else {
      toast({ kind: 'success', message: t('toast.marked', { name: b.name, status: statusLabel(next) }) });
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
        toast({ kind: 'error', message: errorText(res) });
        load('silent');
      }
      return false;
    }
    toast({
      kind: 'success',
      message: t('toast.confirmedFor', { name: res.booking.name, time: res.booking.slotLabel }),
      action: { label: t('toast.sendConfirmation'), href: messages.link('confirmation', res.booking) },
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
          t(slotTime ? 'toast.slotUnblocked' : 'toast.dayUnblocked') +
          (promotedNow.length ? ` ${t('toast.promotedCount', { count: promotedNow.length })}` : ''),
      });
      load('silent');
    } else if (res.code !== 'AUTH') {
      toast({ kind: 'error', message: errorText(res) });
    }
  };

  // Main date selector: today plus the selected branch's next open days; nothing after that window.
  const daysAhead = locationsData?.daysAhead ?? 7;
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
  const longDate = (ymd: string) => fmtDate(ymd, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const blockedText = (w: BlockedWhat) =>
    `${locationName(w.locationId)} · ${fmtDate(w.date)}${w.slotLabel ? `, ${w.slotLabel}` : ` (${t('toast.wholeDay')})`}`;
  const addDisabledNote = isPast ? t('header.pastViewOnly') : branchClosed ? t('header.closedOn', { day: weekday(date) }) : undefined;
  const openBlock = () => push({ kind: 'block' });
  const printDay = () => window.print();

  // ---- Phone bottom bar ---------------------------------------------------------------------
  const smooth = (): ScrollBehavior => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  const scrollToSchedule = () =>
    window.requestAnimationFrame(() => scheduleRef.current?.scrollIntoView({ behavior: smooth(), block: 'start' }));
  const activeTab: ReceptionTab = status === 'Arrived' ? 'arrivals' : onSchedule ? 'appointments' : 'dashboard';

  return (
    <DashboardContext.Provider value={ctx}>
      <ActionsContext.Provider value={actions}>
        <div className="min-h-screen bg-page/80">
          <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-line print:hidden">
            {/* Phones: brand, Add, "⋯" (block, print, language, log out); the clinic toggle sits full width below.
                Tablets add the clinic toggle. From 1024px every action and the language switch are inline. */}
            <div className={`${PAGE} py-2.5 flex items-center gap-2`}>
              <div className="min-w-0 flex-1 md:flex-none">
                <h1 className="font-display leading-tight">
                  <a
                    href="/"
                    title={t('header.website')}
                    className="block text-xs font-bold text-muted truncate rounded hover:text-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-blue"
                  >
                    {t('header.doctor')}
                  </a>
                  <span className="block text-base sm:text-lg font-extrabold text-navy truncate">{t('header.reception')}</span>
                </h1>
                <p className="text-xs text-muted truncate">{data ? longDate(data.date) : '…'}</p>
              </div>
              <BranchToggle value={branch} onChange={setBranch} counts={counts} className="hidden md:block mr-auto ml-1 lg:ml-3" />
              <LangSwitch className="hidden lg:inline-flex shrink-0" />
              <button
                type="button"
                onClick={() => push({ kind: 'walkin', preset: { locationId: defaultLocation, date } })}
                disabled={branchClosed || isPast}
                title={addDisabledNote}
                className="btn-primary !px-3 sm:!px-3.5 shrink-0"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span className="sm:hidden">{t('header.addShort')}</span>
                <span className="hidden sm:inline">{t('header.add')}</span>
                {addDisabledNote && <span className="sr-only"> ({addDisabledNote})</span>}
              </button>
              <div className="hidden lg:flex items-center gap-2 shrink-0">
                <button type="button" onClick={openBlock} className="btn-secondary !px-2.5 xl:!px-3.5" aria-label={t('header.block')} title={t('header.block')}>
                  <Ban className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden xl:inline">{t('header.block')}</span>
                </button>
                <button type="button" onClick={printDay} className="btn-secondary !px-2.5 xl:!px-3.5" aria-label={t('header.printAria')} title={t('header.printAria')}>
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden xl:inline">{t('header.print')}</span>
                </button>
                <button type="button" onClick={onLogout} className="btn-secondary !px-2.5 xl:!px-3.5" aria-label={t('header.logout')} title={t('header.logout')}>
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden xl:inline">{t('header.logout')}</span>
                </button>
              </div>
              <HeaderMenu
                className="lg:hidden shrink-0"
                items={[
                  { label: t('header.block'), icon: Ban, onSelect: openBlock },
                  { label: t('header.printAria'), icon: Printer, onSelect: printDay },
                  { label: t('header.logout'), icon: LogOut, onSelect: onLogout },
                ]}
              />
            </div>
          </header>

          {/* Phones: extra bottom space so the fixed bottom bar never covers the last card */}
          <main className={`${PAGE} pt-3 md:pt-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-4 space-y-3 md:space-y-4`}>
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
                <div key={p.bookingId} className="flex flex-wrap items-center gap-2 p-3 rounded-xl border-2 border-blue bg-blue-soft text-sm text-navy">
                  <Sparkles className="w-5 h-5 text-blue shrink-0" aria-hidden="true" />
                  <p className="flex-1 min-w-[12rem]">
                    <Trans
                      t={t}
                      i18nKey="page.promoted"
                      values={{ name: p.name, time: p.slotLabel, date: fmtDate(p.date), clinic: locationName(p.locationId) }}
                      components={{ b: <strong /> }}
                    />
                  </p>
                  <a href={messages.link('promoted', p)} target="_blank" rel="noopener noreferrer" className="btn-secondary !border-whatsapp hover:!bg-whatsapp/10">
                    <WhatsAppIcon variant="brand" className="w-4 h-4" /> {t('page.notify')}
                  </a>
                  <button
                    type="button"
                    onClick={() => setPromoted(list => list.filter(x => x.bookingId !== p.bookingId))}
                    aria-label={t('page.dismissPromoted', { name: p.name })}
                    className="p-1.5 rounded-lg text-navy hover:bg-blue/10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {loadError && (
              <div role="alert" className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 print:hidden">
                <AlertCircle className="w-4 h-4" aria-hidden="true" />
                <span className="flex-1">{errorText(loadError)}</span>
                <button type="button" onClick={() => load('refresh')} className="btn-chip">
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" /> {t('page.retry')}
                </button>
              </div>
            )}

            {!data && !loadError && (
              <div className="space-y-3" aria-busy="true" aria-label={t('page.loading')}>
                <div className="h-28 rounded-xl bg-muted/10 animate-pulse" />
                <div className="h-72 rounded-xl bg-muted/10 animate-pulse" />
              </div>
            )}

            {data && (
              <>
                {summary && <SummaryBar summary={summary} />}
                {otherMatches > 0 && (
                  <div role="status" className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-blue-soft border border-blue/30 text-sm text-ink print:hidden">
                    <Search className="w-4 h-4 text-blue" aria-hidden="true" />
                    <span className="flex-1">
                      {t('page.otherMatches', { area: clinicArea(otherBranch), count: otherMatches })}
                    </span>
                    <button type="button" onClick={() => setBranch(otherBranch)} className="btn-chip">
                      {t('page.show')}
                    </button>
                  </div>
                )}
                <div ref={scheduleRef} id="reception-schedule" className="scroll-mt-[76px] space-y-3 md:space-y-4">
                  {schedules.map(s => (
                    <ScheduleView key={s.summary.locationId} schedule={s} date={data.date} filters={filters} isPast={data.date < today} />
                  ))}
                </div>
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
              toast({ kind: 'success', message: t('toast.detailsUpdated', { name: b.name }) });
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
              if (top.fromAffected) markHandled(top.booking.bookingId, 'rescheduled');
              toast({
                kind: 'success',
                message: t('toast.moved', { name: res.booking.name, date: fmtDate(res.booking.date), time: res.booking.slotLabel }),
                action: { label: t('toast.sendNewTime'), href: messages.link('rescheduled', res.booking) },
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
                date: res.date,
                dateLabel: res.dateLabel,
                slotLabel: res.slotLabel,
                status: res.status,
                waitlistPos: res.waitlistPos,
              };
              toast({
                kind: 'success',
                message:
                  res.status === 'Waitlisted'
                    ? t('toast.waitlisted', { name: msgBooking.name, pos: res.waitlistPos ?? '', time: res.slotLabel, date: fmtDate(res.date) })
                    : t('toast.booked', { name: msgBooking.name, time: res.slotLabel, date: fmtDate(res.date), id: res.bookingId }),
                action: { label: t('toast.sendConfirmation'), href: messages.link('confirmation', msgBooking) },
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
              const what: BlockedWhat = {
                locationId: res.blocked.locationId,
                date: res.blocked.date,
                slotLabel: res.blocked.slotTime ? res.affectedBookings[0]?.slotLabel ?? res.blocked.slotTime : null,
              };
              toast({ kind: 'success', message: t('toast.blocked', { where: blockedText(what) }) });
              if (res.affectedBookings.length > 0) {
                push({ kind: 'affected', blocked: what, items: res.affectedBookings, handled: {} });
              }
              load('silent');
            }}
          />
        )}
        {top?.kind === 'affected' && (
          <AffectedBookingsDialog
            blockedLabel={blockedText(top.blocked)}
            items={top.items}
            handled={top.handled}
            onReschedule={b => push({ kind: 'reschedule', booking: b, fromAffected: true })}
            onCancel={b => push({ kind: 'cancel', booking: b, fromAffected: true })}
            onClose={pop}
          />
        )}
        {top?.kind === 'cancel' && (
          <ConfirmDialog
            title={t('cancel.title')}
            danger
            confirmLabel={t('cancel.confirm')}
            cancelLabel={t('cancel.keep')}
            busy={!!busy[top.booking.bookingId]}
            message={
              <>
                <p>
                  <Trans
                    t={t}
                    i18nKey="cancel.message"
                    values={{ name: top.booking.name, date: fmtDate(top.booking.date), time: top.booking.slotLabel, id: top.booking.bookingId }}
                    components={{ b: <strong /> }}
                  />
                </p>
                {top.booking.status !== 'Waitlisted' && <p className="mt-2 text-muted">{t('cancel.waitlistNote')}</p>}
              </>
            }
            onClose={pop}
            onConfirm={async () => {
              const entry = top;
              const ok = await changeStatus(entry.booking, 'Cancelled');
              pop();
              if (ok && entry.fromAffected) markHandled(entry.booking.bookingId, 'cancelled');
            }}
          />
        )}

        <ReceptionTabBar
          active={activeTab}
          arrivedCount={summary?.counts.Arrived ?? 0}
          onDashboard={() => window.scrollTo({ top: 0, behavior: smooth() })}
          onAppointments={() => {
            if (status === 'Arrived') setStatus('active');
            scrollToSchedule();
          }}
          onArrivals={() => {
            setStatus('Arrived');
            scrollToSchedule();
          }}
          onBlock={openBlock}
          onPrint={printDay}
          onLogout={onLogout}
        />

        <Toasts toasts={toasts} onDismiss={dismissToast} />
      </ActionsContext.Provider>
    </DashboardContext.Provider>
  );
};
