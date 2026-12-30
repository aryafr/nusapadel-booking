import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  Coffee,
  Disc,
  Flame,
  GraduationCap,
  MapPin,
  Sparkles,
  Star,
  Swords,
  Ticket,
  Trophy,
  Users,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  CLUB_BRANCHES,
  COURTS,
  EQUIPMENT_ADDONS,
  OPERATING_HOURS,
  formatHourRange,
  formatIndonesianDate,
  formatRupiah,
  getUpcomingDates,
  isPeakHour,
} from '../data/clubs';
import {
  calculateAddonsCost,
  calculateCourtCost,
  getSlotState,
  type ClubDatabase,
} from '../lib/bookingStore';
import type { EquipmentAddon, SportType, ThemeMode } from '../types/booking';

interface BookingViewProps {
  db: ClubDatabase;
  theme: ThemeMode;
  clubId: string;
  onChangeClub: (clubId: string) => void;
  selectedDate: string;
  onChangeDate: (dateIso: string) => void;
  onOpenCheckout: (selection: {
    courtId: string;
    hours: number[];
    addonIds: string[];
  }) => void;
  onOpenMyTickets: () => void;
  activeTicketCount: number;
}

function AddonIcon({ icon, checked }: { icon: EquipmentAddon['icon']; checked: boolean }) {
  const cls = `h-4 w-4 ${checked ? 'text-[#0E1713]' : 'text-[#D8572A]'}`;
  switch (icon) {
    case 'racket':
      return <Swords className={cls} />;
    case 'ball':
      return <Disc className={cls} />;
    case 'coach':
      return <GraduationCap className={cls} />;
    case 'chill':
      return <Coffee className={cls} />;
  }
}

export function BookingView({
  db,
  theme,
  clubId,
  onChangeClub,
  selectedDate,
  onChangeDate,
  onOpenCheckout,
  onOpenMyTickets,
  activeTicketCount,
}: BookingViewProps) {
  const isNight = theme === 'night';
  const [sportFilter, setSportFilter] = useState<'all' | SportType>('all');
  const [selectedCourtId, setSelectedCourtId] = useState<string>(COURTS[0].id);
  const [selectedHours, setSelectedHours] = useState<number[]>([17, 18]);
  const [selectedAddons, setSelectedAddons] = useState<string[]>(['raket-carbon']);

  const dates = useMemo(() => getUpcomingDates(7), []);
  const activeClub = CLUB_BRANCHES.find((c) => c.id === clubId) ?? CLUB_BRANCHES[0];

  const filteredCourts = useMemo(
    () =>
      sportFilter === 'all'
        ? COURTS
        : COURTS.filter((c) => c.sport === sportFilter),
    [sportFilter]
  );

  const activeCourt =
    COURTS.find((c) => c.id === selectedCourtId) ?? filteredCourts[0] ?? COURTS[0];

  // Filter out any selected hours that became occupied or blocked on branch/date/court change
  const validSelectedHours = useMemo(
    () =>
      selectedHours
        .filter(
          (h) =>
            getSlotState(db, clubId, activeCourt.id, selectedDate, h).kind ===
            'available'
        )
        .sort((a, b) => a - b),
    [db, clubId, activeCourt.id, selectedDate, selectedHours]
  );

  const courtCost = calculateCourtCost(activeCourt.id, validSelectedHours);
  const addonsCost = calculateAddonsCost(selectedAddons);
  const subtotal = courtCost + addonsCost;
  const dpEstimate = Math.ceil(subtotal * 0.5);
  const split4Estimate = Math.ceil(subtotal / 4);

  function handleSelectCourt(courtId: string) {
    setSelectedCourtId(courtId);
    const open = OPERATING_HOURS.filter(
      (h) => getSlotState(db, clubId, courtId, selectedDate, h).kind === 'available'
    );
    const preferred = open.includes(17)
      ? open.includes(18)
        ? [17, 18]
        : [17]
      : open.slice(0, 2);
    setSelectedHours(preferred);
  }

  function handleToggleHour(hour: number) {
    const state = getSlotState(db, clubId, activeCourt.id, selectedDate, hour);
    if (state.kind !== 'available') return;

    setSelectedHours((prev) => {
      const clean = prev.filter(
        (h) =>
          getSlotState(db, clubId, activeCourt.id, selectedDate, h).kind ===
          'available'
      );
      if (clean.includes(hour)) {
        return clean.filter((h) => h !== hour);
      }
      if (clean.length >= 4) {
        return [...clean.slice(1), hour].sort((a, b) => a - b);
      }
      return [...clean, hour].sort((a, b) => a - b);
    });
  }

  function handleToggleAddon(id: string) {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  const glassCard = isNight
    ? 'glass-surface-night text-[#F6F5F0]'
    : 'glass-surface-day text-[#0E1713]';
  const mutedText = isNight ? 'text-[#9BAEA3]' : 'text-[#5C6660]';

  return (
    <div className="mx-auto w-full max-w-[1260px] space-y-4 pb-28 sm:space-y-6 lg:pb-14">
      {/* Editorial Frosted Glass Hero + Branch Switcher */}
      <section
        className={`relative overflow-hidden rounded-[26px] p-4.5 sm:rounded-[34px] sm:p-7 ${glassCard}`}
      >
        {/* Subtle masked padel net heritage geometry in top-right corner */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            isNight ? 'padel-net-pattern-dark opacity-90' : 'padel-net-pattern opacity-85'
          }`}
          style={{
            maskImage: 'radial-gradient(circle at 90% 14%, black 0%, transparent 58%)',
            WebkitMaskImage:
              'radial-gradient(circle at 90% 14%, black 0%, transparent 58%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full opacity-25 blur-3xl"
          style={{ background: '#C5F04A' }}
        />

        <div className="relative flex flex-col gap-3.5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0E1713] px-3 py-1 text-[10.5px] font-bold text-[#C5F04A] shadow-xs sm:text-[11px]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#C5F04A]" />
              <Zap className="h-3 w-3" />
              <span>Slot Real-Time • Instant QR E-Ticket</span>
            </div>

            <h1 className="font-display mt-2.5 text-[25px] leading-[1.06] font-extrabold tracking-[-0.025em] sm:mt-3 sm:text-[38px]">
              Booking Padel &amp; Badminton{' '}
              <span className="text-[#D8572A]">Tanpa Ribet.</span>
            </h1>
            <p
              className={`mt-1.5 max-w-[610px] text-[12.5px] leading-relaxed sm:mt-2 sm:text-[13.5px] ${mutedText}`}
            >
              Kunci slot jam favorit dengan{' '}
              <strong className={isNight ? 'text-white' : 'text-[#0E1713]'}>
                DP 50% atau QRIS
              </strong>
              , hitung patungan 4 pemain otomatis, dan langsung terima tiket QR siap scan.
            </p>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onOpenMyTickets}
            className={`hidden shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 py-2.5 text-[12.5px] font-extrabold transition lg:inline-flex ${
              isNight
                ? 'border-[#C5F04A]/35 bg-[#C5F04A]/14 text-[#C5F04A] hover:bg-[#C5F04A]/22'
                : 'border-[#0E1713]/15 bg-[#0E1713] text-[#C5F04A] shadow-md hover:bg-[#192822]'
            }`}
          >
            <Ticket className="h-4 w-4" />
            <span>Tiket Saya</span>
            <span className="rounded-full bg-[#D8572A] px-2 py-0.5 text-[10.5px] font-extrabold text-white">
              {activeTicketCount}
            </span>
          </motion.button>
        </div>

        {/* 3 Club Branch Pills — Smooth horizontal snap rail on mobile, 3-col grid on sm+ */}
        <div className="no-scrollbar relative -mx-1 mt-4 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-1 pb-0.5 sm:mx-0 sm:mt-5 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
          {CLUB_BRANCHES.map((branch) => {
            const active = branch.id === clubId;
            return (
              <motion.button
                key={branch.id}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => onChangeClub(branch.id)}
                className={`flex min-w-[218px] shrink-0 snap-start cursor-pointer items-center justify-between rounded-[20px] border p-3 text-left transition sm:min-w-0 sm:p-3.5 ${
                  active
                    ? 'border-[#0E1713] bg-[#0E1713] text-white shadow-[0_14px_28px_-10px_rgba(14,23,19,0.5)]'
                    : isNight
                      ? 'border-white/10 bg-white/6 text-white hover:border-white/25 hover:bg-white/10'
                      : 'border-white/75 bg-white/62 text-[#0E1713] shadow-2xs hover:bg-white/90'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <MapPin
                      className={`h-3.5 w-3.5 shrink-0 ${
                        active ? 'text-[#C5F04A]' : 'text-[#D8572A]'
                      }`}
                    />
                    <span className="truncate text-[12.5px] font-extrabold sm:text-[13px]">
                      {branch.shortName}
                    </span>
                  </div>
                  <p
                    className={`mt-0.5 truncate text-[10.5px] sm:text-[11px] ${
                      active ? 'text-white/70' : mutedText
                    }`}
                  >
                    {branch.city} • {branch.openHours.replace(' WIB', '').replace(' WITA', '')}
                  </p>
                </div>
                <span
                  className={`ml-2 flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                    active
                      ? 'bg-[#C5F04A]/20 text-[#C5F04A]'
                      : isNight
                        ? 'bg-white/10 text-white/85'
                        : 'bg-[#0E1713]/6 text-[#0E1713]'
                  }`}
                >
                  <Star className="h-2.5 w-2.5 fill-current" />
                  {branch.rating}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Active Branch Address & Facilities — Single crisp horizontal strip on mobile */}
        <div className="no-scrollbar relative mt-3 flex items-center gap-1.5 overflow-x-auto text-[10.5px] sm:mt-4 sm:flex-wrap sm:gap-2 sm:text-[11px]">
          <span className={`shrink-0 font-semibold ${mutedText}`}>
            {activeClub.address}
          </span>
          <span className={`shrink-0 ${mutedText}`}>•</span>
          {activeClub.facilities.map((fac) => (
            <span
              key={fac}
              className={`shrink-0 rounded-full px-2.5 py-0.5 font-semibold ${
                isNight
                  ? 'border border-white/8 bg-white/7 text-white/85'
                  : 'border border-white/80 bg-white/65 text-[#0E1713]'
              }`}
            >
              {fac}
            </span>
          ))}
        </div>
      </section>

      {/* Main 2-Column Booking Workspace */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left 8 Columns: Date -> Court -> Slots -> Add-ons */}
        <div className="space-y-4 sm:space-y-6 lg:col-span-8">
          {/* Step 1: 7-Day Real-Time Calendar Strip (Zero broken mobile orphan row!) */}
          <div className={`rounded-[24px] p-4 sm:rounded-[28px] sm:p-5 ${glassCard}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#D8572A]/14 text-[#D8572A]">
                  <CalendarDays className="h-4 w-4" />
                </span>
                <h2 className="font-display text-[15.5px] font-extrabold sm:text-[17px]">
                  1. Pilih Tanggal Main
                </h2>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold sm:text-[11.5px] ${
                  isNight ? 'bg-white/8 text-white/80' : 'bg-[#0E1713]/6 text-[#0E1713]'
                }`}
              >
                {formatIndonesianDate(selectedDate)}
              </span>
            </div>

            <div className="no-scrollbar -mx-1 mt-3.5 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-0.5 sm:mx-0 sm:grid sm:grid-cols-7 sm:overflow-visible sm:px-0">
              {dates.map((d) => {
                const active = d.dateIso === selectedDate;
                const openCount = OPERATING_HOURS.filter(
                  (h) =>
                    getSlotState(db, clubId, activeCourt.id, d.dateIso, h).kind ===
                    'available'
                ).length;

                return (
                  <motion.button
                    key={d.dateIso}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => onChangeDate(d.dateIso)}
                    className={`flex min-w-[66px] shrink-0 snap-start cursor-pointer flex-col items-center rounded-[18px] border px-2 py-2.5 transition sm:min-w-0 ${
                      active
                        ? 'border-[#0E1713] bg-[#0E1713] text-white shadow-[0_12px_24px_-8px_rgba(14,23,19,0.5)] ring-2 ring-[#C5F04A]/50'
                        : isNight
                          ? 'border-white/10 bg-white/6 text-white hover:border-white/25'
                          : 'border-white/75 bg-white/65 text-[#0E1713] hover:bg-white'
                    }`}
                  >
                    <span
                      className={`text-[9.5px] font-bold uppercase tracking-wide ${
                        active
                          ? 'text-[#C5F04A]'
                          : d.isWeekend
                            ? 'text-[#D8572A]'
                            : mutedText
                      }`}
                    >
                      {d.dayName}
                    </span>
                    <span className="font-display mt-0.5 text-[20px] leading-none font-extrabold">
                      {d.dayNum}
                    </span>
                    <span
                      className={`mt-1.5 flex items-center gap-1 text-[9px] font-semibold ${
                        active ? 'text-white/80' : mutedText
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          openCount > 0 ? 'bg-[#C5F04A]' : 'bg-rose-400'
                        }`}
                      />
                      {openCount} slot
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Court Selector — Swipeable Cinematic Carousel on Mobile, 2-Col Grid on sm+ */}
          <div className={`rounded-[24px] p-4 sm:rounded-[28px] sm:p-5 ${glassCard}`}>
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#D8572A]/14 text-[#D8572A]">
                  <Trophy className="h-4 w-4" />
                </span>
                <h2 className="font-display text-[15.5px] font-extrabold sm:text-[17px]">
                  2. Pilih Lapangan
                </h2>
              </div>

              {/* LokaRasa-style Frosted Segmented Sport Capsule */}
              <div
                className={`flex items-center gap-0.5 rounded-full p-1 ${
                  isNight ? 'glass-pill-night' : 'glass-pill-day'
                }`}
              >
                {[
                  { id: 'all' as const, label: 'Semua' },
                  { id: 'padel' as const, label: 'Padel' },
                  { id: 'badminton' as const, label: 'Badminton' },
                ].map((tab) => {
                  const active = sportFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setSportFilter(tab.id);
                        const next =
                          tab.id === 'all'
                            ? COURTS[0]
                            : COURTS.find((c) => c.sport === tab.id);
                        if (next) handleSelectCourt(next.id);
                      }}
                      className={`relative cursor-pointer rounded-full px-3 py-1 text-[11px] font-extrabold transition-colors ${
                        active
                          ? 'text-[#C5F04A]'
                          : isNight
                            ? 'text-white/70 hover:text-white'
                            : 'text-[#5C6660] hover:text-[#0E1713]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="sport-filter-pill"
                          transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                          className="absolute inset-0 rounded-full bg-[#0E1713]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile Horizontal Snap Carousel / Tablet+ 2-Col Gallery */}
            <div className="no-scrollbar -mx-4 mt-3.5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mt-4 sm:grid sm:grid-cols-2 sm:gap-3.5 sm:overflow-visible sm:px-0">
              {filteredCourts.map((court) => {
                const active = court.id === activeCourt.id;
                const availCount = OPERATING_HOURS.filter(
                  (h) =>
                    getSlotState(db, clubId, court.id, selectedDate, h).kind ===
                    'available'
                ).length;

                return (
                  <motion.button
                    key={court.id}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSelectCourt(court.id)}
                    className={`group w-[80vw] max-w-[300px] shrink-0 snap-center cursor-pointer overflow-hidden rounded-[22px] border text-left transition sm:w-auto sm:max-w-none sm:rounded-[24px] ${
                      active
                        ? isNight
                          ? 'border-[#C5F04A] bg-[#162820] shadow-[0_18px_36px_-12px_rgba(0,0,0,0.65)] ring-2 ring-[#C5F04A]/35'
                          : 'border-[#0E1713] bg-[#0E1713] text-white shadow-[0_18px_38px_-12px_rgba(14,23,19,0.45)]'
                        : isNight
                          ? 'border-white/10 bg-white/6 text-white hover:border-white/25'
                          : 'border-white/80 bg-white/70 text-[#0E1713] shadow-xs hover:bg-white'
                    }`}
                  >
                    <div className="relative h-36 w-full overflow-hidden sm:h-40">
                      <img
                        src={court.image}
                        alt={court.name}
                        loading="eager"
                        decoding="async"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                      <span className="absolute top-2.5 left-2.5 rounded-full bg-[#0E1713]/75 px-2.5 py-0.5 text-[9.5px] font-bold text-[#C5F04A] backdrop-blur-md">
                        {court.tag}
                      </span>
                      <span className="font-mono-code absolute top-2.5 right-2.5 rounded-full bg-white/92 px-2.5 py-0.5 text-[9.5px] font-extrabold text-[#0E1713] shadow-xs">
                        {court.code}
                      </span>
                      <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-2.5 py-0.5 text-[10px] font-bold text-[#0E1713] backdrop-blur-md">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        {court.environment} • {availCount} slot
                      </span>
                    </div>

                    <div className="p-3.5 sm:p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-display truncate text-[15.5px] font-extrabold sm:text-[16.5px]">
                            {court.name}
                          </h3>
                          <p
                            className={`mt-0.5 truncate text-[11px] ${
                              active && !isNight ? 'text-white/70' : mutedText
                            }`}
                          >
                            {court.surface} • Maks {court.maxPlayers} pemain
                          </p>
                        </div>
                        {active && (
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C5F04A] text-[#0E1713] shadow-sm">
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          </span>
                        )}
                      </div>

                      <div className="mt-3 flex items-baseline justify-between border-t border-current/10 pt-2.5">
                        <span
                          className={`text-[10.5px] font-semibold ${
                            active && !isNight ? 'text-white/65' : mutedText
                          }`}
                        >
                          Mulai dari
                        </span>
                        <div className="text-right">
                          <span className="font-display text-[15.5px] font-extrabold sm:text-[16.5px]">
                            {formatRupiah(court.offPeakPrice)}
                          </span>
                          <span
                            className={`text-[10px] ${
                              active && !isNight ? 'text-white/65' : mutedText
                            }`}
                          >
                            {' '}
                            /jam
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Mobile Quick-Jump Court Selector Pills */}
            <div className="mt-2.5 flex items-center justify-center gap-1.5 sm:hidden">
              {filteredCourts.map((court) => {
                const active = court.id === activeCourt.id;
                return (
                  <button
                    key={court.id}
                    type="button"
                    onClick={() => handleSelectCourt(court.id)}
                    className={`font-mono-code cursor-pointer rounded-full px-2.5 py-0.5 text-[9.5px] font-extrabold transition ${
                      active
                        ? 'bg-[#0E1713] text-[#C5F04A]'
                        : isNight
                          ? 'bg-white/10 text-white/60'
                          : 'bg-[#0E1713]/8 text-[#5C6660]'
                    }`}
                  >
                    {court.code}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Real-Time Hourly Slot Grid */}
          <div className={`rounded-[24px] p-4 sm:rounded-[28px] sm:p-5 ${glassCard}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#D8572A]/14 text-[#D8572A]">
                  <Clock className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-display text-[15.5px] leading-tight font-extrabold sm:text-[17px]">
                    3. Pilih Slot Jam
                  </h2>
                  <p className={`text-[11px] font-semibold ${mutedText}`}>
                    {activeCourt.name} • Maks 4 jam sekaligus
                  </p>
                </div>
              </div>

              {validSelectedHours.length > 0 && (
                <span className="font-mono-code inline-flex items-center gap-1.5 rounded-full bg-[#0E1713] px-3 py-1 text-[10.5px] font-bold text-[#C5F04A]">
                  {formatHourRange(validSelectedHours)} ({validSelectedHours.length}j)
                </span>
              )}
            </div>

            {/* Clean Single-Row Legend */}
            <div className="no-scrollbar mt-3 flex items-center gap-3 overflow-x-auto text-[10.5px] font-semibold">
              <span className="flex shrink-0 items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#C5F04A] ring-1 ring-black/25" />
                Terpilih
              </span>
              <span className="flex shrink-0 items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#D8572A]" />
                Peak (17–21)
              </span>
              <span className="flex shrink-0 items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-400" />
                Terisi
              </span>
              <span className="flex shrink-0 items-center gap-1.5">
                <Wrench className="h-3 w-3 text-amber-500" />
                Maint. (Admin)
              </span>
            </div>

            <div className="mt-3.5 grid grid-cols-3 gap-2 sm:mt-4 sm:grid-cols-5 sm:gap-2.5">
              {OPERATING_HOURS.map((hour) => {
                const slot = getSlotState(db, clubId, activeCourt.id, selectedDate, hour);
                const isSelected = validSelectedHours.includes(hour);
                const peak = isPeakHour(hour);
                const price = peak ? activeCourt.peakPrice : activeCourt.offPeakPrice;

                const disabled = slot.kind !== 'available';

                return (
                  <motion.button
                    key={hour}
                    type="button"
                    disabled={disabled}
                    whileTap={disabled ? undefined : { scale: 0.94 }}
                    onClick={() => handleToggleHour(hour)}
                    className={`relative flex flex-col items-center justify-center rounded-[16px] border px-2 py-2.5 transition sm:rounded-[18px] ${
                      isSelected
                        ? 'cursor-pointer border-[#0E1713] bg-[#0E1713] text-white shadow-[0_10px_22px_-8px_rgba(14,23,19,0.55)] ring-2 ring-[#C5F04A]'
                        : slot.kind === 'booked'
                          ? isNight
                            ? 'cursor-not-allowed border-white/5 bg-white/4 text-white/30'
                            : 'cursor-not-allowed border-black/5 bg-black/5 text-black/35'
                          : slot.kind === 'blocked'
                            ? 'cursor-not-allowed border-amber-500/35 bg-amber-500/12 text-amber-600'
                            : isNight
                              ? 'cursor-pointer border-white/10 bg-white/6 text-white hover:border-[#C5F04A]/60 hover:bg-white/10'
                              : 'cursor-pointer border-white/80 bg-white/70 text-[#0E1713] shadow-2xs hover:border-[#0E1713]/40 hover:bg-white'
                    }`}
                  >
                    {peak && slot.kind === 'available' && (
                      <Flame
                        className={`absolute top-1.5 right-1.5 h-3 w-3 ${
                          isSelected ? 'text-[#C5F04A]' : 'text-[#D8572A]'
                        }`}
                      />
                    )}
                    <span className="font-mono-code text-[12.5px] font-extrabold">
                      {String(hour).padStart(2, '0')}:00
                    </span>
                    <span
                      className={`mt-0.5 text-[10px] font-bold ${
                        isSelected
                          ? 'text-[#C5F04A]'
                          : slot.kind === 'booked'
                            ? 'line-through'
                            : slot.kind === 'blocked'
                              ? 'text-amber-600'
                              : mutedText
                      }`}
                    >
                      {slot.kind === 'booked'
                        ? 'Terisi'
                        : slot.kind === 'blocked'
                          ? 'Maint.'
                          : `${Math.round(price / 1000)}rb`}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Step 4: Equipment & Coaching Add-ons */}
          <div className={`rounded-[24px] p-4 sm:rounded-[28px] sm:p-5 ${glassCard}`}>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#D8572A]/14 text-[#D8572A]">
                <Sparkles className="h-4 w-4" />
              </span>
              <h2 className="font-display text-[15.5px] font-extrabold sm:text-[17px]">
                4. Sewa Perlengkapan &amp; Coach
              </h2>
            </div>

            <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {EQUIPMENT_ADDONS.map((addon) => {
                const checked = selectedAddons.includes(addon.id);
                return (
                  <motion.button
                    key={addon.id}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleToggleAddon(addon.id)}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-[20px] border p-3 text-left transition sm:p-3.5 ${
                      checked
                        ? isNight
                          ? 'border-[#C5F04A] bg-[#C5F04A]/14 text-white'
                          : 'border-[#0E1713] bg-[#0E1713] text-white shadow-md'
                        : isNight
                          ? 'border-white/10 bg-white/6 text-white hover:border-white/25'
                          : 'border-white/80 bg-white/68 text-[#0E1713] hover:bg-white'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          checked
                            ? 'bg-[#C5F04A]'
                            : isNight
                              ? 'bg-white/10'
                              : 'bg-[#0E1713]/6'
                        }`}
                      >
                        <AddonIcon icon={addon.icon} checked={checked} />
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-[12.5px] font-extrabold">
                          {addon.name}
                        </div>
                        <p
                          className={`mt-0.5 truncate text-[10.5px] sm:text-[11px] ${
                            checked && !isNight ? 'text-white/70' : mutedText
                          }`}
                        >
                          {addon.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <div
                        className={`text-[11.5px] font-extrabold sm:text-[12px] ${
                          checked ? 'text-[#C5F04A]' : ''
                        }`}
                      >
                        +{Math.round(addon.price / 1000)}rb
                      </div>
                      <div
                        className={`mt-1 inline-flex h-5 w-5 items-center justify-center rounded-full border ${
                          checked
                            ? 'border-[#C5F04A] bg-[#C5F04A] text-[#0E1713]'
                            : 'border-current/25'
                        }`}
                      >
                        {checked && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Mobile Inline Split Bill & Voucher Preview (so mobile users see all details clearly) */}
          <div className={`rounded-[24px] p-4 lg:hidden ${glassCard}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[12px] font-extrabold">
                <Users className="h-4 w-4 text-[#D8572A]" />
                Patungan 4 Pemain
              </span>
              <span className="font-display text-[15px] font-extrabold text-[#D8572A]">
                {validSelectedHours.length > 0
                  ? `${formatRupiah(split4Estimate)} / org`
                  : '-'}
              </span>
            </div>
            <p className={`mt-1.5 text-[11px] leading-relaxed ${mutedText}`}>
              Kunci slot hanya dengan <strong>DP 50% ({formatRupiah(dpEstimate)})</strong>.
              Pakai kode{' '}
              <strong className="font-mono-code">PADELFIRST (-15%)</strong> atau{' '}
              <strong className="font-mono-code">MORNINGCLUB (-20%)</strong> di checkout.
            </p>
          </div>
        </div>

        {/* Right 4 Columns (Desktop): Sticky Live Booking Summary */}
        <aside className="hidden lg:sticky lg:top-22 lg:col-span-4 lg:block">
          <div className={`rounded-[30px] p-5 ${glassCard}`}>
            <div className="flex items-center gap-3">
              <img
                src={activeCourt.image}
                alt={activeCourt.name}
                className="h-16 w-20 rounded-2xl object-cover shadow-xs"
              />
              <div className="min-w-0">
                <span className="font-mono-code text-[10.5px] font-bold text-[#D8572A]">
                  {activeCourt.code} • {activeClub.shortName}
                </span>
                <h3 className="font-display truncate text-[18px] font-extrabold">
                  {activeCourt.name}
                </h3>
                <p className={`text-[11.5px] ${mutedText}`}>
                  {formatIndonesianDate(selectedDate)}
                </p>
              </div>
            </div>

            <div
              className={`mt-4 space-y-2 rounded-[20px] p-3.5 text-[12px] ${
                isNight
                  ? 'border border-white/8 bg-white/5'
                  : 'border border-white/80 bg-white/75'
              }`}
            >
              <div className="flex justify-between">
                <span className={mutedText}>Slot Dipilih</span>
                <span className="font-mono-code font-extrabold">
                  {validSelectedHours.length > 0
                    ? `${formatHourRange(validSelectedHours)} (${validSelectedHours.length} jam)`
                    : 'Belum dipilih'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className={mutedText}>Sewa Lapangan</span>
                <span className="font-bold">{formatRupiah(courtCost)}</span>
              </div>
              <div className="flex justify-between">
                <span className={mutedText}>
                  Perlengkapan ({selectedAddons.length})
                </span>
                <span className="font-bold">{formatRupiah(addonsCost)}</span>
              </div>
              <div className="flex justify-between border-t border-current/10 pt-2 text-[14px] font-extrabold">
                <span>Estimasi Total</span>
                <span>{formatRupiah(subtotal)}</span>
              </div>
            </div>

            {/* Split Bill 4-Player Highlight */}
            {validSelectedHours.length > 0 && (
              <div
                className={`mt-3.5 flex items-center justify-between rounded-[18px] border px-3.5 py-2.5 text-[11.5px] ${
                  isNight
                    ? 'border-[#C5F04A]/25 bg-[#C5F04A]/12 text-[#C5F04A]'
                    : 'border-[#0E1713]/10 bg-[#C5F04A]/40 text-[#0E1713]'
                }`}
              >
                <span className="flex items-center gap-1.5 font-bold">
                  <Users className="h-3.5 w-3.5" />
                  Patungan 4 Pemain
                </span>
                <span className="font-extrabold">
                  {formatRupiah(split4Estimate)} / org
                </span>
              </div>
            )}

            <div className={`mt-3 flex items-center justify-between text-[11.5px] ${mutedText}`}>
              <span>Bisa kunci slot dengan DP 50%</span>
              <span className="font-bold text-[#D8572A]">
                {formatRupiah(dpEstimate)}
              </span>
            </div>

            <motion.button
              type="button"
              disabled={validSelectedHours.length === 0}
              whileTap={{ scale: 0.98 }}
              onClick={() =>
                onOpenCheckout({
                  courtId: activeCourt.id,
                  hours: validSelectedHours,
                  addonIds: selectedAddons,
                })
              }
              className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0E1713] py-3.5 text-[13.5px] font-extrabold text-[#C5F04A] shadow-[0_14px_28px_-8px_rgba(14,23,19,0.5)] transition hover:bg-[#192822] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span>Lanjut Bayar DP / QRIS</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>

            <p className={`mt-2.5 text-center text-[10.5px] ${mutedText}`}>
              Tersedia kode <strong>PADELFIRST (-15%)</strong> &amp;{' '}
              <strong>MORNINGCLUB (-20%)</strong>
            </p>
          </div>
        </aside>
      </div>

      {/* LokaRasa-Grade Floating Deep Slate Mobile Bottom Checkout Dock */}
      <div className="floating-slate-dock fixed right-3 bottom-3 left-3 z-30 flex items-center justify-between gap-3 rounded-[24px] px-4 py-2.5 text-white lg:hidden">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-white/70">
            <span className="truncate">{activeCourt.name}</span>
            <span>•</span>
            <span className="font-mono-code shrink-0 text-[#C5F04A]/90">
              {validSelectedHours.length > 0
                ? formatHourRange(validSelectedHours)
                : 'Pilih jam'}
            </span>
          </div>
          <div className="mt-0.5 flex items-baseline gap-1.5">
            <span className="font-display text-[16px] leading-none font-extrabold text-[#C5F04A]">
              {formatRupiah(subtotal)}
            </span>
            {validSelectedHours.length > 0 && (
              <span className="truncate text-[10px] font-semibold text-white/65">
                DP {formatRupiah(dpEstimate)}
              </span>
            )}
          </div>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          disabled={validSelectedHours.length === 0}
          onClick={() =>
            onOpenCheckout({
              courtId: activeCourt.id,
              hours: validSelectedHours,
              addonIds: selectedAddons,
            })
          }
          className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[16px] bg-[#C5F04A] px-4 py-2.5 text-[12px] font-extrabold text-[#0E1713] shadow-[0_8px_18px_-4px_rgba(197,240,74,0.45)] transition disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span>Bayar</span>
          <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
        </motion.button>
      </div>
    </div>
  );
}
