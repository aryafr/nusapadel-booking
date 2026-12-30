import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Download,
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

  const cardSurface = isNight
    ? 'border-white/10 bg-[#121D18]/88 text-[#F6F5F0]'
    : 'border-black/8 bg-white/90 text-[#0E1713]';
  const mutedText = isNight ? 'text-[#A0AEA6]' : 'text-[#5C6660]';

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

  return (
    <div className="mx-auto w-full max-w-[1260px] space-y-6 pb-14">
      {/* Admin Operations Header Bar */}
      <section className={`rounded-[30px] border p-5 shadow-sm sm:p-6 ${cardSurface}`}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#D8572A]/15 px-3 py-1 text-[11px] font-bold text-[#D8572A]">
              <Activity className="h-3.5 w-3.5" />
              Club Admin OS • Tersinkronisasi Real-Time
            </div>
            <h1 className="font-display mt-2 text-[26px] font-extrabold sm:text-[32px]">
              Dashboard Operasional — {activeClub.shortName}
            </h1>
            <p className={`text-[12.5px] ${mutedText}`}>
              Kelola jadwal lapangan, verifikasi QR Check-In, lunasi sisa DP 50%, dan pantau omzet harian secara langsung.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setQrCodeInput(
                  dayBookings.find((b) => b.status === 'confirmed')?.code ?? ''
                );
                setQrModalOpen(true);
              }}
              className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0E1713] px-4 py-2.5 text-[12px] font-extrabold text-[#C5F04A] shadow-sm transition hover:bg-[#192822]"
            >
              <ScanLine className="h-4 w-4" />
              Scan QR Check-In
            </button>
            <button
              type="button"
              onClick={() => setWalkInOpen(true)}
              className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[#D8572A] px-4 py-2.5 text-[12px] font-extrabold text-white shadow-sm transition hover:opacity-92"
            >
              <Plus className="h-4 w-4" />
              Walk-In Manual
            </button>
            <button
              type="button"
              onClick={() => exportBookingsToCsv(filteredTableBookings)}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2.5 text-[12px] font-bold transition ${
                isNight
                  ? 'border-white/15 bg-white/8 text-white hover:bg-white/15'
                  : 'border-black/12 bg-[#F6F5F0] text-[#0E1713] hover:bg-black/8'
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
                  : 'border-black/12 bg-[#F6F5F0] text-[#5C6660] hover:bg-black/8'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Branch + Date Filter Row */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-current/8 pt-4">
          <div className="flex flex-wrap gap-1.5">
            {CLUB_BRANCHES.map((branch) => (
              <button
                key={branch.id}
                type="button"
                onClick={() => onChangeClub(branch.id)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[11.5px] font-bold transition ${
                  branch.id === clubId
                    ? 'bg-[#0E1713] text-[#C5F04A]'
                    : isNight
                      ? 'bg-white/6 text-white/75 hover:bg-white/12'
                      : 'bg-black/6 text-[#0E1713] hover:bg-black/10'
                }`}
              >
                {branch.shortName}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {dates.map((d) => (
              <button
                key={d.dateIso}
                type="button"
                onClick={() => onChangeDate(d.dateIso)}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold transition ${
                  d.dateIso === selectedDate
                    ? 'bg-[#D8572A] text-white'
                    : isNight
                      ? 'bg-white/6 text-white/70 hover:bg-white/12'
                      : 'bg-[#F6F5F0] text-[#0E1713] hover:bg-black/8'
                }`}
              >
                {d.dayName} ({d.dayNum})
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4 Live KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className={`rounded-[24px] border p-5 shadow-xs ${cardSurface}`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11.5px] font-bold uppercase tracking-wider ${mutedText}`}>
              Omzet Masuk ({formatIndonesianDate(selectedDate).split(',')[0]})
            </span>
            <Wallet className="h-4.5 w-4.5 text-[#D8572A]" />
          </div>
          <div className="font-display mt-2.5 text-[26px] font-extrabold">
            {formatRupiah(kpis.collectedRevenue)}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-amber-600">
            <TrendingUp className="h-3.5 w-3.5" />
            Piutang sisa DP: {formatRupiah(kpis.pendingDp)}
          </div>
        </div>

        <div className={`rounded-[24px] border p-5 shadow-xs ${cardSurface}`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11.5px] font-bold uppercase tracking-wider ${mutedText}`}>
              Okupansi Lapangan
            </span>
            <BarChart3 className="h-4.5 w-4.5 text-emerald-500" />
          </div>
          <div className="font-display mt-2.5 text-[26px] font-extrabold">
            {kpis.occupancyPct}%
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-current/10">
            <div
              className="h-full rounded-full bg-[#C5F04A] transition-all duration-500"
              style={{ width: `${Math.max(6, kpis.occupancyPct)}%` }}
            />
          </div>
          <p className={`mt-1.5 text-[11px] ${mutedText}`}>
            {kpis.bookedSlotHours} dari {kpis.totalSlotHours} jam terisi
          </p>
        </div>

        <div className={`rounded-[24px] border p-5 shadow-xs ${cardSurface}`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11.5px] font-bold uppercase tracking-wider ${mutedText}`}>
              Booking Aktif
            </span>
            <CalendarCheck2 className="h-4.5 w-4.5 text-sky-500" />
          </div>
          <div className="font-display mt-2.5 text-[26px] font-extrabold">
            {kpis.totalBookings} Jadwal
          </div>
          <p className={`mt-2 text-[11px] font-medium ${mutedText}`}>
            {dayBookings.filter((b) => b.paymentStatus === 'dp_paid').length} transaksi masih DP 50%
          </p>
        </div>

        <div className={`rounded-[24px] border p-5 shadow-xs ${cardSurface}`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11.5px] font-bold uppercase tracking-wider ${mutedText}`}>
              Status Check-In
            </span>
            <UserCheck className="h-4.5 w-4.5 text-[#C5F04A]" />
          </div>
          <div className="font-display mt-2.5 text-[26px] font-extrabold">
            {kpis.checkedInCount} / {kpis.totalBookings}
          </div>
          <p className={`mt-2 text-[11px] font-medium ${mutedText}`}>
            {kpis.waitingCount} grup menunggu scan QR di resepsionis
          </p>
        </div>
      </section>

      {/* Revenue Chart + Interactive Court Schedule Matrix */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 7-Day Revenue Bar Chart */}
        <div className={`rounded-[28px] border p-5 shadow-xs lg:col-span-5 ${cardSurface}`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-[17px] font-extrabold">
                Grafik Omzet 7 Hari
              </h2>
              <p className={`text-[11.5px] ${mutedText}`}>
                Update otomatis saat ada booking baru / pelunasan DP
              </p>
            </div>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10.5px] font-bold text-emerald-600">
              Live Sync
            </span>
          </div>

          <div className="mt-6 flex h-52 items-end justify-between gap-2.5 pt-4">
            {weeklySeries.map((pt) => {
              const heightPct = Math.max(10, Math.round((pt.revenue / maxWeeklyRev) * 100));
              const isToday = pt.label === 'Hari Ini';
              return (
                <div
                  key={pt.dateIso}
                  className="group flex h-full flex-1 flex-col items-center justify-end"
                >
                  <span
                    className={`mb-1.5 text-[9.5px] font-bold ${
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
                      className={`w-full max-w-[36px] rounded-t-xl transition ${
                        isToday
                          ? 'bg-[#D8572A] shadow-md'
                          : isNight
                            ? 'bg-[#C5F04A]/70 group-hover:bg-[#C5F04A]'
                            : 'bg-[#0E1713]/85 group-hover:bg-[#0E1713]'
                      }`}
                    />
                  </div>
                  <span
                    className={`mt-2 text-[10.5px] font-bold ${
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

        {/* Interactive Court Schedule Matrix (Click empty slot to block Maintenance!) */}
        <div className={`rounded-[28px] border p-5 shadow-xs lg:col-span-7 ${cardSurface}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-[17px] font-extrabold">
                Matriks Jadwal Lapangan — {formatIndonesianDate(selectedDate)}
              </h2>
              <p className={`text-[11.5px] ${mutedText}`}>
                Klik slot kosong untuk blokir/buka <strong>Maintenance</strong> (langsung mengunci slot di sisi Member!)
              </p>
            </div>
          </div>

          <div className="no-scrollbar mt-4 overflow-x-auto">
            <div className="min-w-[600px] space-y-2">
              {/* Hour header */}
              <div className="grid grid-cols-[120px_repeat(15,minmax(28px,1fr))] gap-1 text-center text-[9.5px] font-bold">
                <div className={`text-left ${mutedText}`}>Lapangan</div>
                {OPERATING_HOURS.map((h) => (
                  <div key={h} className={`font-mono-code ${mutedText}`}>
                    {String(h).padStart(2, '0')}
                  </div>
                ))}
              </div>

              {COURTS.map((court) => (
                <div
                  key={court.id}
                  className="grid grid-cols-[120px_repeat(15,minmax(28px,1fr))] items-center gap-1"
                >
                  <div className="truncate pr-2 text-[11px] font-extrabold">
                    {court.code}
                    <div className={`truncate text-[9.5px] font-medium ${mutedText}`}>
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
                            ? 'border-white/8 bg-white/4 hover:border-amber-400/50 hover:bg-amber-500/15'
                            : 'border-black/8 bg-[#F6F5F0] hover:border-amber-500/50 hover:bg-amber-500/10'
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          <div className={`mt-4 flex flex-wrap gap-4 text-[10.5px] font-semibold ${mutedText}`}>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-[#0E1713]" /> Menunggu Check-In
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-emerald-500" /> Sedang Main (Checked-In)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-zinc-500" /> Selesai
            </span>
            <span className="flex items-center gap-1.5">
              <Wrench className="h-3 w-3 text-amber-500" /> Maintenance
            </span>
          </div>
        </div>
      </section>

      {/* Live Check-In & Pelunasan DP Table */}
      <section className={`rounded-[28px] border p-5 shadow-xs ${cardSurface}`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-[18px] font-extrabold">
              Manajemen Booking, Check-In &amp; Pelunasan DP
            </h2>
            <p className={`text-[11.5px] ${mutedText}`}>
              {filteredTableBookings.length} transaksi ditampilkan untuk cabang {activeClub.shortName}
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className={`pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 ${mutedText}`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kode NSP-... atau nama tamu..."
              className={`w-full rounded-full border py-2 pr-4 pl-10 text-[12px] font-medium focus:outline-none ${
                isNight
                  ? 'border-white/15 bg-white/8 text-white placeholder-white/40 focus:border-[#C5F04A]'
                  : 'border-black/12 bg-[#F6F5F0] text-[#0E1713] placeholder-[#6B746E] focus:border-[#0E1713]'
              }`}
            />
          </div>
        </div>

        {/* Status Filter Chips */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {[
            { id: 'all' as const, label: 'Semua' },
            { id: 'confirmed' as const, label: 'Menunggu Check-In' },
            { id: 'checked_in' as const, label: 'Sedang Main' },
            { id: 'dp_pending' as const, label: 'Belum Lunas DP' },
            { id: 'completed' as const, label: 'Selesai' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold transition ${
                statusFilter === f.id
                  ? 'bg-[#0E1713] text-[#C5F04A]'
                  : isNight
                    ? 'bg-white/6 text-white/75 hover:bg-white/12'
                    : 'bg-[#F6F5F0] text-[#0E1713] hover:bg-black/8'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Bookings List */}
        <div className="mt-4 space-y-2.5">
          {filteredTableBookings.length === 0 ? (
            <div className={`rounded-2xl border border-dashed border-current/15 py-10 text-center text-[13px] ${mutedText}`}>
              Tidak ada jadwal yang cocok dengan filter pencarian.
            </div>
          ) : (
            filteredTableBookings.map((bk) => {
              const court = COURTS.find((c) => c.id === bk.courtId);
              const badge = {
                confirmed: { label: 'Menunggu Check-In', cls: 'bg-sky-500/15 text-sky-600' },
                checked_in: { label: 'Sedang Main', cls: 'bg-emerald-500/15 text-emerald-600' },
                completed: { label: 'Selesai', cls: 'bg-zinc-500/15 text-zinc-500' },
                cancelled: { label: 'Dibatalkan', cls: 'bg-rose-500/15 text-rose-600' },
              }[bk.status];

              return (
                <div
                  key={bk.id}
                  className={`flex flex-col gap-3 rounded-2xl border p-4 transition lg:flex-row lg:items-center lg:justify-between ${
                    isNight
                      ? 'border-white/10 bg-white/4'
                      : 'border-black/8 bg-[#F6F5F0]/75'
                  }`}
                >
                  <div className="flex flex-wrap items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenTicket(bk)}
                      className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#0E1713] text-[#C5F04A] hover:scale-105 transition"
                      title="Lihat QR E-Ticket"
                    >
                      <QrCode className="h-5 w-5" />
                    </button>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-code text-[12px] font-extrabold text-[#D8572A]">
                          {bk.code}
                        </span>
                        <span className="text-[13.5px] font-extrabold">
                          {bk.customerName}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badge.cls}`}>
                          {badge.label}
                        </span>
                        {bk.source === 'walk_in' && (
                          <span className="rounded-full bg-purple-500/15 px-2 py-0.5 text-[9.5px] font-bold text-purple-600">
                            Walk-In
                          </span>
                        )}
                      </div>
                      <div className={`mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] ${mutedText}`}>
                        <span className="font-semibold text-current">
                          {court?.name}
                        </span>
                        <span>{formatIndonesianDate(bk.dateIso)}</span>
                        <span className="font-mono-code flex items-center gap-1 font-bold">
                          <Clock className="h-3 w-3" />
                          {formatHourRange(bk.hours)}
                        </span>
                        <span>{bk.customerPhone}</span>
                      </div>
                    </div>
                  </div>

                  {/* Payment & Quick Operations Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-current/8 pt-3 lg:justify-end lg:border-t-0 lg:pt-0">
                    <div className="text-left lg:text-right">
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
                        <button
                          type="button"
                          onClick={() => onSettleDp(bk.id)}
                          className="cursor-pointer rounded-full bg-amber-500 px-3 py-1.5 text-[11px] font-extrabold text-white transition hover:bg-amber-600"
                        >
                          Lunasi DP
                        </button>
                      )}
                      {bk.status === 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => onCheckIn(bk.id)}
                          className="flex cursor-pointer items-center gap-1 rounded-full bg-emerald-600 px-3.5 py-1.5 text-[11px] font-extrabold text-white transition hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Check-In
                        </button>
                      )}
                      {bk.status === 'checked_in' && (
                        <button
                          type="button"
                          onClick={() => onCompleteBooking(bk.id)}
                          className="cursor-pointer rounded-full bg-[#0E1713] px-3 py-1.5 text-[11px] font-bold text-[#C5F04A]"
                        >
                          Selesai Main
                        </button>
                      )}
                      {bk.status === 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => onCancelBooking(bk.id)}
                          className="cursor-pointer rounded-full border border-rose-500/30 px-2.5 py-1.5 text-[11px] font-bold text-rose-600 hover:bg-rose-500/10"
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

      {/* QR Check-In Verification Modal */}
      <AnimatePresence>
        {qrModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQrModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[420px] rounded-[28px] bg-[#F6F5F0] p-6 text-[#0E1713] shadow-2xl"
            >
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
                Masukkan kode E-Ticket (contoh: <strong className="font-mono-code">NSP-8422</strong>) atau 4 digit Gate PIN tamu:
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

      {/* Walk-In Manual Booking Modal */}
      <AnimatePresence>
        {walkInOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWalkInOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.form
              onSubmit={handleWalkInSubmit}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[420px] rounded-[28px] bg-[#F6F5F0] p-6 text-[#0E1713] shadow-2xl"
            >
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
                className="mt-5 w-full cursor-pointer rounded-full bg-[#0E1713] py-3 text-[13px] font-extrabold text-[#C5F04A]"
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
