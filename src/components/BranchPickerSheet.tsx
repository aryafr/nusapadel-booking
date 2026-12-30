import { AnimatePresence, motion } from 'framer-motion';
import { Check, Clock, MapPin, Star, X } from 'lucide-react';
import { CLUB_BRANCHES } from '../data/clubs';

interface BranchPickerSheetProps {
  open: boolean;
  selectedClubId: string;
  onSelect: (clubId: string) => void;
  onClose: () => void;
}

export function BranchPickerSheet({
  open,
  selectedClubId,
  onSelect,
  onClose,
}: BranchPickerSheetProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ y: 48, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 36, opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 310, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="safe-bottom w-full max-w-[460px] rounded-t-[30px] bg-[#F6F5F0] px-5 pt-3 pb-6 text-[#0E1713] shadow-2xl sm:rounded-[30px] sm:p-6"
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-black/15 sm:hidden" />

            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-[19px] font-extrabold">
                  Pilih Cabang NusaPadel
                </h3>
                <p className="text-[11.5px] text-[#5C6660]">
                  Jadwal slot &amp; Admin OS otomatis tersinkronisasi per cabang
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup pilih cabang"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/6 hover:bg-black/12"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {CLUB_BRANCHES.map((branch) => {
                const active = branch.id === selectedClubId;
                return (
                  <motion.button
                    key={branch.id}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      onSelect(branch.id);
                      onClose();
                    }}
                    className={`w-full cursor-pointer rounded-[22px] border p-4 text-left transition ${
                      active
                        ? 'border-[#0E1713] bg-[#0E1713] text-white shadow-lg'
                        : 'border-black/8 bg-white text-[#0E1713] hover:border-black/20'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <MapPin
                            className={`h-4 w-4 shrink-0 ${
                              active ? 'text-[#C5F04A]' : 'text-[#D8572A]'
                            }`}
                          />
                          <span className="font-display truncate text-[15.5px] font-extrabold">
                            {branch.shortName}
                          </span>
                        </div>
                        <p
                          className={`mt-1 text-[11.5px] leading-snug ${
                            active ? 'text-white/75' : 'text-[#5C6660]'
                          }`}
                        >
                          {branch.address}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                            active
                              ? 'bg-[#C5F04A]/20 text-[#C5F04A]'
                              : 'bg-[#0E1713]/6 text-[#0E1713]'
                          }`}
                        >
                          <Star className="h-3 w-3 fill-current" />
                          {branch.rating}
                        </span>
                        {active && (
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#C5F04A] text-[#0E1713]">
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          </span>
                        )}
                      </div>
                    </div>

                    <div
                      className={`mt-2.5 flex items-center gap-1.5 text-[10.5px] font-semibold ${
                        active ? 'text-white/70' : 'text-[#5C6660]'
                      }`}
                    >
                      <Clock className="h-3 w-3" />
                      <span>{branch.openHours}</span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {branch.facilities.map((fac) => (
                        <span
                          key={fac}
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            active
                              ? 'bg-white/10 text-white/85'
                              : 'bg-[#F6F5F0] text-[#0E1713]'
                          }`}
                        >
                          {fac}
                        </span>
                      ))}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
