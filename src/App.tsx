import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarRange,
  CheckCircle2,
  LayoutDashboard,
  Moon,
  Sparkles,
  Sun,
  Ticket,
} from 'lucide-react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { BookingView } from './components/BookingView';
import { BranchPickerSheet } from './components/BranchPickerSheet';
import { CaseStudyDrawer } from './components/CaseStudyDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ETicketModal } from './components/ETicketModal';
import { MyTicketsDrawer } from './components/MyTicketsDrawer';
import { getDateIsoOffset } from './data/clubs';
import {
  createBookingRecord,
  loadClubDb,
  resetClubDb,
  settleBookingBalance,
  toggleMaintenanceBlock,
  updateBookingStatus,
  type ClubDatabase,
} from './lib/bookingStore';
import type {
  AppRoleMode,
  BookingRecord,
  PaymentMethod,
  PaymentType,
  ThemeMode,
} from './types/booking';

export function App() {
  const [db, setDb] = useState<ClubDatabase>(() => loadClubDb());
  const [roleMode, setRoleMode] = useState<AppRoleMode>('member');
  const [theme, setTheme] = useState<ThemeMode>('day');
  const [clubId, setClubId] = useState<string>('kemang');
  const [selectedDate, setSelectedDate] = useState<string>(() => getDateIsoOffset(0));

  const [checkoutDraft, setCheckoutDraft] = useState<{
    courtId: string;
    hours: number[];
    addonIds: string[];
  } | null>(null);
  const [activeTicket, setActiveTicket] = useState<BookingRecord | null>(null);
  const [ticketsDrawerOpen, setTicketsDrawerOpen] = useState(false);
  const [caseStudyOpen, setCaseStudyOpen] = useState(false);
  const [branchSheetOpen, setBranchSheetOpen] = useState(false);
  const [adminInitialCode, setAdminInitialCode] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  // Live Cross-Role Sync Notification Indicators
  const [adminUnreadCount, setAdminUnreadCount] = useState(0);
  const [memberSyncAlert, setMemberSyncAlert] = useState(false);

  const isNight = theme === 'night';

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }

  function switchToMember() {
    setRoleMode('member');
    setMemberSyncAlert(false);
  }

  function switchToAdmin(initialCode = '') {
    setAdminInitialCode(initialCode);
    setRoleMode('admin');
    setAdminUnreadCount(0);
  }

  function handleConfirmCheckout(payload: {
    customerName: string;
    customerPhone: string;
    playerCount: number;
    paymentType: PaymentType;
    paymentMethod: PaymentMethod;
    voucherCode?: string;
    notes?: string;
  }) {
    if (!checkoutDraft) return;
    const { db: nextDb, booking } = createBookingRecord(db, {
      clubId,
      courtId: checkoutDraft.courtId,
      dateIso: selectedDate,
      hours: checkoutDraft.hours,
      addonIds: checkoutDraft.addonIds,
      ...payload,
      source: 'online',
    });
    setDb(nextDb);
    setCheckoutDraft(null);
    setActiveTicket(booking);
    setAdminUnreadCount((c) => c + 1);
    showToast(`E-Ticket ${booking.code} terbit & sinkron ke Admin OS!`);
  }

  function handleOpenAdminFromTicket(code: string) {
    setActiveTicket(null);
    switchToAdmin(code);
    showToast(`Menampilkan booking ${code} di Admin Club OS`);
  }

  function handleCheckIn(bookingId: string) {
    setDb((prev) => updateBookingStatus(prev, bookingId, 'checked_in'));
    showToast('Tamu berhasil Check-In — status lapangan: Sedang Main ✓');
  }

  function handleSettleDp(bookingId: string) {
    setDb((prev) => settleBookingBalance(prev, bookingId));
    showToast('Sisa DP 50% lunas — Omzet Hari Ini langsung diperbarui!');
  }

  function handleComplete(bookingId: string) {
    setDb((prev) => updateBookingStatus(prev, bookingId, 'completed'));
    showToast('Sesi main ditandai Selesai');
  }

  function handleCancel(bookingId: string) {
    setDb((prev) => updateBookingStatus(prev, bookingId, 'cancelled'));
    setMemberSyncAlert(true);
    showToast('Booking dibatalkan & slot kembali tersedia');
  }

  function handleToggleMaintenance(courtId: string, hour: number) {
    setDb((prev) =>
      toggleMaintenanceBlock(prev, clubId, courtId, selectedDate, hour)
    );
    setMemberSyncAlert(true);
    showToast(`Status Maintenance jam ${String(hour).padStart(2, '0')}:00 disinkronkan ke Member`);
  }

  function handleCreateWalkIn(payload: {
    courtId: string;
    hour: number;
    customerName: string;
    customerPhone: string;
  }) {
    const { db: nextDb, booking } = createBookingRecord(db, {
      clubId,
      courtId: payload.courtId,
      dateIso: selectedDate,
      hours: [payload.hour],
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      playerCount: 4,
      addonIds: [],
      paymentType: 'full',
      paymentMethod: 'qris',
      source: 'walk_in',
    });
    setDb(nextDb);
    setMemberSyncAlert(true);
    showToast(`Walk-In ${booking.code} (${booking.customerName}) dicatat!`);
  }

  function handleResetDemo() {
    setDb(resetClubDb());
    setAdminUnreadCount(0);
    setMemberSyncAlert(false);
    showToast('Data simulasi NusaPadel dikembalikan ke awal');
  }

  const activeTicketCount = db.bookings.filter((b) => b.status !== 'cancelled').length;

  return (
    <div
      className={`min-h-screen transition-colors duration-400 ${
        isNight
          ? 'court-backdrop-night text-[#F6F5F0]'
          : 'court-backdrop-day text-[#0E1713]'
      }`}
    >
      <div
        className={`min-h-screen ${
          isNight ? 'court-grid-pattern-dark' : 'court-grid-pattern'
        }`}
      >
        {/* Top Sticky LokaRasa-Grade Frosted Glass Header */}
        <header
          className={`sticky top-0 z-40 transition-colors ${
            isNight ? 'glass-header-night' : 'glass-header-day'
          }`}
        >
          <div className="mx-auto max-w-[1260px] px-3.5 sm:px-6">
            {/* Row 1: Brand | Desktop Role Switcher (Dead-Center) | Compact Glass Utility Pills */}
            <div className="flex h-[54px] items-center justify-between gap-2 sm:h-[64px] lg:grid lg:grid-cols-[1fr_auto_1fr]">
              {/* Brand Mark */}
              <div className="flex items-center gap-2.5 lg:justify-self-start">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[11px] bg-[#0E1713] font-display text-[17px] font-extrabold text-[#F6F5F0] shadow-[0_6px_16px_-4px_rgba(14,23,19,0.45)] sm:h-9 sm:w-9 sm:rounded-xl sm:text-[19px]">
                  N<span className="text-[#C5F04A]">.</span>
                </div>
                <div className="leading-none">
                  <div className="font-display text-[16.5px] font-extrabold tracking-tight sm:text-[18.5px]">
                    NusaPadel<span className="text-[#D8572A]">.</span>
                  </div>
                  <div
                    className={`mt-0.5 text-[9.5px] font-semibold tracking-wide sm:text-[10px] ${
                      isNight ? 'text-white/55' : 'text-[#5C6660]'
                    }`}
                  >
                    Court Booking &amp; Club OS
                  </div>
                </div>
              </div>

              {/* Desktop Centered Dual-Role Spring Pill */}
              <div
                className={`hidden items-center gap-1 rounded-full p-1 lg:flex lg:justify-self-center ${
                  isNight ? 'glass-pill-night' : 'glass-pill-day'
                }`}
              >
                <button
                  type="button"
                  onClick={switchToMember}
                  className={`relative flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-[12px] font-extrabold transition-colors ${
                    roleMode === 'member'
                      ? 'text-[#C5F04A]'
                      : isNight
                        ? 'text-white/75 hover:text-white'
                        : 'text-[#5C6660] hover:text-[#0E1713]'
                  }`}
                >
                  {roleMode === 'member' && (
                    <motion.span
                      layoutId="desktop-role-pill"
                      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                      className="absolute inset-0 rounded-full bg-[#0E1713] shadow-[0_6px_16px_-4px_rgba(14,23,19,0.45)]"
                    />
                  )}
                  <CalendarRange className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">Booking Member</span>
                  {memberSyncAlert && roleMode !== 'member' && (
                    <span className="relative z-10 flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D8572A] opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-[#D8572A]" />
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => switchToAdmin('')}
                  className={`relative flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-[12px] font-extrabold transition-colors ${
                    roleMode === 'admin'
                      ? 'text-[#C5F04A]'
                      : isNight
                        ? 'text-white/75 hover:text-white'
                        : 'text-[#5C6660] hover:text-[#0E1713]'
                  }`}
                >
                  {roleMode === 'admin' && (
                    <motion.span
                      layoutId="desktop-role-pill"
                      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                      className="absolute inset-0 rounded-full bg-[#0E1713] shadow-[0_6px_16px_-4px_rgba(14,23,19,0.45)]"
                    />
                  )}
                  <LayoutDashboard className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">Admin Club OS</span>
                  {adminUnreadCount > 0 && roleMode !== 'admin' && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="relative z-10 flex items-center gap-1 rounded-full bg-[#D8572A] px-1.5 py-0.5 text-[9.5px] leading-none font-extrabold text-white shadow-xs"
                    >
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#C5F04A]" />
                      +{adminUnreadCount}
                    </motion.span>
                  )}
                </button>
              </div>

              {/* Right Utility Pills */}
              <div className="flex items-center gap-1.5 sm:gap-2 lg:justify-self-end">
                {/* Quick My Tickets Pill */}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.93 }}
                  onClick={() => setTicketsDrawerOpen(true)}
                  aria-label="Buka tiket saya"
                  className={`relative flex h-8.5 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[11px] font-bold transition sm:h-9 sm:px-3.5 sm:text-[11.5px] ${
                    isNight
                      ? 'glass-pill-night text-white hover:bg-white/14'
                      : 'glass-pill-day text-[#0E1713] hover:bg-white'
                  }`}
                >
                  <Ticket className="h-3.5 w-3.5 text-[#D8572A]" />
                  <span className="hidden sm:inline">Tiket</span>
                  <span className="flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#D8572A] px-1 text-[9.5px] font-extrabold text-white">
                    {activeTicketCount}
                  </span>
                </motion.button>

                {/* Theme Toggle */}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={() => setTheme((t) => (t === 'day' ? 'night' : 'day'))}
                  aria-label="Ganti tema siang atau malam"
                  className={`flex h-8.5 w-8.5 cursor-pointer items-center justify-center gap-1.5 rounded-full text-[11.5px] font-bold transition sm:h-9 sm:w-auto sm:px-3.5 ${
                    isNight
                      ? 'glass-pill-night text-[#C5F04A] hover:bg-white/14'
                      : 'glass-pill-day text-[#0E1713] hover:bg-white'
                  }`}
                >
                  {isNight ? (
                    <Sun className="h-3.5 w-3.5" />
                  ) : (
                    <Moon className="h-3.5 w-3.5" />
                  )}
                  <span className="hidden md:inline">
                    {isNight ? 'Daylight' : 'Night Match'}
                  </span>
                </motion.button>

                {/* Case Study / Info */}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.93 }}
                  onClick={() => setCaseStudyOpen(true)}
                  aria-label="Buka info case study dan kontak"
                  className={`flex h-8.5 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[11px] font-extrabold transition sm:h-9 sm:px-3.5 sm:text-[11.5px] ${
                    isNight
                      ? 'border border-[#C5F04A]/35 bg-[#C5F04A]/15 text-[#C5F04A] hover:bg-[#C5F04A]/25'
                      : 'bg-[#0E1713] text-[#F6F5F0] shadow-[0_6px_16px_-4px_rgba(14,23,19,0.4)] hover:bg-[#192822]'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#C5F04A]" />
                  <span className="hidden sm:inline">Info &amp; Kontak</span>
                  <span className="sm:hidden">Info</span>
                </motion.button>
              </div>
            </div>

            {/* Row 2 (Mobile & Tablet Only): Full-Width Frosted Segmented Role Rail */}
            <div className="pb-2.5 lg:hidden">
              <div
                className={`grid grid-cols-2 gap-1 rounded-[15px] p-1 ${
                  isNight ? 'glass-pill-night' : 'glass-pill-day'
                }`}
              >
                <button
                  type="button"
                  onClick={switchToMember}
                  className={`relative flex cursor-pointer items-center justify-center gap-1.5 rounded-[11px] py-1.5 text-[11.5px] font-extrabold transition-colors ${
                    roleMode === 'member'
                      ? 'text-[#C5F04A]'
                      : isNight
                        ? 'text-white/70'
                        : 'text-[#5C6660]'
                  }`}
                >
                  {roleMode === 'member' && (
                    <motion.span
                      layoutId="mobile-role-pill"
                      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                      className="absolute inset-0 rounded-[11px] bg-[#0E1713] shadow-[0_6px_14px_-4px_rgba(14,23,19,0.48)]"
                    />
                  )}
                  <CalendarRange className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">Booking Member</span>
                  {memberSyncAlert && roleMode !== 'member' && (
                    <span className="relative z-10 flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D8572A] opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-[#D8572A]" />
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => switchToAdmin('')}
                  className={`relative flex cursor-pointer items-center justify-center gap-1.5 rounded-[11px] py-1.5 text-[11.5px] font-extrabold transition-colors ${
                    roleMode === 'admin'
                      ? 'text-[#C5F04A]'
                      : isNight
                        ? 'text-white/70'
                        : 'text-[#5C6660]'
                  }`}
                >
                  {roleMode === 'admin' && (
                    <motion.span
                      layoutId="mobile-role-pill"
                      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                      className="absolute inset-0 rounded-[11px] bg-[#0E1713] shadow-[0_6px_14px_-4px_rgba(14,23,19,0.48)]"
                    />
                  )}
                  <LayoutDashboard className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">Admin Club OS</span>
                  {adminUnreadCount > 0 && roleMode !== 'admin' && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="relative z-10 flex items-center gap-1 rounded-full bg-[#D8572A] px-1.5 py-0.5 text-[9px] leading-none font-extrabold text-white"
                    >
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#C5F04A]" />
                      +{adminUnreadCount}
                    </motion.span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Active View */}
        <main className="px-3.5 pt-3.5 sm:px-6 sm:pt-6">
          <AnimatePresence mode="wait">
            {roleMode === 'member' ? (
              <motion.div
                key="member-view"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                <BookingView
                  db={db}
                  theme={theme}
                  clubId={clubId}
                  onChangeClub={setClubId}
                  onOpenBranchPicker={() => setBranchSheetOpen(true)}
                  selectedDate={selectedDate}
                  onChangeDate={setSelectedDate}
                  onOpenCheckout={(sel) => setCheckoutDraft(sel)}
                  onOpenMyTickets={() => setTicketsDrawerOpen(true)}
                  activeTicketCount={activeTicketCount}
                />
              </motion.div>
            ) : (
              <motion.div
                key="admin-view"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                <AdminDashboardView
                  key={`${adminInitialCode}-${clubId}`}
                  db={db}
                  theme={theme}
                  clubId={clubId}
                  onChangeClub={setClubId}
                  selectedDate={selectedDate}
                  onChangeDate={setSelectedDate}
                  initialSearchCode={adminInitialCode}
                  onCheckIn={handleCheckIn}
                  onSettleDp={handleSettleDp}
                  onCompleteBooking={handleComplete}
                  onCancelBooking={handleCancel}
                  onToggleMaintenance={handleToggleMaintenance}
                  onCreateWalkIn={handleCreateWalkIn}
                  onOpenTicket={(bk) => setActiveTicket(bk)}
                  onResetDemo={handleResetDemo}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Modals & Drawers */}
        <BranchPickerSheet
          open={branchSheetOpen}
          selectedClubId={clubId}
          onSelect={(nextId) => {
            setClubId(nextId);
            showToast('Cabang klub diperbarui — jadwal slot sinkron!');
          }}
          onClose={() => setBranchSheetOpen(false)}
        />

        <CheckoutModal
          open={Boolean(checkoutDraft)}
          clubId={clubId}
          courtId={checkoutDraft?.courtId ?? 'court-panoramic'}
          dateIso={selectedDate}
          hours={checkoutDraft?.hours ?? []}
          addonIds={checkoutDraft?.addonIds ?? []}
          memberBalance={db.memberBalance}
          onClose={() => setCheckoutDraft(null)}
          onConfirm={handleConfirmCheckout}
        />

        <ETicketModal
          booking={activeTicket}
          onClose={() => setActiveTicket(null)}
          onOpenAdminCheckIn={handleOpenAdminFromTicket}
        />

        <MyTicketsDrawer
          open={ticketsDrawerOpen}
          bookings={db.bookings}
          onClose={() => setTicketsDrawerOpen(false)}
          onSelectTicket={(bk) => {
            setTicketsDrawerOpen(false);
            setActiveTicket(bk);
          }}
        />

        <CaseStudyDrawer
          open={caseStudyOpen}
          onClose={() => setCaseStudyOpen(false)}
        />

        {/* Floating Live Toast (Mobile-safe max-width, floats cleanly above bottom dock) */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.94 }}
              className="fixed bottom-24 left-1/2 z-50 flex max-w-[calc(100vw-28px)] -translate-x-1/2 items-center gap-2 rounded-2xl border border-[#C5F04A]/35 bg-[#0E1713]/95 px-4 py-2.5 text-[11.5px] font-bold text-[#F6F5F0] shadow-2xl backdrop-blur-xl sm:rounded-full sm:text-[12px] lg:bottom-6"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C5F04A]" />
              <span className="leading-snug">{toast}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default App;
