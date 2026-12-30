import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, Clock, MapPin, QrCode, Ticket, X } from 'lucide-react';
import {
  CLUB_BRANCHES,
  COURTS,
  formatHourRange,
  formatIndonesianDate,
  formatRupiah,
} from '../data/clubs';
import type { BookingRecord } from '../types/booking';

interface MyTicketsDrawerProps {
  open: boolean;
  bookings: BookingRecord[];
  onClose: () => void;
  onSelectTicket: (booking: BookingRecord) => void;
}

export function MyTicketsDrawer({
  open,
  bookings,
  onClose,
  onSelectTicket,
}: MyTicketsDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-sm sm:items-stretch sm:justify-end"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 36, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 310, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88dvh] w-full flex-col rounded-t-[30px] bg-[#F6F5F0] text-[#0E1713] shadow-2xl sm:h-full sm:max-h-none sm:max-w-[420px] sm:rounded-none"
          >
            <div className="shrink-0 border-b border-black/8 px-5 pt-3 pb-4 sm:px-6 sm:py-5">
              <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-black/15 sm:hidden" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0E1713] text-[#C5F04A]">
                    <Ticket className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-[17.5px] font-extrabold sm:text-[18px]">
                      Tiket &amp; Jadwal Saya
                    </h3>
                    <p className="text-[11.5px] text-[#5C6660]">
                      {bookings.filter((b) => b.status !== 'cancelled').length} reservasi aktif &amp; riwayat
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup daftar tiket"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/6 hover:bg-black/12"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="no-scrollbar safe-bottom flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
              {bookings.map((bk) => {
                const court = COURTS.find((c) => c.id === bk.courtId);
                const club = CLUB_BRANCHES.find((c) => c.id === bk.clubId);
                const statusBadge = {
                  confirmed: { label: 'Tunggu Check-In', cls: 'bg-sky-100 text-sky-800' },
                  checked_in: { label: 'Sedang Main', cls: 'bg-emerald-100 text-emerald-800' },
                  completed: { label: 'Selesai', cls: 'bg-zinc-200 text-zinc-700' },
                  cancelled: { label: 'Dibatalkan', cls: 'bg-rose-100 text-rose-700' },
                }[bk.status];

                return (
                  <div
                    key={bk.id}
                    className="rounded-[22px] border border-black/8 bg-white p-4 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-mono-code text-[11px] font-bold text-[#D8572A]">
                          {bk.code}
                        </span>
                        <h4 className="font-display truncate text-[15.5px] font-extrabold text-[#0E1713]">
                          {court?.name}
                        </h4>
                        <p className="flex items-center gap-1 truncate text-[11.5px] text-[#5C6660]">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span className="truncate">
                            {club?.shortName} • {bk.customerName}
                          </span>
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${statusBadge.cls}`}
                      >
                        {statusBadge.label}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-[11.5px] text-[#454F4A]">
                      <span className="flex items-center gap-1 font-medium">
                        <CalendarDays className="h-3.5 w-3.5 text-[#D8572A]" />
                        {formatIndonesianDate(bk.dateIso)}
                      </span>
                      <span className="font-mono-code flex items-center gap-1 font-bold text-[#0E1713]">
                        <Clock className="h-3.5 w-3.5 text-[#0E1713]" />
                        {formatHourRange(bk.hours)}
                      </span>
                    </div>

                    <div className="mt-3.5 flex items-center justify-between border-t border-black/6 pt-3">
                      <div>
                        <span className="text-[10.5px] text-[#5C6660]">
                          {bk.paymentStatus === 'paid_full' ? 'Lunas' : 'DP 50%'}
                        </span>
                        <div className="text-[13.5px] font-extrabold text-[#0E1713]">
                          {formatRupiah(bk.paidAmount)}
                        </div>
                      </div>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => onSelectTicket(bk)}
                        className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0E1713] px-3.5 py-2 text-[11.5px] font-bold text-[#C5F04A] transition hover:bg-[#192822]"
                      >
                        <QrCode className="h-3.5 w-3.5" />
                        Buka QR E-Ticket
                      </motion.button>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
