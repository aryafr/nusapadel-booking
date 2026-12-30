export type AppRoleMode = 'member' | 'admin';
export type ThemeMode = 'day' | 'night';
export type SportType = 'padel' | 'badminton';
export type PaymentType = 'dp50' | 'full';
export type PaymentMethod = 'qris' | 'va' | 'member_balance';
export type BookingStatus = 'confirmed' | 'checked_in' | 'completed' | 'cancelled';
export type PaymentStatus = 'dp_paid' | 'paid_full' | 'refunded';

export interface ClubBranch {
  id: string;
  name: string;
  shortName: string;
  city: string;
  address: string;
  openHours: string;
  rating: number;
  facilities: string[];
}

export interface CourtItem {
  id: string;
  name: string;
  code: string;
  sport: SportType;
  environment: 'Indoor AC' | 'Semi-Outdoor' | 'VIP Lounge AC';
  surface: string;
  maxPlayers: number;
  offPeakPrice: number;
  peakPrice: number;
  image: string;
  tag: string;
  description: string;
}

export interface EquipmentAddon {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  icon: 'racket' | 'ball' | 'coach' | 'chill';
}

export interface BookingVoucher {
  code: string;
  title: string;
  description: string;
  type: 'percent' | 'fixed';
  value: number;
  minSpend: number;
  morningOnly?: boolean;
}

export interface BookingRecord {
  id: string;
  code: string;
  gatePin: string;
  clubId: string;
  courtId: string;
  dateIso: string; // YYYY-MM-DD
  hours: number[]; // e.g. [18, 19] -> 18:00 - 20:00
  customerName: string;
  customerPhone: string;
  playerCount: number;
  addonIds: string[];
  subtotal: number;
  discount: number;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  paymentType: PaymentType;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  voucherCode?: string;
  status: BookingStatus;
  source: 'online' | 'walk_in';
  createdAt: string;
  checkedInAt?: string;
  notes?: string;
}

export interface BlockedSlot {
  id: string;
  clubId: string;
  courtId: string;
  dateIso: string;
  hour: number;
  reason: string;
}

export interface DailyRevenuePoint {
  label: string;
  dateIso: string;
  revenue: number;
  bookingsCount: number;
  occupancyPct: number;
}
