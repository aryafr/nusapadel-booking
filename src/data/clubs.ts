import type {
  BookingVoucher,
  ClubBranch,
  CourtItem,
  EquipmentAddon,
} from '../types/booking';

export const OPERATING_HOURS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];

export function isPeakHour(hour: number): boolean {
  return hour >= 17 && hour <= 21;
}

export const CLUB_BRANCHES: ClubBranch[] = [
  {
    id: 'kemang',
    name: 'NusaPadel Kemang Social Club',
    shortName: 'Kemang Jaksel',
    city: 'Jakarta Selatan',
    address: 'Jl. Kemang Raya No. 88, Bangka, Jakarta Selatan',
    openHours: '07:00 – 22:00 WIB',
    rating: 4.9,
    facilities: ['Shower & Locker', 'Specialty Coffee Bar', 'Pro Shop', 'Free Valet'],
  },
  {
    id: 'senopati',
    name: 'NusaPadel Senopati Sky Court',
    shortName: 'Senopati SCBD',
    city: 'Jakarta Selatan',
    address: 'Jl. Senopati No. 42, Kebayoran Baru, Jakarta',
    openHours: '07:00 – 22:00 WIB',
    rating: 4.9,
    facilities: ['Rooftop Lounge', 'Ice Bath Recovery', 'Pro Shop', 'Physio Corner'],
  },
  {
    id: 'canggu',
    name: 'NusaPadel Canggu Tropical Hub',
    shortName: 'Canggu Bali',
    city: 'Badung, Bali',
    address: 'Jl. Pantai Batu Bolong No. 118, Canggu, Bali',
    openHours: '07:00 – 22:00 WITA',
    rating: 5.0,
    facilities: ['Tropical Pool Club', 'Smoothie Bar', 'Coach Academy', 'Surf & Sport Locker'],
  },
];

export const COURTS: CourtItem[] = [
  {
    id: 'court-panoramic',
    name: 'Center Court 01',
    code: 'PDL-01',
    sport: 'padel',
    environment: 'Indoor AC',
    surface: 'Blue Mondo WPT Turf',
    maxPlayers: 4,
    offPeakPrice: 320000,
    peakPrice: 380000,
    image: './assets/court-panoramic.webp',
    tag: 'Paling Populer',
    description:
      'Lapangan padel indoor ber-AC dengan kaca panoramik frameless, pencahayaan LED anti-silau, dan karpet Mondo standar World Padel Tour.',
  },
  {
    id: 'court-clay',
    name: 'Sunset Clay 02',
    code: 'PDL-02',
    sport: 'padel',
    environment: 'Semi-Outdoor',
    surface: 'Terracotta Sand Turf',
    maxPlayers: 4,
    offPeakPrice: 280000,
    peakPrice: 340000,
    image: './assets/court-clay.webp',
    tag: 'Golden Hour',
    description:
      'Lapangan semi-outdoor berkanopi baja matte dengan sirkulasi udara tropis alami dan nuansa terracotta hangat—favorit sesi sore.',
  },
  {
    id: 'court-vip',
    name: 'VIP Match Arena 03',
    code: 'PDL-VIP',
    sport: 'padel',
    environment: 'VIP Lounge AC',
    surface: 'Emerald Pro Mondo',
    maxPlayers: 4,
    offPeakPrice: 380000,
    peakPrice: 450000,
    image: './assets/court-vip.webp',
    tag: 'Scoreboard + Lounge',
    description:
      'Arena privat dilengkapi digital scoreboard otomatis, kamera replay poin, dan private viewing lounge untuk mabar komunitas atau turnamen mini.',
  },
  {
    id: 'court-badminton',
    name: 'Badminton Pro Hall A',
    code: 'BDM-A',
    sport: 'badminton',
    environment: 'Indoor AC',
    surface: 'BWF Tournament Mat',
    maxPlayers: 4,
    offPeakPrice: 110000,
    peakPrice: 145000,
    image: './assets/court-badminton.webp',
    tag: 'BWF Standard',
    description:
      'Karpet badminton standar turnamen BWF empuk anti-cedera lutut dengan lampu plafon tinggi bebas silau dan dinding akustik kayu.',
  },
];

export const EQUIPMENT_ADDONS: EquipmentAddon[] = [
  {
    id: 'raket-carbon',
    name: 'Sewa Raket Carbon Pro (2 pcs)',
    subtitle: 'Babolat / Bullpadel / Yonex Pro',
    price: 60000,
    icon: 'racket',
  },
  {
    id: 'bola-padel',
    name: 'Tabung Bola / Shuttlecock Baru',
    subtitle: '3 bola padel pressurized / 1 slop',
    price: 95000,
    icon: 'ball',
  },
  {
    id: 'coach-sparring',
    name: 'Coach / Sparring Partner',
    subtitle: 'Sesi 1 jam + evaluasi teknik',
    price: 180000,
    icon: 'coach',
  },
  {
    id: 'chill-pack',
    name: 'Recovery Chill Pack',
    subtitle: '4 botol isotonik + 4 handuk dingin',
    price: 45000,
    icon: 'chill',
  },
];

export const BOOKING_VOUCHERS: BookingVoucher[] = [
  {
    code: 'PADELFIRST',
    title: 'Diskon 15% Main Pertama',
    description: 'Berlaku semua lapangan, minimal Rp 150.000',
    type: 'percent',
    value: 15,
    minSpend: 150000,
  },
  {
    code: 'MORNINGCLUB',
    title: 'Morning Club 20% OFF',
    description: 'Khusus slot jam santai pagi (07:00 – 14:00)',
    type: 'percent',
    value: 20,
    minSpend: 100000,
    morningOnly: true,
  },
  {
    code: 'MEMBER50',
    title: 'Potongan Member Rp 50.000',
    description: 'Minimal booking Rp 300.000 di semua cabang',
    type: 'fixed',
    value: 50000,
    minSpend: 300000,
  },
];

export function formatRupiah(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
}

export function formatHourRange(hours: number[]): string {
  if (hours.length === 0) return '-';
  const sorted = [...hours].sort((a, b) => a - b);
  const start = String(sorted[0]).padStart(2, '0');
  const end = String(sorted[sorted.length - 1] + 1).padStart(2, '0');
  return `${start}:00 – ${end}:00`;
}

export function getDateIsoOffset(offsetDays: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatIndonesianDate(dateIso: string): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getUpcomingDates(days = 7): {
  dateIso: string;
  dayName: string;
  dayNum: string;
  monthShort: string;
  isToday: boolean;
  isWeekend: boolean;
}[] {
  const list = [];
  for (let i = 0; i < days; i++) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + i);
    const iso = getDateIsoOffset(i);
    const dayIdx = d.getDay();
    list.push({
      dateIso: iso,
      dayName:
        i === 0
          ? 'Hari Ini'
          : i === 1
            ? 'Besok'
            : d.toLocaleDateString('id-ID', { weekday: 'short' }),
      dayNum: String(d.getDate()),
      monthShort: d.toLocaleDateString('id-ID', { month: 'short' }),
      isToday: i === 0,
      isWeekend: dayIdx === 0 || dayIdx === 6,
    });
  }
  return list;
}
