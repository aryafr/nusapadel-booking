import {
  BOOKING_VOUCHERS,
  COURTS,
  EQUIPMENT_ADDONS,
  OPERATING_HOURS,
  formatHourRange,
  getDateIsoOffset,
  isPeakHour,
} from '../data/clubs';
import type {
  BlockedSlot,
  BookingRecord,
  BookingStatus,
  DailyRevenuePoint,
  PaymentMethod,
  PaymentType,
} from '../types/booking';

const STORAGE_KEY = 'nusapadel_club_os_v1';

export interface ClubDatabase {
  bookings: BookingRecord[];
  blockedSlots: BlockedSlot[];
  memberBalance: number;
}

function buildInitialSeed(): ClubDatabase {
  const today = getDateIsoOffset(0);
  const tomorrow = getDateIsoOffset(1);

  const bookings: BookingRecord[] = [
    {
      id: 'bk-seed-1',
      code: 'NSP-8421',
      gatePin: '4920',
      clubId: 'kemang',
      courtId: 'court-panoramic',
      dateIso: today,
      hours: [8, 9],
      customerName: 'Dimas Pradipta',
      customerPhone: '0812-8834-2190',
      playerCount: 4,
      addonIds: ['raket-carbon', 'chill-pack'],
      subtotal: 745000,
      discount: 128000,
      totalAmount: 617000,
      paidAmount: 617000,
      remainingAmount: 0,
      paymentType: 'full',
      paymentMethod: 'qris',
      paymentStatus: 'paid_full',
      voucherCode: 'MORNINGCLUB',
      status: 'completed',
      source: 'online',
      createdAt: '07:15',
      checkedInAt: '07:54',
    },
    {
      id: 'bk-seed-2',
      code: 'NSP-8422',
      gatePin: '7183',
      clubId: 'kemang',
      courtId: 'court-panoramic',
      dateIso: today,
      hours: [18, 19],
      customerName: 'Nadia Kusuma',
      customerPhone: '0811-9023-4411',
      playerCount: 4,
      addonIds: ['bola-padel'],
      subtotal: 855000,
      discount: 50000,
      totalAmount: 805000,
      paidAmount: 402500,
      remainingAmount: 402500,
      paymentType: 'dp50',
      paymentMethod: 'qris',
      paymentStatus: 'dp_paid',
      voucherCode: 'MEMBER50',
      status: 'confirmed',
      source: 'online',
      createdAt: '09:40',
      notes: 'Minta bola baru ya min',
    },
    {
      id: 'bk-seed-3',
      code: 'NSP-8423',
      gatePin: '3309',
      clubId: 'kemang',
      courtId: 'court-clay',
      dateIso: today,
      hours: [16, 17],
      customerName: 'Raka Mahendra',
      customerPhone: '0813-7712-9088',
      playerCount: 4,
      addonIds: ['coach-sparring'],
      subtotal: 800000,
      discount: 0,
      totalAmount: 800000,
      paidAmount: 800000,
      remainingAmount: 0,
      paymentType: 'full',
      paymentMethod: 'va',
      paymentStatus: 'paid_full',
      status: 'checked_in',
      source: 'online',
      createdAt: '11:05',
      checkedInAt: '15:52',
    },
    {
      id: 'bk-seed-4',
      code: 'NSP-8424',
      gatePin: '6052',
      clubId: 'kemang',
      courtId: 'court-vip',
      dateIso: today,
      hours: [19, 20],
      customerName: 'Komunitas Padel SCBD',
      customerPhone: '0815-6620-1180',
      playerCount: 4,
      addonIds: ['chill-pack', 'bola-padel'],
      subtotal: 1040000,
      discount: 50000,
      totalAmount: 990000,
      paidAmount: 495000,
      remainingAmount: 495000,
      paymentType: 'dp50',
      paymentMethod: 'qris',
      paymentStatus: 'dp_paid',
      voucherCode: 'MEMBER50',
      status: 'confirmed',
      source: 'online',
      createdAt: '12:18',
      notes: 'Nyalakan kamera replay & scoreboard',
    },
    {
      id: 'bk-seed-5',
      code: 'NSP-8425',
      gatePin: '2814',
      clubId: 'kemang',
      courtId: 'court-badminton',
      dateIso: today,
      hours: [10, 11],
      customerName: 'Budi Hartono',
      customerPhone: '0818-5510-7742',
      playerCount: 4,
      addonIds: [],
      subtotal: 220000,
      discount: 0,
      totalAmount: 220000,
      paidAmount: 220000,
      remainingAmount: 0,
      paymentType: 'full',
      paymentMethod: 'qris',
      paymentStatus: 'paid_full',
      status: 'completed',
      source: 'walk_in',
      createdAt: '09:30',
      checkedInAt: '09:58',
    },
    {
      id: 'bk-seed-6',
      code: 'NSP-8426',
      gatePin: '9147',
      clubId: 'kemang',
      courtId: 'court-badminton',
      dateIso: today,
      hours: [18, 19],
      customerName: 'Siti Rahma & Tim',
      customerPhone: '0812-3401-9981',
      playerCount: 4,
      addonIds: ['chill-pack'],
      subtotal: 335000,
      discount: 50250,
      totalAmount: 284750,
      paidAmount: 142500,
      remainingAmount: 142250,
      paymentType: 'dp50',
      paymentMethod: 'qris',
      paymentStatus: 'dp_paid',
      voucherCode: 'PADELFIRST',
      status: 'confirmed',
      source: 'online',
      createdAt: '13:12',
    },
    {
      id: 'bk-seed-7',
      code: 'NSP-8427',
      gatePin: '5512',
      clubId: 'senopati',
      courtId: 'court-panoramic',
      dateIso: today,
      hours: [17, 18],
      customerName: 'Kevin Wijaya',
      customerPhone: '0817-9910-3321',
      playerCount: 4,
      addonIds: ['raket-carbon'],
      subtotal: 820000,
      discount: 0,
      totalAmount: 820000,
      paidAmount: 820000,
      remainingAmount: 0,
      paymentType: 'full',
      paymentMethod: 'qris',
      paymentStatus: 'paid_full',
      status: 'checked_in',
      source: 'online',
      createdAt: '10:25',
      checkedInAt: '16:50',
    },
    {
      id: 'bk-seed-8',
      code: 'NSP-8428',
      gatePin: '1498',
      clubId: 'canggu',
      courtId: 'court-clay',
      dateIso: today,
      hours: [17, 18],
      customerName: 'Elena Vance',
      customerPhone: '0819-3312-4091',
      playerCount: 4,
      addonIds: ['chill-pack'],
      subtotal: 725000,
      discount: 0,
      totalAmount: 725000,
      paidAmount: 725000,
      remainingAmount: 0,
      paymentType: 'full',
      paymentMethod: 'qris',
      paymentStatus: 'paid_full',
      status: 'confirmed',
      source: 'online',
      createdAt: '11:45',
    },
    {
      id: 'bk-seed-9',
      code: 'NSP-8429',
      gatePin: '8024',
      clubId: 'kemang',
      courtId: 'court-panoramic',
      dateIso: tomorrow,
      hours: [19, 20],
      customerName: 'Fajar Nugroho',
      customerPhone: '0812-7745-8820',
      playerCount: 4,
      addonIds: ['bola-padel'],
      subtotal: 855000,
      discount: 0,
      totalAmount: 855000,
      paidAmount: 427500,
      remainingAmount: 427500,
      paymentType: 'dp50',
      paymentMethod: 'va',
      paymentStatus: 'dp_paid',
      status: 'confirmed',
      source: 'online',
      createdAt: '14:10',
    },
  ];

  const blockedSlots: BlockedSlot[] = [
    {
      id: 'blk-1',
      clubId: 'kemang',
      courtId: 'court-clay',
      dateIso: today,
      hour: 13,
      reason: 'Perawatan Pasir & Kaca Rutin',
    },
  ];

  return {
    bookings,
    blockedSlots,
    memberBalance: 1250000,
  };
}

export function loadClubDb(): ClubDatabase {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ClubDatabase;
      if (Array.isArray(parsed?.bookings) && Array.isArray(parsed?.blockedSlots)) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage error
  }
  const fresh = buildInitialSeed();
  saveClubDb(fresh);
  return fresh;
}

export function saveClubDb(db: ClubDatabase): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore quota errors
  }
}

export function resetClubDb(): ClubDatabase {
  const fresh = buildInitialSeed();
  saveClubDb(fresh);
  return fresh;
}

export function calculateCourtCost(courtId: string, hours: number[]): number {
  const court = COURTS.find((c) => c.id === courtId);
  if (!court) return 0;
  return hours.reduce(
    (sum, h) => sum + (isPeakHour(h) ? court.peakPrice : court.offPeakPrice),
    0
  );
}

export function calculateAddonsCost(addonIds: string[]): number {
  return addonIds.reduce((sum, id) => {
    const item = EQUIPMENT_ADDONS.find((a) => a.id === id);
    return sum + (item?.price ?? 0);
  }, 0);
}

export function calculateVoucherDiscount(
  voucherCode: string | undefined,
  subtotal: number,
  hours: number[]
): { discount: number; valid: boolean; reason?: string } {
  if (!voucherCode?.trim()) return { discount: 0, valid: false };
  const clean = voucherCode.trim().toUpperCase();
  const voucher = BOOKING_VOUCHERS.find((v) => v.code === clean);
  if (!voucher) return { discount: 0, valid: false, reason: 'Kode promo tidak ditemukan' };
  if (subtotal < voucher.minSpend) {
    return {
      discount: 0,
      valid: false,
      reason: `Minimal transaksi Rp ${voucher.minSpend.toLocaleString('id-ID')}`,
    };
  }
  if (voucher.morningOnly && hours.some((h) => h >= 14)) {
    return {
      discount: 0,
      valid: false,
      reason: 'Khusus slot pagi 07:00 – 14:00',
    };
  }
  const discount =
    voucher.type === 'percent'
      ? Math.round((subtotal * voucher.value) / 100)
      : Math.min(subtotal, voucher.value);
  return { discount, valid: true };
}

export function getSlotState(
  db: ClubDatabase,
  clubId: string,
  courtId: string,
  dateIso: string,
  hour: number
):
  | { kind: 'available' }
  | { kind: 'booked'; booking: BookingRecord }
  | { kind: 'blocked'; block: BlockedSlot } {
  const block = db.blockedSlots.find(
    (b) =>
      b.clubId === clubId &&
      b.courtId === courtId &&
      b.dateIso === dateIso &&
      b.hour === hour
  );
  if (block) return { kind: 'blocked', block };

  const booking = db.bookings.find(
    (bk) =>
      bk.status !== 'cancelled' &&
      bk.clubId === clubId &&
      bk.courtId === courtId &&
      bk.dateIso === dateIso &&
      bk.hours.includes(hour)
  );
  if (booking) return { kind: 'booked', booking };

  return { kind: 'available' };
}

export function createBookingRecord(
  db: ClubDatabase,
  input: {
    clubId: string;
    courtId: string;
    dateIso: string;
    hours: number[];
    customerName: string;
    customerPhone: string;
    playerCount: number;
    addonIds: string[];
    paymentType: PaymentType;
    paymentMethod: PaymentMethod;
    voucherCode?: string;
    source?: 'online' | 'walk_in';
    notes?: string;
  }
): { db: ClubDatabase; booking: BookingRecord } {
  const sortedHours = [...input.hours].sort((a, b) => a - b);
  const courtCost = calculateCourtCost(input.courtId, sortedHours);
  const addonsCost = calculateAddonsCost(input.addonIds);
  const subtotal = courtCost + addonsCost;
  const { discount, valid } = calculateVoucherDiscount(
    input.voucherCode,
    subtotal,
    sortedHours
  );
  const totalAmount = Math.max(0, subtotal - discount);
  const paidAmount =
    input.paymentType === 'dp50' ? Math.ceil(totalAmount * 0.5) : totalAmount;
  const remainingAmount = Math.max(0, totalAmount - paidAmount);

  const nowStr = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const code = `NSP-${Math.floor(1000 + Math.random() * 9000)}`;
  const gatePin = String(Math.floor(1000 + Math.random() * 9000));

  const booking: BookingRecord = {
    id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    code,
    gatePin,
    clubId: input.clubId,
    courtId: input.courtId,
    dateIso: input.dateIso,
    hours: sortedHours,
    customerName: input.customerName.trim() || 'Arya Fathul',
    customerPhone: input.customerPhone.trim() || '0822-2078-8248',
    playerCount: input.playerCount,
    addonIds: input.addonIds,
    subtotal,
    discount: valid ? discount : 0,
    totalAmount,
    paidAmount,
    remainingAmount,
    paymentType: input.paymentType,
    paymentMethod: input.paymentMethod,
    paymentStatus: input.paymentType === 'dp50' ? 'dp_paid' : 'paid_full',
    voucherCode: valid ? input.voucherCode?.trim().toUpperCase() : undefined,
    status: input.source === 'walk_in' ? 'checked_in' : 'confirmed',
    source: input.source ?? 'online',
    createdAt: nowStr,
    checkedInAt: input.source === 'walk_in' ? nowStr : undefined,
    notes: input.notes?.trim() || undefined,
  };

  const nextBalance =
    input.paymentMethod === 'member_balance'
      ? Math.max(0, db.memberBalance - paidAmount)
      : db.memberBalance;

  const nextDb: ClubDatabase = {
    ...db,
    memberBalance: nextBalance,
    bookings: [booking, ...db.bookings],
  };
  saveClubDb(nextDb);
  return { db: nextDb, booking };
}

export function updateBookingStatus(
  db: ClubDatabase,
  bookingId: string,
  nextStatus: BookingStatus
): ClubDatabase {
  const nowStr = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const nextDb: ClubDatabase = {
    ...db,
    bookings: db.bookings.map((bk) => {
      if (bk.id !== bookingId) return bk;
      return {
        ...bk,
        status: nextStatus,
        checkedInAt:
          nextStatus === 'checked_in' ? bk.checkedInAt ?? nowStr : bk.checkedInAt,
        paymentStatus: nextStatus === 'cancelled' ? 'refunded' : bk.paymentStatus,
      };
    }),
  };
  saveClubDb(nextDb);
  return nextDb;
}

export function settleBookingBalance(
  db: ClubDatabase,
  bookingId: string
): ClubDatabase {
  const nextDb: ClubDatabase = {
    ...db,
    bookings: db.bookings.map((bk) => {
      if (bk.id !== bookingId) return bk;
      return {
        ...bk,
        paidAmount: bk.totalAmount,
        remainingAmount: 0,
        paymentStatus: 'paid_full',
      };
    }),
  };
  saveClubDb(nextDb);
  return nextDb;
}

export function toggleMaintenanceBlock(
  db: ClubDatabase,
  clubId: string,
  courtId: string,
  dateIso: string,
  hour: number,
  reason = 'Maintenance Lapangan'
): ClubDatabase {
  const existing = db.blockedSlots.find(
    (b) =>
      b.clubId === clubId &&
      b.courtId === courtId &&
      b.dateIso === dateIso &&
      b.hour === hour
  );

  const nextBlocked = existing
    ? db.blockedSlots.filter((b) => b.id !== existing.id)
    : [
        ...db.blockedSlots,
        {
          id: `blk-${Date.now()}`,
          clubId,
          courtId,
          dateIso,
          hour,
          reason,
        },
      ];

  const nextDb: ClubDatabase = { ...db, blockedSlots: nextBlocked };
  saveClubDb(nextDb);
  return nextDb;
}

export function buildWeeklyRevenueSeries(
  db: ClubDatabase,
  clubId: string
): DailyRevenuePoint[] {
  const today = getDateIsoOffset(0);
  // Historical baselines for past 5 days + live calculated today & tomorrow!
  const historical = [
    { offset: -5, rev: 4120000, count: 7, occ: 62 },
    { offset: -4, rev: 5380000, count: 9, occ: 74 },
    { offset: -3, rev: 4850000, count: 8, occ: 68 },
    { offset: -2, rev: 6720000, count: 11, occ: 84 },
    { offset: -1, rev: 7490000, count: 12, occ: 90 },
  ];

  const series: DailyRevenuePoint[] = historical.map((item) => {
    const iso = getDateIsoOffset(item.offset);
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return {
      label: dt.toLocaleDateString('id-ID', { weekday: 'short' }),
      dateIso: iso,
      revenue: item.rev,
      bookingsCount: item.count,
      occupancyPct: item.occ,
    };
  });

  // Live today & tomorrow
  for (const offset of [0, 1]) {
    const iso = getDateIsoOffset(offset);
    const dayBookings = db.bookings.filter(
      (b) => b.clubId === clubId && b.dateIso === iso && b.status !== 'cancelled'
    );
    const bookedHours = dayBookings.reduce((s, b) => s + b.hours.length, 0);
    const totalSlots = COURTS.length * OPERATING_HOURS.length;
    const rev = dayBookings.reduce((s, b) => s + b.paidAmount, 0);
    series.push({
      label: iso === today ? 'Hari Ini' : 'Besok',
      dateIso: iso,
      revenue: rev,
      bookingsCount: dayBookings.length,
      occupancyPct: Math.min(100, Math.round((bookedHours / totalSlots) * 100)),
    });
  }

  return series;
}

export function exportBookingsToCsv(bookings: BookingRecord[]): void {
  const header = [
    'Kode Booking',
    'Tanggal',
    'Jam',
    'Lapangan',
    'Nama Tamu',
    'Telepon',
    'Total (Rp)',
    'Dibayar (Rp)',
    'Sisa DP (Rp)',
    'Status Bayar',
    'Status Check-In',
    'Sumber',
  ];

  const rows = bookings.map((bk) => {
    const court = COURTS.find((c) => c.id === bk.courtId)?.name ?? bk.courtId;
    return [
      bk.code,
      bk.dateIso,
      formatHourRange(bk.hours),
      court,
      bk.customerName,
      bk.customerPhone,
      bk.totalAmount,
      bk.paidAmount,
      bk.remainingAmount,
      bk.paymentStatus,
      bk.status,
      bk.source,
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(',');
  });

  const csvContent = [header.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `NusaPadel-Laporan-${getDateIsoOffset(0)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
