import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarRange,
  CheckCircle2,
  LayoutDashboard,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { BookingView } from './components/BookingView';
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
  const [adminInitialCode, setAdminInitialCode] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const isNight = theme === 'night';

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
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
    showToast(`E-Ticket ${booking.code} terbit & langsung sinkron ke Admin OS!`);
  }

  function handleOpenAdminFromTicket(code: string) {
    setActiveTicket(null);
    setAdminInitialCode(code);
    setRoleMode('admin');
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
    showToast('Booking dibatalkan & slot kembali tersedia');
  }

  function handleToggleMaintenance(courtId: string, hour: number) {
    setDb((prev) =>
      toggleMaintenanceBlock(prev, clubId, courtId, selectedDate, hour)
    );
    showToast(`Status Maintenance jam ${String(hour).padStart(2, '0')}:00 diperbarui`);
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
    showToast(`Walk-In ${booking.code} (${booking.customerName}) berhasil dicatat!`);
  }

  function handleResetDemo() {
    setDb(resetClubDb());
    showToast('Data simulasi NusaPadel dikembalikan ke kondisi awal');
  }

  const activeTicketCount = db.bookings.filter((b) => b.status !== 'cancelled').length;

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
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
        {/* Top Sticky Dual-Role Navigation Bar */}
        <header
          className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-colors ${
            isNight
              ? 'border-white/10 bg-[#090F0C]/80'
              : 'border-black/8 bg-[#F4F3EE]/82'
          }`}
        >
          <div className="mx-auto flex max-w-[1260px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            {/* Brand Logo */}
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0E1713] font-display text-[19px] font-extrabold text-[#F6F5F0] shadow-xs">
                N<span className="text-[#C5F04A]">.</span>
              </div>
              <div>
                <div className="font-display text-[18px] leading-none font-extrabold tracking-tight">
                  NusaPadel<span className="text-[#D8572A]">.</span>
                </div>
                <div
                  className={`text-[10px] font-semibold ${
                    isNight ? 'text-white/55' : 'text-[#5C6660]'
                  }`}
                >
                  Court Booking &amp; Club OS
                </div>
              </div>
            </div>

            {/* Dual-Role Switcher: Member Booking <-> Admin Club OS */}
            <div
              className={`flex items-center rounded-full border p-1 ${
                isNight
                  ? 'border-white/12 bg-white/6'
                  : 'border-black/10 bg-white/85'
              }`}
            >
              <button
                type="button"
                onClick={() => setRoleMode('member')}
                className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-extrabold transition ${
                  roleMode === 'member'
                    ? 'bg-[#0E1713] text-[#C5F04A] shadow-xs'
                    : isNight
                      ? 'text-white/75 hover:text-white'
                      : 'text-[#5C6660] hover:text-[#0E1713]'
                }`}
              >
                <CalendarRange className="h-3.5 w-3.5" />
                <span>Booking Member</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAdminInitialCode('');
                  setRoleMode('admin');
                }}
                className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-extrabold transition ${
                  roleMode === 'admin'
                    ? 'bg-[#0E1713] text-[#C5F04A] shadow-xs'
                    : isNight
                      ? 'text-white/75 hover:text-white'
                      : 'text-[#5C6660] hover:text-[#0E1713]'
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>Admin Club OS</span>
              </button>
            </div>

            {/* Right Controls: Theme Toggle + Case Study Info */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTheme((t) => (t === 'day' ? 'night' : 'day'))}
                aria-label="Ganti tema siang atau malam"
                className={`flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[11.5px] font-bold transition ${
                  isNight
                    ? 'border-white/15 bg-white/8 text-[#C5F04A] hover:bg-white/15'
                    : 'border-black/10 bg-white/85 text-[#0E1713] hover:bg-white'
                }`}
              >
                {isNight ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">
                  {isNight ? 'Daylight' : 'Night Match'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setCaseStudyOpen(true)}
                className={`flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[11.5px] font-bold transition ${
                  isNight
                    ? 'border-[#C5F04A]/35 bg-[#C5F04A]/12 text-[#C5F04A] hover:bg-[#C5F04A]/20'
                    : 'border-[#0E1713]/15 bg-[#0E1713] text-white hover:bg-[#192822]'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 text-[#C5F04A]" />
                <span>Info &amp; Kontak</span>
              </button>
            </div>
          </div>
        </header>

        {/* Active View */}
        <main className="px-4 pt-6 sm:px-6">
          <AnimatePresence mode="wait">
            {roleMode === 'member' ? (
              <motion.div
                key="member-view"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                <BookingView
                  db={db}
                  theme={theme}
                  clubId={clubId}
                  onChangeClub={setClubId}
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
                initial={{ opacity: 0, y: 12 }}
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

        {/* Floating Live Toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.95 }}
              className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#C5F04A]/35 bg-[#0E1713] px-4 py-2.5 text-[12px] font-bold text-[#F6F5F0] shadow-2xl lg:bottom-6"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C5F04A]" />
              <span className="whitespace-nowrap">{toast}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default App;
