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

  if (!booking) return null;

  const club = CLUB_BRANCHES.find((c) => c.id === booking.clubId);
  const court = COURTS.find((c) => c.id === booking.courtId);
  const addons = EQUIPMENT_ADDONS.filter((a) => booking.addonIds.includes(a.id));
  const perPlayer = Math.ceil(booking.totalAmount / Math.max(1, booking.playerCount));

  function handleCopy() {
    if (!booking) return;
    navigator.clipboard?.writeText(booking.code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 18 }}
          transition={{ type: 'spring', stiffness: 300, damping: 26 }}
          onClick={(e) => e.stopPropagation()}
          className="relative max-h-[92vh] w-full max-w-[430px] overflow-y-auto no-scrollbar rounded-[32px] bg-[#F6F5F0] text-[#0E1713] shadow-2xl"
        >
          {/* Top Dark Header */}
          <div className="relative overflow-hidden bg-[#0E1713] px-6 pt-6 pb-7 text-[#F6F5F0]">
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

            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#C5F04A]/15 px-3 py-1 text-[11px] font-bold text-[#C5F04A]">
              <ShieldCheck className="h-3.5 w-3.5" />
              E-Ticket Terkonfirmasi
            </div>

            <h3 className="font-display mt-3 text-[24px] leading-tight font-extrabold">
              {court?.name ?? 'Lapangan Padel'}
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-white/70">
              <MapPin className="h-3.5 w-3.5 text-[#C5F04A]" />
              {club?.name}
            </p>

            {/* Date & Time Highlight */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-white/10 bg-white/6 px-3.5 py-2.5">
                <div className="flex items-center gap-1.5 text-[10.5px] text-white/60">
                  <CalendarDays className="h-3.5 w-3.5 text-[#C5F04A]" />
                  Tanggal Main
                </div>
                <div className="mt-1 text-[13px] font-bold">
                  {formatIndonesianDate(booking.dateIso)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/6 px-3.5 py-2.5">
                <div className="flex items-center gap-1.5 text-[10.5px] text-white/60">
                  <Clock className="h-3.5 w-3.5 text-[#C5F04A]" />
                  Slot ({booking.hours.length} Jam)
                </div>
                <div className="font-mono-code mt-1 text-[13px] font-bold text-[#C5F04A]">
                  {formatHourRange(booking.hours)}
                </div>
              </div>
            </div>
          </div>

          {/* Perforated Ticket Cutout Divider */}
          <div className="relative flex items-center justify-between bg-[#F6F5F0]">
            <div className="-ml-3.5 h-7 w-7 rounded-full bg-black/65" />
            <div className="mx-2 flex-1 border-t-2 border-dashed border-black/15" />
            <div className="-mr-3.5 h-7 w-7 rounded-full bg-black/65" />
          </div>

          {/* QR Code & Gate PIN Section */}
          <div className="px-6 pt-3 pb-6">
            <div className="flex flex-col items-center rounded-[24px] border border-black/8 bg-white p-5 shadow-xs">
              <QrCodeSvg value={`NUSAPADEL|${booking.code}|${booking.gatePin}`} size={168} />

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
            </div>

            {/* Guest & Payment Summary */}
            <div className="mt-4 space-y-2 rounded-2xl border border-black/8 bg-white/80 p-4 text-[12px]">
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
                  {booking.paymentStatus === 'paid_full' ? 'Lunas 100%' : 'DP 50% Terbayar'}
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
                <div className="flex justify-between gap-2 pt-1 border-t border-black/6">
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
              className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0E1713] py-3.5 text-[13px] font-bold text-[#C5F04A] shadow-md transition hover:bg-[#182620]"
            >
              <span>Verifikasi &amp; Check-In di Admin Club OS</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
