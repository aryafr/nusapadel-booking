import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  Copy,
  KeyRound,
  MapPin,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  CLUB_BRANCHES,
  COURTS,
  EQUIPMENT_ADDONS,
  formatHourRange,
  formatIndonesianDate,
  formatRupiah,
} from '../data/clubs';
import type { BookingRecord } from '../types/booking';
import { QrCodeSvg } from './QrCodeSvg';

interface ETicketModalProps {
  booking: BookingRecord | null;
  onClose: () => void;
  onOpenAdminCheckIn: (bookingCode: string) => void;
}

export function ETicketModal({
  booking,
  onClose,
  onOpenAdminCheckIn,
}: ETicketModalProps) {
  const [copied, setCopied] = useState(false);

  const club = booking ? CLUB_BRANCHES.find((c) => c.id === booking.clubId) : undefined;
  const court = booking ? COURTS.find((c) => c.id === booking.courtId) : undefined;
  const addons = booking
    ? EQUIPMENT_ADDONS.filter((a) => booking.addonIds.includes(a.id))
    : [];
  const perPlayer = booking
    ? Math.ceil(booking.totalAmount / Math.max(1, booking.playerCount))
    : 0;

  function handleCopy() {
    if (!booking) return;
    navigator.clipboard?.writeText(booking.code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <AnimatePresence>
      {booking && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-md sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 36 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 24 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="no-scrollbar relative max-h-[92dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[32px] bg-[#F6F5F0] text-[#0E1713] shadow-2xl sm:rounded-[32px]"
          >
            {/* Top Dark Header with Holographic Boarding-Pass Shimmer */}
            <div className="relative overflow-hidden bg-[#0E1713] px-5 pt-3.5 pb-6 text-[#F6F5F0] sm:px-6 sm:pt-6 sm:pb-7">
              <div key={booking.code} className="ticket-shimmer-beam" aria-hidden="true" />
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20 sm:hidden" />

              <div
                className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full opacity-35 blur-2xl"
                style={{ background: '#C5F04A' }}
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup tiket"
                className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#C5F04A]/15 px-3 py-1 text-[10.5px] font-bold text-[#C5F04A] sm:text-[11px]">
                <ShieldCheck className="h-3.5 w-3.5" />
                E-Ticket Terkonfirmasi
              </div>

              <h3 className="font-display mt-2.5 text-[22px] leading-tight font-extrabold sm:mt-3 sm:text-[24px]">
                {court?.name ?? 'Lapangan Padel'}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-[12px] text-white/70 sm:text-[12.5px]">
                <MapPin className="h-3.5 w-3.5 text-[#C5F04A]" />
                {club?.name}
              </p>

              {/* Date & Time Highlight */}
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl border border-white/10 bg-white/6 px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5 text-[10px] text-white/60 sm:text-[10.5px]">
                    <CalendarDays className="h-3.5 w-3.5 text-[#C5F04A]" />
                    Tanggal Main
                  </div>
                  <div className="mt-1 text-[12.5px] font-bold sm:text-[13px]">
                    {formatIndonesianDate(booking.dateIso)}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/6 px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5 text-[10px] text-white/60 sm:text-[10.5px]">
                    <Clock className="h-3.5 w-3.5 text-[#C5F04A]" />
                    Slot ({booking.hours.length} Jam)
                  </div>
                  <div className="font-mono-code mt-1 text-[12.5px] font-bold text-[#C5F04A] sm:text-[13px]">
                    {formatHourRange(booking.hours)}
                  </div>
                </div>
              </div>
            </div>

            {/* Perforated Ticket Cutout Divider */}
            <div className="relative flex items-center justify-between bg-[#F6F5F0]">
              <div className="-ml-3.5 h-7 w-7 rounded-full bg-[#1C211E]" />
              <div className="mx-2 flex-1 border-t-2 border-dashed border-black/15" />
              <div className="-mr-3.5 h-7 w-7 rounded-full bg-[#1C211E]" />
            </div>

            {/* QR Code & Gate PIN Section */}
            <div className="safe-bottom px-5 pt-3 pb-6 sm:px-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.93, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: 0.08, type: 'spring', stiffness: 280, damping: 24 }}
                className="flex flex-col items-center rounded-[24px] border border-black/8 bg-white p-4 shadow-xs sm:p-5"
              >
                <QrCodeSvg
                  value={`NUSAPADEL|${booking.code}|${booking.gatePin}`}
                  size={156}
                />

                <div className="mt-3.5 flex items-center gap-2">
                  <span className="font-mono-code rounded-full bg-[#0E1713] px-3.5 py-1 text-[13px] font-bold tracking-wider text-[#C5F04A]">
                    {booking.code}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="flex cursor-pointer items-center gap-1 rounded-full border border-black/10 px-2.5 py-1 text-[11px] font-semibold text-[#0E1713] transition hover:bg-black/5"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" />
                        Disalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Salin
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-3 flex w-full items-center justify-between rounded-xl bg-[#F6F5F0] px-3.5 py-2 text-[11.5px]">
                  <span className="flex items-center gap-1.5 font-medium text-[#5A635E]">
                    <KeyRound className="h-3.5 w-3.5 text-[#D8572A]" />
                    Smart Gate PIN
                  </span>
                  <span className="font-mono-code text-[14px] font-extrabold tracking-widest text-[#0E1713]">
                    {booking.gatePin}
                  </span>
                </div>
                <p className="mt-2 text-center text-[11px] text-[#646D68]">
                  Tunjukkan QR ini di meja resepsionis untuk Check-In instan
                </p>
              </motion.div>

              {/* Guest & Payment Summary */}
              <div className="mt-4 space-y-2 rounded-2xl border border-black/8 bg-white/85 p-4 text-[12px]">
                <div className="flex justify-between">
                  <span className="text-[#646D68]">Pemesan</span>
                  <span className="font-bold text-[#0E1713]">{booking.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#646D68]">Status Pembayaran</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                      booking.paymentStatus === 'paid_full'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {booking.paymentStatus === 'paid_full'
                      ? 'Lunas 100%'
                      : 'DP 50% Terbayar'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#646D68]">Sudah Dibayar</span>
                  <span className="font-extrabold text-[#0E1713]">
                    {formatRupiah(booking.paidAmount)}
                  </span>
                </div>
                {booking.remainingAmount > 0 && (
                  <div className="flex justify-between text-[#D8572A]">
                    <span className="font-semibold">Sisa Pelunasan di Lokasi</span>
                    <span className="font-extrabold">
                      {formatRupiah(booking.remainingAmount)}
                    </span>
                  </div>
                )}
                {addons.length > 0 && (
                  <div className="flex justify-between gap-2 border-t border-black/6 pt-1.5">
                    <span className="text-[#646D68]">Add-on</span>
                    <span className="text-right font-semibold text-[#0E1713]">
                      {addons.map((a) => a.name).join(', ')}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-black/6 pt-2 text-[11.5px]">
                  <span className="flex items-center gap-1 text-[#646D68]">
                    <Users className="h-3.5 w-3.5" />
                    Patungan ({booking.playerCount} pemain)
                  </span>
                  <span className="font-bold text-[#0E1713]">
                    {formatRupiah(perPlayer)} / orang
                  </span>
                </div>
              </div>

              {/* Dual-Role Demo Shortcut to Admin Dashboard */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => onOpenAdminCheckIn(booking.code)}
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0E1713] py-3.5 text-[12.5px] font-bold text-[#C5F04A] shadow-md transition hover:bg-[#182620] sm:text-[13px]"
              >
                <span>Verifikasi &amp; Check-In di Admin Club OS</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
