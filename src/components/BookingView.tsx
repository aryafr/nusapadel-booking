import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  Coffee,
  Flame,
  MapPin,
  Sparkles,
  Star,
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
import type { SportType, ThemeMode } from '../types/booking';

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
    // Auto-select first 1-2 open slots for effortless demo experience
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

  const cardSurface = isNight
    ? 'border-white/10 bg-[#121D18]/85 text-[#F6F5F0]'
    : 'border-black/8 bg-white/88 text-[#0E1713]';
  const mutedText = isNight ? 'text-[#A0AEA6]' : 'text-[#5C6660]';

  return (
    <div className="mx-auto w-full max-w-[1260px] space-y-6 pb-28 lg:pb-12">
      {/* Hero Club Header + Branch Switcher */}
      <section
        className={`relative overflow-hidden rounded-[32px] border p-6 shadow-sm backdrop-blur-xl sm:p-7 ${cardSurface}`}
      >
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full opacity-25 blur-3xl"
          style={{ background: '#C5F04A' }}
        />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#0E1713] px-3.5 py-1 text-[11px] font-bold text-[#C5F04A]">
              <Zap className="h-3.5 w-3.5" />
              Slot Real-Time • Instant QR E-Ticket
            </div>
            <h1 className="font-display mt-3 text-[28px] leading-[1.08] font-extrabold tracking-tight sm:text-[38px]">
              Booking Lapangan Padel &amp; Badminton{' '}
              <span className="text-[#D8572A]">Tanpa Ribet.</span>
            </h1>
            <p className={`mt-2 max-w-[640px] text-[13.5px] ${mutedText}`}>
              Pilih cabang, kunci slot jam favorit dengan <strong>DP 50% atau QRIS</strong>,
              hitung patungan 4 pemain otomatis, dan langsung terima tiket QR siap scan.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenMyTickets}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-2 self-start rounded-full border px-4 py-2.5 text-[12.5px] font-bold transition lg:self-end ${
              isNight
                ? 'border-[#C5F04A]/35 bg-[#C5F04A]/12 text-[#C5F04A] hover:bg-[#C5F04A]/20'
                : 'border-[#0E1713]/15 bg-[#0E1713] text-[#C5F04A] hover:bg-[#192822]'
            }`}
          >
            <Ticket className="h-4 w-4" />
            <span>Tiket Saya</span>
            <span className="rounded-full bg-[#D8572A] px-2 py-0.5 text-[10.5px] font-extrabold text-white">
              {activeTicketCount}
            </span>
          </button>
        </div>

        {/* 3 Club Branch Pills */}
        <div className="relative mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {CLUB_BRANCHES.map((branch) => {
            const active = branch.id === clubId;
            return (
              <button
                key={branch.id}
                type="button"
                onClick={() => onChangeClub(branch.id)}
                className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3.5 text-left transition ${
                  active
                    ? 'border-[#0E1713] bg-[#0E1713] text-white shadow-md'
                    : isNight
                      ? 'border-white/10 bg-white/5 text-white hover:border-white/25'
                      : 'border-black/8 bg-[#F6F5F0]/90 text-[#0E1713] hover:border-black/20'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <MapPin
                      className={`h-3.5 w-3.5 shrink-0 ${
                        active ? 'text-[#C5F04A]' : 'text-[#D8572A]'
                      }`}
                    />
                    <span className="truncate text-[13px] font-extrabold">
                      {branch.shortName}
                    </span>
                  </div>
                  <p
                    className={`mt-0.5 truncate text-[11px] ${
                      active ? 'text-white/70' : mutedText
                    }`}
                  >
                    {branch.city} • {branch.openHours}
                  </p>
                </div>
                <span
                  className={`ml-2 flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    active
                      ? 'bg-[#C5F04A]/20 text-[#C5F04A]'
                      : isNight
                        ? 'bg-white/10 text-white/80'
                        : 'bg-white text-[#0E1713]'
                  }`}
                >
                  <Star className="h-3 w-3 fill-current" />
                  {branch.rating}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Branch Facilities */}
        <div className="relative mt-4 flex flex-wrap items-center gap-2 text-[11px]">
          <span className={`font-semibold ${mutedText}`}>{activeClub.address}</span>
          <span className={`hidden sm:inline ${mutedText}`}>•</span>
          {activeClub.facilities.map((fac) => (
            <span
              key={fac}
              className={`rounded-full px-2.5 py-0.5 font-semibold ${
                isNight
                  ? 'bg-white/8 text-white/80'
                  : 'bg-[#0E1713]/6 text-[#0E1713]'
              }`}
            >
              {fac}
            </span>
          ))}
        </div>
      </section>

      {/* Main 2-Column Booking Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left 8 Columns: Date -> Court -> Slots -> Add-ons */}
        <div className="space-y-6 lg:col-span-8">
          {/* Step 1: 7-Day Real-Time Calendar Strip */}
          <div className={`rounded-[28px] border p-5 shadow-xs ${cardSurface}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4.5 w-4.5 text-[#D8572A]" />
                <h2 className="font-display text-[17px] font-extrabold">
                  1. Pilih Tanggal Main
                </h2>
              </div>
              <span className={`text-[11.5px] font-semibold ${mutedText}`}>
                {formatIndonesianDate(selectedDate)}
              </span>
            </div>

            <div className="no-scrollbar mt-3.5 grid grid-cols-4 gap-2 sm:grid-cols-7">
              {dates.map((d) => {
                const active = d.dateIso === selectedDate;
                const openCount = OPERATING_HOURS.filter(
                  (h) =>
                    getSlotState(db, clubId, activeCourt.id, d.dateIso, h).kind ===
                    'available'
                ).length;

                return (
                  <button
                    key={d.dateIso}
                    type="button"
                    onClick={() => onChangeDate(d.dateIso)}
                    className={`flex cursor-pointer flex-col items-center rounded-2xl border px-2 py-2.5 transition ${
                      active
                        ? 'border-[#0E1713] bg-[#0E1713] text-white shadow-sm'
                        : isNight
                          ? 'border-white/10 bg-white/5 text-white hover:border-white/25'
                          : 'border-black/8 bg-[#F6F5F0] text-[#0E1713] hover:border-black/20'
                    }`}
                  >
                    <span
                      className={`text-[10px] font-bold uppercase ${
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
                      className={`mt-1 text-[9.5px] font-semibold ${
                        active ? 'text-white/75' : mutedText
                      }`}
                    >
                      {openCount} slot
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Court Selector */}
          <div className={`rounded-[28px] border p-5 shadow-xs ${cardSurface}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Trophy className="h-4.5 w-4.5 text-[#D8572A]" />
                <h2 className="font-display text-[17px] font-extrabold">
                  2. Pilih Lapangan ({filteredCourts.length})
                </h2>
              </div>

              <div className="flex gap-1.5">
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
                      className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold transition ${
                        active
                          ? 'bg-[#0E1713] text-[#C5F04A]'
                          : isNight
                            ? 'bg-white/8 text-white/75 hover:bg-white/15'
                            : 'bg-black/6 text-[#0E1713] hover:bg-black/12'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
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
                    whileTap={{ scale: 0.985 }}
                    onClick={() => handleSelectCourt(court.id)}
                    className={`group overflow-hidden rounded-[24px] border text-left transition cursor-pointer ${
                      active
                        ? isNight
                          ? 'border-[#C5F04A] bg-[#182921] ring-2 ring-[#C5F04A]/35'
                          : 'border-[#0E1713] bg-[#0E1713] text-white shadow-lg'
                        : isNight
                          ? 'border-white/10 bg-white/5 text-white hover:border-white/25'
                          : 'border-black/8 bg-[#F6F5F0] text-[#0E1713] hover:border-black/20'
                    }`}
                  >
                    <div className="relative h-36 w-full overflow-hidden">
                      <img
                        src={court.image}
                        alt={court.name}
                        loading="eager"
                        decoding="async"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />

                      <span className="absolute top-3 left-3 rounded-full bg-black/65 px-2.5 py-0.5 text-[10px] font-bold text-[#C5F04A] backdrop-blur-md">
                        {court.tag}
                      </span>
                      <span className="font-mono-code absolute top-3 right-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-extrabold text-[#0E1713]">
                        {court.code}
                      </span>
                      <span className="absolute bottom-2.5 left-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold text-[#0E1713]">
                        {court.environment} • {availCount} slot tersedia
                      </span>
                    </div>

                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display text-[16px] font-extrabold">
                            {court.name}
                          </h3>
                          <p
                            className={`mt-0.5 text-[11px] ${
                              active && !isNight ? 'text-white/70' : mutedText
                            }`}
                          >
                            {court.surface} • Maks {court.maxPlayers} pemain
                          </p>
                        </div>
                        {active && (
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C5F04A] text-[#0E1713]">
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
                          <span className="font-display text-[16px] font-extrabold">
                            {formatRupiah(court.offPeakPrice)}
                          </span>
                          <span
                            className={`text-[10.5px] ${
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
          </div>

          {/* Step 3: Real-Time Hourly Slot Grid */}
          <div className={`rounded-[28px] border p-5 shadow-xs ${cardSurface}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="h-4.5 w-4.5 text-[#D8572A]" />
                <h2 className="font-display text-[17px] font-extrabold">
                  3. Pilih Slot Jam — {activeCourt.name}
                </h2>
              </div>
              <span className={`text-[11px] font-semibold ${mutedText}`}>
                Bisa pilih hingga 4 jam sekaligus
              </span>
            </div>

            {/* Legend */}
            <div className="mt-3 flex flex-wrap gap-3 text-[10.5px] font-semibold">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#C5F04A] ring-1 ring-black/20" />
                Terpilih
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#D8572A]" />
                Peak Hour (17–21)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-400" />
                Sudah Dibooking
              </span>
              <span className="flex items-center gap-1.5">
                <Wrench className="h-3 w-3 text-amber-500" />
                Maintenance (Admin)
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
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
                    whileTap={disabled ? undefined : { scale: 0.95 }}
                    onClick={() => handleToggleHour(hour)}
                    className={`relative flex flex-col items-center justify-center rounded-2xl border px-2 py-2.5 transition ${
                      isSelected
                        ? 'cursor-pointer border-[#0E1713] bg-[#0E1713] text-white shadow-md ring-2 ring-[#C5F04A]'
                        : slot.kind === 'booked'
                          ? isNight
                            ? 'cursor-not-allowed border-white/5 bg-white/4 text-white/30'
                            : 'cursor-not-allowed border-black/5 bg-black/5 text-black/35'
                          : slot.kind === 'blocked'
                            ? 'cursor-not-allowed border-amber-500/30 bg-amber-500/10 text-amber-700'
                            : isNight
                              ? 'cursor-pointer border-white/12 bg-white/6 text-white hover:border-[#C5F04A]/60'
                              : 'cursor-pointer border-black/10 bg-[#F6F5F0] text-[#0E1713] hover:border-[#0E1713]'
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
          <div className={`rounded-[28px] border p-5 shadow-xs ${cardSurface}`}>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-[#D8572A]" />
              <h2 className="font-display text-[17px] font-extrabold">
                4. Sewa Perlengkapan &amp; Coach (Opsional)
              </h2>
            </div>

            <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {EQUIPMENT_ADDONS.map((addon) => {
                const checked = selectedAddons.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => handleToggleAddon(addon.id)}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                      checked
                        ? isNight
                          ? 'border-[#C5F04A] bg-[#C5F04A]/12 text-white'
                          : 'border-[#0E1713] bg-[#0E1713] text-white'
                        : isNight
                          ? 'border-white/10 bg-white/5 text-white hover:border-white/25'
                          : 'border-black/8 bg-[#F6F5F0] text-[#0E1713] hover:border-black/20'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[12.5px] font-extrabold">
                        {addon.icon === 'chill' && <Coffee className="h-3.5 w-3.5 text-[#C5F04A]" />}
                        <span className="truncate">{addon.name}</span>
                      </div>
                      <p
                        className={`mt-0.5 truncate text-[11px] ${
                          checked && !isNight ? 'text-white/70' : mutedText
                        }`}
                      >
                        {addon.subtitle}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <div
                        className={`text-[12px] font-extrabold ${
                          checked ? 'text-[#C5F04A]' : ''
                        }`}
                      >
                        +{formatRupiah(addon.price)}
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
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 4 Columns: Sticky Live Booking Summary */}
        <aside className="lg:sticky lg:top-24 lg:col-span-4">
          <div className={`rounded-[30px] border p-5 shadow-md ${cardSurface}`}>
            <div className="flex items-center gap-3">
              <img
                src={activeCourt.image}
                alt={activeCourt.name}
                className="h-16 w-20 rounded-2xl object-cover"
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
              className={`mt-4 space-y-2 rounded-2xl p-3.5 text-[12px] ${
                isNight ? 'bg-white/6' : 'bg-[#F6F5F0]'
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
                className={`mt-3.5 flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-[11.5px] ${
                  isNight
                    ? 'border-[#C5F04A]/25 bg-[#C5F04A]/10 text-[#C5F04A]'
                    : 'border-[#0E1713]/12 bg-[#C5F04A]/35 text-[#0E1713]'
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
              className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0E1713] py-3.5 text-[13.5px] font-extrabold text-[#C5F04A] shadow-lg transition hover:bg-[#192822] disabled:cursor-not-allowed disabled:opacity-45"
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

      {/* Mobile Floating Bottom Summary Bar */}
      <div
        className={`fixed right-3 bottom-3 left-3 z-30 flex items-center justify-between gap-3 rounded-full border px-4 py-2.5 shadow-2xl backdrop-blur-xl lg:hidden ${
          isNight
            ? 'border-white/15 bg-[#0E1713]/95 text-white'
            : 'border-black/10 bg-[#0E1713] text-white'
        }`}
      >
        <div className="min-w-0 pl-1">
          <div className="truncate text-[11px] text-white/70">
            {activeCourt.name} •{' '}
            {validSelectedHours.length > 0
              ? formatHourRange(validSelectedHours)
              : 'Pilih jam'}
          </div>
          <div className="font-display text-[15px] font-extrabold text-[#C5F04A]">
            {formatRupiah(subtotal)}{' '}
            <span className="text-[10.5px] font-medium text-white/70">
              (DP {formatRupiah(dpEstimate)})
            </span>
          </div>
        </div>
        <button
          type="button"
          disabled={validSelectedHours.length === 0}
          onClick={() =>
            onOpenCheckout({
              courtId: activeCourt.id,
              hours: validSelectedHours,
              addonIds: selectedAddons,
            })
          }
          className="shrink-0 cursor-pointer rounded-full bg-[#C5F04A] px-4 py-2 text-[12px] font-extrabold text-[#0E1713] disabled:opacity-40"
        >
          Bayar →
        </button>
      </div>
    </div>
  );
}
