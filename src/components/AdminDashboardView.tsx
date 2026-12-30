import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Download,
  MoveRight,
  Plus,
  QrCode,
  RotateCcw,
  ScanLine,
  Search,
  TrendingUp,
  UserCheck,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import {
  CLUB_BRANCHES,
  COURTS,
  OPERATING_HOURS,
  formatHourRange,
  formatIndonesianDate,
  formatRupiah,
  getUpcomingDates,
} from '../data/clubs';
import {
  buildWeeklyRevenueSeries,
  exportBookingsToCsv,
  getSlotState,
  type ClubDatabase,
} from '../lib/bookingStore';
import type { BookingRecord, BookingStatus, ThemeMode } from '../types/booking';
import { AnimatedNumber } from './AnimatedNumber';

interface AdminDashboardViewProps {
  db: ClubDatabase;
  theme: ThemeMode;
  clubId: string;
  onChangeClub: (clubId: string) => void;
  selectedDate: string;
  onChangeDate: (dateIso: string) => void;
  initialSearchCode?: string;
  onCheckIn: (bookingId: string) => void;
  onSettleDp: (bookingId: string) => void;
  onCompleteBooking: (bookingId: string) => void;
  onCancelBooking: (bookingId: string) => void;
  onToggleMaintenance: (courtId: string, hour: number) => void;
  onCreateWalkIn: (payload: {
    courtId: string;
    hour: number;
    customerName: string;
    customerPhone: string;
  }) => void;
  onOpenTicket: (booking: BookingRecord) => void;
  onResetDemo: () => void;
}

export function AdminDashboardView({
  db,
  theme,
  clubId,
  onChangeClub,
  selectedDate,
  onChangeDate,
  initialSearchCode = '',
  onCheckIn,
  onSettleDp,
  onCompleteBooking,
  onCancelBooking,
  onToggleMaintenance,
  onCreateWalkIn,
  onOpenTicket,
  onResetDemo,
}: AdminDashboardViewProps) {
  const isNight = theme === 'night';
  const [searchQuery, setSearchQuery] = useState(initialSearchCode);
  const [statusFilter, setStatusFilter] = useState<'all' | 'dp_pending' | BookingStatus>('all');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrCodeInput, setQrCodeInput] = useState(initialSearchCode);
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [walkInCourtId, setWalkInCourtId] = useState(COURTS[0].id);
  const [walkInHour, setWalkInHour] = useState(15);
  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('0812-');

  const dates = useMemo(() => getUpcomingDates(5), []);
  const activeClub = CLUB_BRANCHES.find((c) => c.id === clubId) ?? CLUB_BRANCHES[0];

  const dayBookings = useMemo(
    () =>
      db.bookings.filter(
        (b) => b.clubId === clubId && b.dateIso === selectedDate && b.status !== 'cancelled'
      ),
    [db.bookings, clubId, selectedDate]
  );

  // Live KPI calculations
  const kpis = useMemo(() => {
    const collectedRevenue = dayBookings.reduce((s, b) => s + b.paidAmount, 0);
    const pendingDp = dayBookings.reduce((s, b) => s + b.remainingAmount, 0);
    const bookedSlotHours = dayBookings.reduce((s, b) => s + b.hours.length, 0);
    const totalSlotHours = COURTS.length * OPERATING_HOURS.length;
    const occupancyPct = Math.min(100, Math.round((bookedSlotHours / totalSlotHours) * 100));
    const checkedInCount = dayBookings.filter(
      (b) => b.status === 'checked_in' || b.status === 'completed'
    ).length;
    const waitingCount = dayBookings.filter((b) => b.status === 'confirmed').length;

    return {
      collectedRevenue,
      pendingDp,
      bookedSlotHours,
      totalSlotHours,
      occupancyPct,
      totalBookings: dayBookings.length,
      checkedInCount,
      waitingCount,
    };
  }, [dayBookings]);

  // Flash soft lime glow on Omzet KPI whenever revenue updates live (e.g. Lunasi DP / Walk-In)
  const prevRevenueRef = useRef(kpis.collectedRevenue);
  const [revenueFlashKey, setRevenueFlashKey] = useState(0);
  useEffect(() => {
    if (kpis.collectedRevenue !== prevRevenueRef.current) {
      prevRevenueRef.current = kpis.collectedRevenue;
      setRevenueFlashKey((k) => k + 1);
    }
  }, [kpis.collectedRevenue]);

  const weeklySeries = useMemo(
    () => buildWeeklyRevenueSeries(db, clubId),
    [db, clubId]
  );
  const maxWeeklyRev = Math.max(1, ...weeklySeries.map((p) => p.revenue));

  const filteredTableBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return db.bookings
      .filter((b) => b.clubId === clubId)
      .filter((b) => {
        if (statusFilter === 'all') return true;
        if (statusFilter === 'dp_pending')
          return b.paymentStatus === 'dp_paid' && b.status !== 'cancelled';
        return b.status === statusFilter;
      })
      .filter((b) => {
        if (!q) return true;
        const courtName = COURTS.find((c) => c.id === b.courtId)?.name.toLowerCase() ?? '';
        return (
          b.code.toLowerCase().includes(q) ||
          b.customerName.toLowerCase().includes(q) ||
          b.customerPhone.toLowerCase().includes(q) ||
          courtName.includes(q)
        );
      });
  }, [db.bookings, clubId, statusFilter, searchQuery]);

  const matchedQrBooking = useMemo(() => {
    const clean = qrCodeInput.trim().toUpperCase();
    if (!clean) return null;
    return (
      db.bookings.find(
        (b) => b.code.toUpperCase() === clean || b.gatePin === clean
      ) ?? null
    );
  }, [db.bookings, qrCodeInput]);

  const glassCard = isNight
    ? 'glass-surface-night text-[#F6F5F0]'
    : 'glass-surface-day text-[#0E1713]';
  const mutedText = isNight ? 'text-[#9BAEA3]' : 'text-[#5C6660]';

  function openQrScanner() {
    setQrCodeInput(dayBookings.find((b) => b.status === 'confirmed')?.code ?? '');
    setQrModalOpen(true);
  }

  function handleWalkInSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!walkInName.trim()) return;
    onCreateWalkIn({
      courtId: walkInCourtId,
      hour: walkInHour,
      customerName: walkInName,
      customerPhone: walkInPhone,
    });
    setWalkInName('');
    setWalkInOpen(false);
  }

  const stickyBgClass = isNight ? 'bg-[#121F19]/95' : 'bg-[#F8F7F3]/95';

  return (
    <div className="mx-auto w-full max-w-[1260px] space-y-4 pb-28 sm:space-y-6 lg:pb-14">
      {/* Admin Operations Header Card */}
      <section
        className={`relative overflow-hidden rounded-[26px] p-4.5 sm:rounded-[32px] sm:p-6 ${glassCard}`}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            isNight ? 'padel-net-pattern-dark opacity-90' : 'padel-net-pattern opacity-80'
          }`}
          style={{
            maskImage: 'radial-gradient(circle at 92% 16%, black 0%, transparent 56%)',
            WebkitMaskImage:
              'radial-gradient(circle at 92% 16%, black 0%, transparent 56%)',
          }}
        />

        <div className="relative flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#D8572A]/15 px-3 py-1 text-[10.5px] font-bold text-[#D8572A] sm:text-[11px]">
                <Activity className="h-3.5 w-3.5" />
                <span>Club Admin OS • Live Sync</span>
              </div>

              {/* Compact Mobile Utility Actions (CSV + Reset) */}
              <div className="flex items-center gap-1.5 lg:hidden">
                <button
                  type="button"
                  onClick={() => exportBookingsToCsv(filteredTableBookings)}
                  aria-label="Export CSV"
                  className={`flex h-8 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[10.5px] font-bold transition ${
                    isNight
                      ? 'border-white/15 bg-white/8 text-white'
                      : 'border-white/80 bg-white/75 text-[#0E1713]'
                  }`}
                >
                  <Download className="h-3 w-3" />
                  <span>CSV</span>
                </button>
                <button
                  type="button"
                  onClick={onResetDemo}
                  title="Reset data simulasi ke awal"
                  aria-label="Reset simulasi"
                  className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition ${
                    isNight
                      ? 'border-white/15 bg-white/8 text-white/80'
                      : 'border-white/80 bg-white/75 text-[#5C6660]'
                  }`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <h1 className="font-display mt-2 text-[22px] leading-[1.1] font-extrabold tracking-tight sm:text-[32px]">
              Dashboard — {activeClub.shortName}
            </h1>
            <p className={`mt-1 text-[12px] leading-relaxed sm:text-[12.5px] ${mutedText}`}>
              Kelola jadwal lapangan, verifikasi QR Check-In, lunasi sisa DP 50%, dan pantau omzet secara langsung.
            </p>
          </div>

          {/* Desktop Action Buttons */}
          <div className="hidden flex-wrap items-center gap-2 lg:flex">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={openQrScanner}
              className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0E1713] px-4 py-2.5 text-[12px] font-extrabold text-[#C5F04A] shadow-md transition hover:bg-[#192822]"
            >
              <ScanLine className="h-4 w-4" />
              Scan QR Check-In
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setWalkInOpen(true)}
              className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[#D8572A] px-4 py-2.5 text-[12px] font-extrabold text-white shadow-md transition hover:opacity-92"
            >
              <Plus className="h-4 w-4" />
              Walk-In Manual
            </motion.button>
            <button
              type="button"
              onClick={() => exportBookingsToCsv(filteredTableBookings)}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2.5 text-[12px] font-bold transition ${
                isNight
                  ? 'border-white/15 bg-white/8 text-white hover:bg-white/15'
                  : 'border-white/80 bg-white/75 text-[#0E1713] hover:bg-white'
              }`}
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={onResetDemo}
              title="Reset data simulasi ke awal"
              className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition ${
                isNight
                  ? 'border-white/15 bg-white/8 text-white/75 hover:bg-white/15'
                  : 'border-white/80 bg-white/75 text-[#5C6660] hover:bg-white'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Branch + Date Filter Rails (Single-line smooth scroll on mobile) */}
        <div className="relative mt-4 flex flex-col gap-2.5 border-t border-current/8 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
            {CLUB_BRANCHES.map((branch) => (
              <button
                key={branch.id}
                type="button"
                onClick={() => onChangeClub(branch.id)}
                className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-[11px] font-bold transition sm:text-[11.5px] ${
                  branch.id === clubId
                    ? 'bg-[#0E1713] text-[#C5F04A] shadow-xs'
                    : isNight
                      ? 'bg-white/7 text-white/75 hover:bg-white/14'
                      : 'bg-white/70 text-[#0E1713] hover:bg-white'
                }`}
              >
                {branch.shortName}
              </button>
            ))}
          </div>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
            {dates.map((d) => (
              <button
                key={d.dateIso}
                type="button"
                onClick={() => onChangeDate(d.dateIso)}
                className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-[10.5px] font-bold transition sm:text-[11px] ${
                  d.dateIso === selectedDate
                    ? 'bg-[#D8572A] text-white shadow-xs'
                    : isNight
                      ? 'bg-white/7 text-white/75 hover:bg-white/14'
                      : 'bg-white/70 text-[#0E1713] hover:bg-white'
                }`}
              >
                {d.dayName} ({d.dayNum})
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4 Live KPI Bento Grid (2x2 on mobile, 4-col on desktop) */}
      <section className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        {/* KPI 1: Omzet */}
        <div
          key={`kpi-rev-${revenueFlashKey}`}
          className={`rounded-[22px] p-3.5 sm:rounded-[26px] sm:p-5 ${glassCard} ${
            revenueFlashKey > 0 ? 'kpi-flash-ring' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-1">
            <span
              className={`truncate text-[10px] font-bold uppercase tracking-wider sm:text-[11px] ${mutedText}`}
            >
              Omzet ({formatIndonesianDate(selectedDate).split(',')[0]})
            </span>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#D8572A]/14 text-[#D8572A]">
              <Wallet className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
          </div>
          <div className="font-display mt-2 truncate text-[17px] leading-tight font-extrabold sm:mt-2.5 sm:text-[26px]">
            <AnimatedNumber value={kpis.collectedRevenue} format={formatRupiah} />
          </div>
          <div className="mt-1.5 flex items-center gap-1 text-[10px] font-semibold text-amber-600 sm:mt-2 sm:text-[11px]">
            <TrendingUp className="h-3 w-3 shrink-0" />
            <span className="truncate">
              Sisa DP <AnimatedNumber value={kpis.pendingDp} format={formatRupiah} />
            </span>
          </div>
        </div>

        {/* KPI 2: Okupansi */}
        <div className={`rounded-[22px] p-3.5 sm:rounded-[26px] sm:p-5 ${glassCard}`}>
          <div className="flex items-center justify-between gap-1">
            <span
              className={`truncate text-[10px] font-bold uppercase tracking-wider sm:text-[11px] ${mutedText}`}
            >
              Okupansi
            </span>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
              <BarChart3 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
          </div>
          <div className="font-display mt-2 text-[20px] leading-tight font-extrabold sm:mt-2.5 sm:text-[26px]">
            <AnimatedNumber value={kpis.occupancyPct} format={(v) => `${Math.round(v)}%`} />
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-current/10 sm:h-2">
            <div
              className="h-full rounded-full bg-[#C5F04A] transition-all duration-500"
              style={{ width: `${Math.max(8, kpis.occupancyPct)}%` }}
            />
          </div>
          <p className={`mt-1.5 truncate text-[10px] sm:text-[11px] ${mutedText}`}>
            {kpis.bookedSlotHours}/{kpis.totalSlotHours} jam terisi
          </p>
        </div>

        {/* KPI 3: Booking Aktif */}
        <div className={`rounded-[22px] p-3.5 sm:rounded-[26px] sm:p-5 ${glassCard}`}>
          <div className="flex items-center justify-between gap-1">
            <span
              className={`truncate text-[10px] font-bold uppercase tracking-wider sm:text-[11px] ${mutedText}`}
            >
              Booking Aktif
            </span>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-500">
              <CalendarCheck2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
          </div>
          <div className="font-display mt-2 text-[20px] leading-tight font-extrabold sm:mt-2.5 sm:text-[26px]">
            <AnimatedNumber value={kpis.totalBookings} /> Jadwal
          </div>
          <p className={`mt-1.5 truncate text-[10px] font-medium sm:mt-2 sm:text-[11px] ${mutedText}`}>
            {dayBookings.filter((b) => b.paymentStatus === 'dp_paid').length} masih DP 50%
          </p>
        </div>

        {/* KPI 4: Status Check-In */}
        <div className={`rounded-[22px] p-3.5 sm:rounded-[26px] sm:p-5 ${glassCard}`}>
          <div className="flex items-center justify-between gap-1">
            <span
              className={`truncate text-[10px] font-bold uppercase tracking-wider sm:text-[11px] ${mutedText}`}
            >
              Check-In
            </span>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#0E1713] text-[#C5F04A]">
              <UserCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
          </div>
          <div className="font-display mt-2 text-[20px] leading-tight font-extrabold sm:mt-2.5 sm:text-[26px]">
            <AnimatedNumber value={kpis.checkedInCount} /> / {kpis.totalBookings}
          </div>
          <p className={`mt-1.5 truncate text-[10px] font-medium sm:mt-2 sm:text-[11px] ${mutedText}`}>
            {kpis.waitingCount} tunggu scan QR
          </p>
        </div>
      </section>

      {/* Revenue Chart + Interactive Court Schedule Matrix */}
      <section className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
        {/* 7-Day Revenue Bar Chart */}
        <div className={`rounded-[24px] p-4 sm:rounded-[28px] sm:p-5 lg:col-span-5 ${glassCard}`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-[15.5px] font-extrabold sm:text-[17px]">
                Grafik Omzet 7 Hari
              </h2>
              <p className={`text-[11px] sm:text-[11.5px] ${mutedText}`}>
                Update otomatis saat booking baru / pelunasan DP
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-600">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              Live
            </span>
          </div>

          <div className="relative mt-5 flex h-44 items-end justify-between gap-2 pt-4 sm:mt-6 sm:h-52 sm:gap-2.5">
            {/* Subtle horizontal guide lines */}
            <div className="pointer-events-none absolute inset-x-0 top-6 bottom-6 flex flex-col justify-between">
              <div className="border-t border-dashed border-current/8" />
              <div className="border-t border-dashed border-current/8" />
              <div className="border-t border-dashed border-current/8" />
            </div>

            {weeklySeries.map((pt) => {
              const heightPct = Math.max(10, Math.round((pt.revenue / maxWeeklyRev) * 100));
              const isToday = pt.label === 'Hari Ini';
              return (
                <div
                  key={pt.dateIso}
                  className="group relative z-10 flex h-full flex-1 flex-col items-center justify-end"
                >
                  <span
                    className={`mb-1 text-[9px] font-bold sm:mb-1.5 sm:text-[9.5px] ${
                      isToday ? 'text-[#D8572A]' : mutedText
                    }`}
                  >
                    {(pt.revenue / 1000000).toFixed(1)}jt
                  </span>
                  <div className="relative flex w-full flex-1 items-end justify-center">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${heightPct}%` }}
                      transition={{ type: 'spring', stiffness: 200, damping: 24 }}
                      className={`w-full max-w-[34px] rounded-t-xl transition ${
                        isToday
                          ? 'bg-gradient-to-t from-[#D8572A] to-[#F0784B] shadow-[0_8px_18px_-4px_rgba(216,87,42,0.5)]'
                          : isNight
                            ? 'bg-[#C5F04A]/70 group-hover:bg-[#C5F04A]'
                            : 'bg-[#0E1713]/85 group-hover:bg-[#0E1713]'
                      }`}
                    />
                  </div>
                  <span
                    className={`mt-1.5 text-[9.5px] font-bold sm:mt-2 sm:text-[10.5px] ${
                      isToday ? 'text-[#D8572A]' : mutedText
                    }`}
                  >
                    {pt.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive Court Schedule Matrix with Sticky Left Court Labels */}
        <div className={`rounded-[24px] p-4 sm:rounded-[28px] sm:p-5 lg:col-span-7 ${glassCard}`}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-[15.5px] font-extrabold sm:text-[17px]">
                Matriks Jadwal — {formatIndonesianDate(selectedDate)}
              </h2>
              <p className={`text-[11px] sm:text-[11.5px] ${mutedText}`}>
                Tap slot kosong untuk blokir/buka <strong>Maintenance</strong> (sinkron ke Member)
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold sm:hidden ${
                isNight ? 'bg-white/10 text-white/75' : 'bg-[#0E1713]/7 text-[#0E1713]'
              }`}
            >
              Geser jam <MoveRight className="h-3 w-3" />
            </span>
          </div>

          <div className="no-scrollbar mt-3.5 overflow-x-auto sm:mt-4">
            <div className="min-w-[610px] space-y-2">
              {/* Hour header */}
              <div className="grid grid-cols-[106px_repeat(15,minmax(30px,1fr))] gap-1 text-center text-[9.5px] font-bold sm:grid-cols-[120px_repeat(15,minmax(28px,1fr))]">
                <div className={`sticky left-0 z-10 pr-2 text-left backdrop-blur-sm ${stickyBgClass} ${mutedText}`}>
                  Lapangan
                </div>
                {OPERATING_HOURS.map((h) => (
                  <div key={h} className={`font-mono-code ${mutedText}`}>
                    {String(h).padStart(2, '0')}
                  </div>
                ))}
              </div>

              {COURTS.map((court) => (
                <div
                  key={court.id}
                  className="grid grid-cols-[106px_repeat(15,minmax(30px,1fr))] items-center gap-1 sm:grid-cols-[120px_repeat(15,minmax(28px,1fr))]"
                >
                  <div
                    className={`sticky left-0 z-10 truncate rounded-l-lg py-1 pr-2 text-[11px] font-extrabold backdrop-blur-sm ${stickyBgClass}`}
                  >
                    {court.code}
                    <div className={`truncate text-[9px] font-medium ${mutedText}`}>
                      {court.name}
                    </div>
                  </div>
                  {OPERATING_HOURS.map((hour) => {
                    const slot = getSlotState(db, clubId, court.id, selectedDate, hour);
                    if (slot.kind === 'booked') {
                      const bk = slot.booking;
                      const colorCls =
                        bk.status === 'checked_in'
                          ? 'bg-emerald-500 text-white'
                          : bk.status === 'completed'
                            ? 'bg-zinc-500 text-white'
                            : 'bg-[#0E1713] text-[#C5F04A]';
                      return (
                        <button
                          key={hour}
                          type="button"
                          title={`${bk.code} • ${bk.customerName} (${bk.status})`}
                          onClick={() => setSearchQuery(bk.code)}
                          className={`flex h-9 cursor-pointer items-center justify-center rounded-lg text-[9px] font-extrabold transition hover:scale-105 ${colorCls}`}
                        >
                          {bk.customerName.slice(0, 2).toUpperCase()}
                        </button>
                      );
                    }
                    if (slot.kind === 'blocked') {
                      return (
                        <button
                          key={hour}
                          type="button"
                          title="Maintenance — Klik untuk buka kembali"
                          onClick={() => onToggleMaintenance(court.id, hour)}
                          className="flex h-9 cursor-pointer items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/20 text-amber-600 transition hover:bg-amber-500/35"
                        >
                          <Wrench className="h-3.5 w-3.5" />
                        </button>
                      );
                    }
                    return (
                      <button
                        key={hour}
                        type="button"
                        title={`Kosong ${hour}:00 — Klik untuk blokir Maintenance`}
                        onClick={() => onToggleMaintenance(court.id, hour)}
                        className={`h-9 cursor-pointer rounded-lg border transition ${
                          isNight
                            ? 'border-white/8 bg-white/5 hover:border-amber-400/50 hover:bg-amber-500/15'
                            : 'border-white/80 bg-white/75 hover:border-amber-500/50 hover:bg-amber-500/10'
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          <div
            className={`mt-3.5 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[10px] font-semibold sm:mt-4 sm:text-[10.5px] ${mutedText}`}
          >
            <span className="flex shrink-0 items-center gap-1.5">
              <span
                className={`h-2.5 w-2.5 rounded bg-[#0E1713] ${
                  isNight ? 'ring-1 ring-[#C5F04A]/75' : ''
                }`}
              />{' '}
              Tunggu Check-In
            </span>
            <span className="flex shrink-0 items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded bg-emerald-500" /> Sedang Main
            </span>
            <span className="flex shrink-0 items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded bg-zinc-500" /> Selesai
            </span>
            <span className="flex shrink-0 items-center gap-1.5">
              <Wrench className="h-3 w-3 text-amber-500" /> Maintenance
            </span>
          </div>
        </div>
      </section>

      {/* Live Check-In & Pelunasan DP Management */}
      <section className={`rounded-[24px] p-4 sm:rounded-[28px] sm:p-5 ${glassCard}`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-[16px] font-extrabold sm:text-[18px]">
              Booking, Check-In &amp; Pelunasan DP
            </h2>
            <p className={`text-[11px] sm:text-[11.5px] ${mutedText}`}>
              {filteredTableBookings.length} transaksi di cabang {activeClub.shortName}
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className={`pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 ${mutedText}`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari NSP-... atau nama tamu..."
              className={`w-full rounded-full border py-2 pr-4 pl-10 text-[12px] font-medium focus:outline-none ${
                isNight
                  ? 'border-white/14 bg-white/8 text-white placeholder-white/40 focus:border-[#C5F04A]'
                  : 'border-white/85 bg-white/75 text-[#0E1713] placeholder-[#6B746E] focus:border-[#0E1713]'
              }`}
            />
          </div>
        </div>

        {/* Status Filter Chips (Single-line horizontal rail on mobile) */}
        <div className="no-scrollbar mt-3.5 flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: 'all' as const, label: 'Semua' },
            { id: 'confirmed' as const, label: 'Tunggu Check-In' },
            { id: 'checked_in' as const, label: 'Sedang Main' },
            { id: 'dp_pending' as const, label: 'Belum Lunas DP' },
            { id: 'completed' as const, label: 'Selesai' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                statusFilter === f.id
                  ? 'bg-[#0E1713] text-[#C5F04A] shadow-xs'
                  : isNight
                    ? 'bg-white/7 text-white/75 hover:bg-white/14'
                    : 'bg-white/70 text-[#0E1713] hover:bg-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Bookings List */}
        <div className="mt-4 space-y-2.5">
          {filteredTableBookings.length === 0 ? (
            <div
              className={`rounded-2xl border border-dashed border-current/15 py-10 text-center text-[12.5px] ${mutedText}`}
            >
              Tidak ada jadwal yang cocok dengan filter pencarian.
            </div>
          ) : (
            filteredTableBookings.map((bk) => {
              const court = COURTS.find((c) => c.id === bk.courtId);
              const badge = {
                confirmed: { label: 'Tunggu Check-In', cls: 'bg-sky-500/15 text-sky-600' },
                checked_in: { label: 'Sedang Main', cls: 'bg-emerald-500/15 text-emerald-600' },
                completed: { label: 'Selesai', cls: 'bg-zinc-500/15 text-zinc-500' },
                cancelled: { label: 'Dibatalkan', cls: 'bg-rose-500/15 text-rose-600' },
              }[bk.status];

              return (
                <div
                  key={bk.id}
                  className={`flex flex-col gap-3 rounded-[20px] border p-3.5 transition sm:p-4 lg:flex-row lg:items-center lg:justify-between ${
                    isNight
                      ? 'border-white/10 bg-white/5'
                      : 'border-white/85 bg-white/75 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      onClick={() => onOpenTicket(bk)}
                      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#0E1713] text-[#C5F04A] shadow-xs transition hover:scale-105 sm:h-11 sm:w-11"
                      title="Lihat QR E-Ticket"
                    >
                      <QrCode className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    </motion.button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <span className="font-mono-code text-[11.5px] font-extrabold text-[#D8572A] sm:text-[12px]">
                          {bk.code}
                        </span>
                        <span className="truncate text-[13px] font-extrabold sm:text-[13.5px]">
                          {bk.customerName}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold sm:px-2.5 sm:text-[10px] ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        {bk.source === 'walk_in' && (
                          <span className="rounded-full bg-purple-500/15 px-2 py-0.5 text-[9.5px] font-bold text-purple-600">
                            Walk-In
                          </span>
                        )}
                      </div>
                      <div
                        className={`mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] sm:gap-x-3 sm:text-[11.5px] ${mutedText}`}
                      >
                        <span className="font-semibold text-current">{court?.name}</span>
                        <span>{formatIndonesianDate(bk.dateIso)}</span>
                        <span className="font-mono-code inline-flex items-center gap-1 font-bold text-current">
                          <Clock className="h-3 w-3 text-[#D8572A]" />
                          {formatHourRange(bk.hours)}
                        </span>
                        <span className="hidden sm:inline">{bk.customerPhone}</span>
                      </div>
                    </div>
                  </div>

                  {/* Payment & Touch-Friendly Quick Operations Actions */}
                  <div className="flex flex-col gap-2.5 border-t border-current/8 pt-3 sm:flex-row sm:items-center sm:justify-between lg:justify-end lg:border-t-0 lg:pt-0">
                    <div className="flex items-baseline justify-between sm:block lg:text-right">
                      <div className="text-[13px] font-extrabold">
                        {formatRupiah(bk.paidAmount)}{' '}
                        <span className={`text-[10.5px] font-semibold ${mutedText}`}>
                          / {formatRupiah(bk.totalAmount)}
                        </span>
                      </div>
                      <div
                        className={`text-[10.5px] font-bold ${
                          bk.paymentStatus === 'paid_full'
                            ? 'text-emerald-600'
                            : 'text-amber-600'
                        }`}
                      >
                        {bk.paymentStatus === 'paid_full'
                          ? 'Lunas 100%'
                          : `Sisa DP ${formatRupiah(bk.remainingAmount)}`}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {bk.paymentStatus === 'dp_paid' && bk.status !== 'cancelled' && (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.95 }}
                          onClick={() => onSettleDp(bk.id)}
                          className="flex-1 cursor-pointer rounded-full bg-amber-500 px-3 py-2 text-[11px] font-extrabold text-white transition hover:bg-amber-600 sm:flex-none sm:py-1.5"
                        >
                          Lunasi DP
                        </motion.button>
                      )}
                      {bk.status === 'confirmed' && (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.95 }}
                          onClick={() => onCheckIn(bk.id)}
                          className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-full bg-emerald-600 px-3.5 py-2 text-[11px] font-extrabold text-white transition hover:bg-emerald-700 sm:flex-none sm:py-1.5"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Check-In
                        </motion.button>
                      )}
                      {bk.status === 'checked_in' && (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.95 }}
                          onClick={() => onCompleteBooking(bk.id)}
                          className="flex-1 cursor-pointer rounded-full bg-[#0E1713] px-3.5 py-2 text-[11px] font-bold text-[#C5F04A] sm:flex-none sm:py-1.5"
                        >
                          Selesai Main
                        </motion.button>
                      )}
                      {bk.status === 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => onCancelBooking(bk.id)}
                          className="cursor-pointer rounded-full border border-rose-500/30 px-3 py-2 text-[11px] font-bold text-rose-600 hover:bg-rose-500/10 sm:px-2.5 sm:py-1.5"
                        >
                          Batal
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* LokaRasa-Grade Floating Deep Slate Admin Mobile Quick-Ops Dock */}
      <div className="floating-slate-dock fixed right-3 bottom-3 left-3 z-30 flex items-center gap-2 rounded-[24px] p-2 text-white lg:hidden">
        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={openQrScanner}
          className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[17px] bg-[#C5F04A] py-2.5 text-[12px] font-extrabold text-[#0E1713] shadow-[0_8px_18px_-4px_rgba(197,240,74,0.4)]"
        >
          <ScanLine className="h-4 w-4" />
          <span>Scan QR Check-In</span>
        </motion.button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={() => setWalkInOpen(true)}
          className="flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[17px] bg-[#D8572A] px-4 py-2.5 text-[12px] font-extrabold text-white shadow-[0_8px_18px_-4px_rgba(216,87,42,0.45)]"
        >
          <Plus className="h-4 w-4" />
          <span>Walk-In</span>
        </motion.button>
      </div>

      {/* QR Check-In Verification Modal (Bottom Sheet on Mobile) */}
      <AnimatePresence>
        {qrModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQrModalOpen(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          >
            <motion.div
              initial={{ y: 40, scale: 0.96, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 30, scale: 0.96, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="safe-bottom w-full max-w-[420px] rounded-t-[30px] bg-[#F6F5F0] p-5 text-[#0E1713] shadow-2xl sm:rounded-[28px] sm:p-6"
            >
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-black/15 sm:hidden" />

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ScanLine className="h-5 w-5 text-[#D8572A]" />
                  <h3 className="font-display text-[19px] font-extrabold">
                    Verifikasi QR / Smart PIN
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setQrModalOpen(false)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/8"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-1.5 text-[12px] text-[#5C6660]">
                Masukkan kode E-Ticket (contoh:{' '}
                <strong className="font-mono-code">NSP-8422</strong>) atau 4 digit Gate PIN tamu:
              </p>

              <input
                type="text"
                value={qrCodeInput}
                onChange={(e) => setQrCodeInput(e.target.value)}
                placeholder="NSP-XXXX atau PIN..."
                className="font-mono-code mt-3 w-full rounded-2xl border border-black/15 bg-white px-4 py-3 text-[15px] font-extrabold uppercase tracking-wider text-[#0E1713] focus:border-[#0E1713] focus:outline-none"
              />

              {matchedQrBooking ? (
                <div className="mt-4 rounded-2xl border border-emerald-500/30 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-code text-[12px] font-extrabold text-[#D8572A]">
                      {matchedQrBooking.code}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                      Tiket Valid ✓
                    </span>
                  </div>
                  <div className="mt-1.5 text-[15px] font-extrabold">
                    {matchedQrBooking.customerName}
                  </div>
                  <div className="text-[12px] text-[#5C6660]">
                    {COURTS.find((c) => c.id === matchedQrBooking.courtId)?.name} •{' '}
                    {formatHourRange(matchedQrBooking.hours)}
                  </div>
                  {matchedQrBooking.remainingAmount > 0 && (
                    <div className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-[11.5px] font-bold text-amber-800">
                      Sisa pelunasan DP: {formatRupiah(matchedQrBooking.remainingAmount)}
                    </div>
                  )}

                  <div className="mt-3.5 flex gap-2">
                    {matchedQrBooking.remainingAmount > 0 && (
                      <button
                        type="button"
                        onClick={() => onSettleDp(matchedQrBooking.id)}
                        className="flex-1 cursor-pointer rounded-full bg-amber-500 py-2.5 text-[12px] font-extrabold text-white"
                      >
                        Lunasi DP
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onCheckIn(matchedQrBooking.id);
                        setQrModalOpen(false);
                      }}
                      className="flex-1 cursor-pointer rounded-full bg-[#0E1713] py-2.5 text-[12px] font-extrabold text-[#C5F04A]"
                    >
                      Check-In Sekarang ✓
                    </button>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-[11.5px] text-[#5C6660]">
                  Kode belum ditemukan — coba klik salah satu tiket aktif di daftar booking.
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Walk-In Manual Booking Modal (Bottom Sheet on Mobile) */}
      <AnimatePresence>
        {walkInOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWalkInOpen(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          >
            <motion.form
              onSubmit={handleWalkInSubmit}
              initial={{ y: 40, scale: 0.96, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 30, scale: 0.96, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="safe-bottom w-full max-w-[420px] rounded-t-[30px] bg-[#F6F5F0] p-5 text-[#0E1713] shadow-2xl sm:rounded-[28px] sm:p-6"
            >
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-black/15 sm:hidden" />

              <div className="flex items-center justify-between">
                <h3 className="font-display text-[19px] font-extrabold">
                  Input Walk-In Booking (Kasir)
                </h3>
                <button
                  type="button"
                  onClick={() => setWalkInOpen(false)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/8"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                <div>
                  <label className="text-[11px] font-bold uppercase text-[#5C6660]">
                    Lapangan
                  </label>
                  <select
                    value={walkInCourtId}
                    onChange={(e) => setWalkInCourtId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-black/12 bg-white px-3 py-2.5 text-[13px] font-semibold"
                  >
                    {COURTS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase text-[#5C6660]">
                    Slot Jam ({formatIndonesianDate(selectedDate)})
                  </label>
                  <select
                    value={walkInHour}
                    onChange={(e) => setWalkInHour(Number(e.target.value))}
                    className="font-mono-code mt-1 w-full rounded-xl border border-black/12 bg-white px-3 py-2.5 text-[13px] font-semibold"
                  >
                    {OPERATING_HOURS.filter(
                      (h) =>
                        getSlotState(db, clubId, walkInCourtId, selectedDate, h).kind ===
                        'available'
                    ).map((h) => (
                      <option key={h} value={h}>
                        {String(h).padStart(2, '0')}:00 – {String(h + 1).padStart(2, '0')}:00
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase text-[#5C6660]">
                    Nama Tamu
                  </label>
                  <input
                    type="text"
                    required
                    value={walkInName}
                    onChange={(e) => setWalkInName(e.target.value)}
                    placeholder="Contoh: Reza Pratama"
                    className="mt-1 w-full rounded-xl border border-black/12 bg-white px-3.5 py-2.5 text-[13px] font-semibold"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase text-[#5C6660]">
                    No. WhatsApp
                  </label>
                  <input
                    type="text"
                    required
                    value={walkInPhone}
                    onChange={(e) => setWalkInPhone(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-black/12 bg-white px-3.5 py-2.5 text-[13px] font-semibold"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="mt-5 w-full cursor-pointer rounded-full bg-[#0E1713] py-3 text-[13px] font-extrabold text-[#C5F04A] shadow-md"
              >
                Simpan &amp; Auto Check-In (Lunas)
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
