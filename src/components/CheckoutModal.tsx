import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Building2,
  Check,
  CreditCard,
  QrCode,
  ShieldCheck,
  Tag,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  BOOKING_VOUCHERS,
  CLUB_BRANCHES,
  COURTS,
  EQUIPMENT_ADDONS,
  formatHourRange,
  formatIndonesianDate,
  formatRupiah,
} from '../data/clubs';
import {
  calculateAddonsCost,
  calculateCourtCost,
  calculateVoucherDiscount,
} from '../lib/bookingStore';
import type { PaymentMethod, PaymentType } from '../types/booking';
import { QrCodeSvg } from './QrCodeSvg';

interface CheckoutModalProps {
  open: boolean;
  clubId: string;
  courtId: string;
  dateIso: string;
  hours: number[];
  addonIds: string[];
  memberBalance: number;
  onClose: () => void;
  onConfirm: (payload: {
    customerName: string;
    customerPhone: string;
    playerCount: number;
    paymentType: PaymentType;
    paymentMethod: PaymentMethod;
    voucherCode?: string;
    notes?: string;
  }) => void;
}

export function CheckoutModal({
  open,
  clubId,
  courtId,
  dateIso,
  hours,
  addonIds,
  memberBalance,
  onClose,
  onConfirm,
}: CheckoutModalProps) {
  const [customerName, setCustomerName] = useState('Arya Fathul Ramadhan');
  const [customerPhone, setCustomerPhone] = useState('0822-2078-8248');
  const [playerCount, setPlayerCount] = useState(4);
  const [paymentType, setPaymentType] = useState<PaymentType>('dp50');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qris');
  const [voucherCode, setVoucherCode] = useState('PADELFIRST');
  const [notes, setNotes] = useState('');

  if (!open) return null;

  const club = CLUB_BRANCHES.find((c) => c.id === clubId);
  const court = COURTS.find((c) => c.id === courtId);
  const addons = EQUIPMENT_ADDONS.filter((a) => addonIds.includes(a.id));

  const courtCost = calculateCourtCost(courtId, hours);
  const addonsCost = calculateAddonsCost(addonIds);
  const subtotal = courtCost + addonsCost;
  const voucherRes = calculateVoucherDiscount(voucherCode, subtotal, hours);
  const totalAmount = Math.max(0, subtotal - (voucherRes.valid ? voucherRes.discount : 0));
  const payNow = paymentType === 'dp50' ? Math.ceil(totalAmount * 0.5) : totalAmount;
  const remaining = Math.max(0, totalAmount - payNow);
  const perPerson = Math.ceil(totalAmount / Math.max(1, playerCount));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onConfirm({
      customerName,
      customerPhone,
      playerCount,
      paymentType,
      paymentMethod,
      voucherCode: voucherRes.valid ? voucherCode : undefined,
      notes,
    });
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        onClick={onClose}
      >
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className="no-scrollbar max-h-[92vh] w-full max-w-[520px] overflow-y-auto rounded-t-[32px] bg-[#F6F5F0] p-6 text-[#0E1713] shadow-2xl sm:rounded-[32px]"
        >
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0E1713] px-3 py-1 text-[10.5px] font-bold text-[#C5F04A]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Konfirmasi &amp; Pembayaran Instan
              </span>
              <h3 className="font-display mt-2 text-[22px] font-extrabold">
                {court?.name} • {formatHourRange(hours)}
              </h3>
              <p className="text-[12.5px] text-[#5C6660]">
                {club?.shortName} • {formatIndonesianDate(dateIso)} ({hours.length} jam)
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup checkout"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/6 text-[#0E1713] hover:bg-black/12"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Guest Identity */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#5C6660]">
                Nama Pemesan
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-black/12 bg-white px-3.5 py-2.5 text-[13px] font-semibold text-[#0E1713] focus:border-[#0E1713] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#5C6660]">
                No. WhatsApp (E-Ticket)
              </label>
              <input
                type="text"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="mt-1 w-full rounded-xl border border-black/12 bg-white px-3.5 py-2.5 text-[13px] font-semibold text-[#0E1713] focus:border-[#0E1713] focus:outline-none"
              />
            </div>
          </div>

          {/* Split Bill 4-Player Selector */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/8 bg-white px-4 py-3">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#D8572A]" />
              <div>
                <div className="text-[12px] font-bold text-[#0E1713]">
                  Split Bill Mabar ({playerCount} Pemain)
                </div>
                <div className="text-[11px] text-[#5C6660]">
                  Estimasi patungan:{' '}
                  <strong className="text-[#0E1713]">
                    {formatRupiah(perPerson)} / orang
                  </strong>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {[2, 4, 6].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setPlayerCount(cnt)}
                  className={`h-8 w-8 cursor-pointer rounded-full text-[12px] font-bold transition ${
                    playerCount === cnt
                      ? 'bg-[#0E1713] text-[#C5F04A]'
                      : 'bg-[#F0EFEA] text-[#0E1713] hover:bg-black/10'
                  }`}
                >
                  {cnt}
                </button>
              ))}
            </div>
          </div>

          {/* Payment Type: DP 50% vs Full 100% */}
          <div className="mt-4">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#5C6660]">
              Skema Pembayaran
            </label>
            <div className="mt-1.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPaymentType('dp50')}
                className={`cursor-pointer rounded-2xl border p-3 text-left transition ${
                  paymentType === 'dp50'
                    ? 'border-[#0E1713] bg-[#0E1713] text-white'
                    : 'border-black/10 bg-white text-[#0E1713] hover:border-black/25'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-extrabold">Bayar DP 50%</span>
                  {paymentType === 'dp50' && (
                    <span className="rounded-full bg-[#C5F04A] px-2 py-0.5 text-[9.5px] font-extrabold text-[#0E1713]">
                      Populer
                    </span>
                  )}
                </div>
                <p
                  className={`mt-1 text-[11px] ${
                    paymentType === 'dp50' ? 'text-white/75' : 'text-[#5C6660]'
                  }`}
                >
                  Kunci slot sekarang, sisa dilunasi saat check-in.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentType('full')}
                className={`cursor-pointer rounded-2xl border p-3 text-left transition ${
                  paymentType === 'full'
                    ? 'border-[#0E1713] bg-[#0E1713] text-white'
                    : 'border-black/10 bg-white text-[#0E1713] hover:border-black/25'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-extrabold">Bayar Lunas 100%</span>
                  {paymentType === 'full' && (
                    <Check className="h-4 w-4 text-[#C5F04A]" />
                  )}
                </div>
                <p
                  className={`mt-1 text-[11px] ${
                    paymentType === 'full' ? 'text-white/75' : 'text-[#5C6660]'
                  }`}
                >
                  Langsung masuk lapangan tanpa antre kasir.
                </p>
              </button>
            </div>
          </div>

          {/* Voucher Chips */}
          <div className="mt-4">
            <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5C6660]">
              <Tag className="h-3.5 w-3.5 text-[#D8572A]" />
              Voucher Promo
            </label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {BOOKING_VOUCHERS.map((v) => {
                const active = voucherCode === v.code;
                return (
                  <button
                    key={v.code}
                    type="button"
                    onClick={() => setVoucherCode(active ? '' : v.code)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                      active
                        ? 'border-[#D8572A] bg-[#D8572A] text-white'
                        : 'border-black/10 bg-white text-[#0E1713] hover:border-black/25'
                    }`}
                  >
                    {v.code} ({v.type === 'percent' ? `-${v.value}%` : `-Rp ${v.value / 1000}rb`})
                  </button>
                );
              })}
            </div>
            {voucherCode && !voucherRes.valid && voucherRes.reason && (
              <p className="mt-1 text-[11px] font-medium text-[#D8572A]">
                {voucherRes.reason}
              </p>
            )}
          </div>

          {/* Payment Method + Live QRIS Preview */}
          <div className="mt-4">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#5C6660]">
              Metode Pembayaran
            </label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {[
                { id: 'qris' as const, label: 'QRIS Instan', icon: QrCode },
                { id: 'va' as const, label: 'Virtual Account', icon: Building2 },
                { id: 'member_balance' as const, label: 'Saldo Member', icon: Wallet },
              ].map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl border px-2 py-2.5 text-[11px] font-bold transition ${
                      active
                        ? 'border-[#0E1713] bg-[#0E1713] text-[#C5F04A]'
                        : 'border-black/10 bg-white text-[#0E1713] hover:border-black/25'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'qris' && (
              <div className="mt-3 flex items-center gap-4 rounded-2xl border border-black/8 bg-white p-3.5">
                <QrCodeSvg value={`QRIS-NUSAPADEL-${payNow}`} size={86} />
                <div className="min-w-0 flex-1 text-[11.5px]">
                  <div className="font-extrabold text-[#0E1713]">
                    QRIS Dinamis • NusaPadel Club
                  </div>
                  <p className="mt-0.5 text-[#5C6660]">
                    Scan via GoPay, OVO, Dana, BCA Mobile, atau Livin&apos;. Otomatis terverifikasi &amp; langsung menerbitkan E-Ticket.
                  </p>
                </div>
              </div>
            )}

            {paymentMethod === 'member_balance' && (
              <div className="mt-2.5 flex items-center justify-between rounded-xl bg-emerald-50 px-3.5 py-2 text-[11.5px] font-semibold text-emerald-900">
                <span>Saldo Member Aktif</span>
                <span className="font-extrabold">{formatRupiah(memberBalance)}</span>
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="mt-3.5">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Catatan opsional (misal: minta raket grip tipis / bola baru)..."
              className="w-full rounded-xl border border-black/10 bg-white px-3.5 py-2 text-[12px] text-[#0E1713] placeholder-[#7B847E] focus:border-[#0E1713] focus:outline-none"
            />
          </div>

          {/* Price Breakdown */}
          <div className="mt-4 space-y-1.5 rounded-2xl border border-black/8 bg-white p-4 text-[12px]">
            <div className="flex justify-between">
              <span className="text-[#5C6660]">
                Sewa Lapangan ({hours.length} jam)
              </span>
              <span className="font-semibold">{formatRupiah(courtCost)}</span>
            </div>
            {addons.length > 0 && (
              <div className="flex justify-between">
                <span className="text-[#5C6660]">
                  Perlengkapan ({addons.length} item)
                </span>
                <span className="font-semibold">{formatRupiah(addonsCost)}</span>
              </div>
            )}
            {voucherRes.valid && voucherRes.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span className="font-semibold">Voucher {voucherCode}</span>
                <span className="font-bold">-{formatRupiah(voucherRes.discount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-black/8 pt-2 text-[13px] font-extrabold">
              <span>Total Transaksi</span>
              <span>{formatRupiah(totalAmount)}</span>
            </div>
            {remaining > 0 && (
              <div className="flex justify-between text-[11.5px] text-[#5C6660]">
                <span>Sisa pelunasan di lokasi</span>
                <span className="font-bold text-[#D8572A]">
                  {formatRupiah(remaining)}
                </span>
              </div>
            )}
          </div>

          {/* Submit CTA */}
          <motion.button
            type="submit"
            whileTap={{ scale: 0.98 }}
            className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0E1713] py-3.5 text-[13.5px] font-extrabold text-[#C5F04A] shadow-lg transition hover:bg-[#192822]"
          >
            <CreditCard className="h-4 w-4" />
            <span>
              Bayar {paymentType === 'dp50' ? 'DP 50% ' : 'Lunas '}
              {formatRupiah(payNow)} &amp; Terbitkan E-Ticket
            </span>
          </motion.button>
        </motion.form>
      </motion.div>
    </AnimatePresence>
  );
}
