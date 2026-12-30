import { AnimatePresence, motion } from 'framer-motion';
import { Check, Flame, ShieldCheck, Sparkles, Users, X } from 'lucide-react';
import { formatRupiah } from '../data/clubs';
import type { CourtItem } from '../types/booking';

interface CourtDetailSheetProps {
  court: CourtItem | null;
  availableSlotCount: number;
  isSelected: boolean;
  onSelectCourt: (courtId: string) => void;
  onClose: () => void;
}

export function CourtDetailSheet({
  court,
  availableSlotCount,
  isSelected,
  onSelectCourt,
  onClose,
}: CourtDetailSheetProps) {
  return (
    <AnimatePresence>
      {court && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ y: 48, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 36, opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 300, damping: 27 }}
            onClick={(e) => e.stopPropagation()}
            className="no-scrollbar safe-bottom relative max-h-[90dvh] w-full max-w-[460px] overflow-y-auto rounded-t-[32px] bg-[#F6F5F0] text-[#0E1713] shadow-2xl sm:rounded-[32px]"
          >
            {/* Large Hero Photo */}
            <div className="relative h-56 w-full overflow-hidden sm:h-60">
              <img
                src={court.image}
                alt={court.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E1713]/85 via-[#0E1713]/20 to-black/20" />

              <div className="absolute top-3 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-white/45 sm:hidden" />

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup detail lapangan"
                className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:bg-black/65"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="absolute bottom-4 left-5 right-5 text-white">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-[#C5F04A] px-2.5 py-0.5 text-[10px] font-extrabold text-[#0E1713]">
                    {court.tag}
                  </span>
                  <span className="font-mono-code rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-md">
                    {court.code}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C5F04A]" />
                    {availableSlotCount} slot tersedia
                  </span>
                </div>
                <h3 className="font-display mt-2 text-[23px] leading-tight font-extrabold">
                  {court.name}
                </h3>
              </div>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-6">
              <p className="text-[13px] leading-relaxed text-[#3B4640]">
                {court.description}
              </p>

              {/* Specs Chips */}
              <div className="mt-4 grid grid-cols-3 gap-2">
                <div className="rounded-2xl border border-black/8 bg-white p-3 text-center">
                  <Sparkles className="mx-auto h-4 w-4 text-[#D8572A]" />
                  <div className="mt-1 text-[10px] font-semibold text-[#5C6660]">
                    Tipe Arena
                  </div>
                  <div className="mt-0.5 text-[11.5px] font-extrabold">
                    {court.environment}
                  </div>
                </div>
                <div className="rounded-2xl border border-black/8 bg-white p-3 text-center">
                  <ShieldCheck className="mx-auto h-4 w-4 text-emerald-600" />
                  <div className="mt-1 text-[10px] font-semibold text-[#5C6660]">
                    Permukaan
                  </div>
                  <div className="mt-0.5 truncate text-[11.5px] font-extrabold">
                    {court.surface.split(' ').slice(0, 2).join(' ')}
                  </div>
                </div>
                <div className="rounded-2xl border border-black/8 bg-white p-3 text-center">
                  <Users className="mx-auto h-4 w-4 text-[#0E1713]" />
                  <div className="mt-1 text-[10px] font-semibold text-[#5C6660]">
                    Kapasitas
                  </div>
                  <div className="mt-0.5 text-[11.5px] font-extrabold">
                    Maks {court.maxPlayers} org
                  </div>
                </div>
              </div>

              {/* Rate Comparison */}
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl border border-black/8 bg-white p-3.5">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#5C6660]">
                    Off-Peak (07–16)
                  </div>
                  <div className="font-display mt-1 text-[18px] font-extrabold text-[#0E1713]">
                    {formatRupiah(court.offPeakPrice)}
                  </div>
                  <div className="text-[10.5px] text-[#5C6660]">per jam • santai</div>
                </div>
                <div className="rounded-2xl border border-[#D8572A]/25 bg-[#D8572A]/8 p-3.5">
                  <div className="flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-[#D8572A]">
                    <Flame className="h-3 w-3" />
                    Peak (17–21)
                  </div>
                  <div className="font-display mt-1 text-[18px] font-extrabold text-[#0E1713]">
                    {formatRupiah(court.peakPrice)}
                  </div>
                  <div className="text-[10.5px] text-[#5C6660]">per jam • prime time</div>
                </div>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  onSelectCourt(court.id);
                  onClose();
                }}
                className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0E1713] py-3.5 text-[13.5px] font-extrabold text-[#C5F04A] shadow-lg transition hover:bg-[#192822]"
              >
                {isSelected ? (
                  <>
                    <Check className="h-4 w-4 stroke-[3]" />
                    <span>Lapangan Ini Sudah Dipilih</span>
                  </>
                ) : (
                  <span>Pilih &amp; Lihat Slot {court.name}</span>
                )}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
