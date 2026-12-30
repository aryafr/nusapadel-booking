import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  Layers,
  Mail,
  MessageCircle,
  Palette,
  Sparkles,
  X,
} from 'lucide-react';

interface CaseStudyDrawerProps {
  open: boolean;
  onClose: () => void;
}

const SWATCHES = [
  { name: 'Court Slate', hex: '#0E1713', role: 'Primary Dark / Admin OS' },
  { name: 'Tennis Lime', hex: '#C5F04A', role: 'Active Slot / Primary CTA' },
  { name: 'Clay Terracotta', hex: '#D8572A', role: 'Peak Hour / Accent' },
  { name: 'Crisp Chalk', hex: '#F6F5F0', role: 'Daylight Canvas' },
];

export function CaseStudyDrawer({ open, onClose }: CaseStudyDrawerProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  function handleCopyHex(hex: string) {
    navigator.clipboard?.writeText(hex).catch(() => {});
    setCopiedHex(hex);
    window.setTimeout(() => setCopiedHex(null), 1500);
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-sm sm:items-stretch sm:justify-end"
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 36, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="no-scrollbar safe-bottom flex max-h-[90dvh] w-full flex-col overflow-y-auto rounded-t-[30px] bg-[#F6F5F0] px-5 pt-3 pb-6 text-[#0E1713] shadow-2xl sm:h-full sm:max-h-none sm:max-w-[440px] sm:rounded-none sm:p-6"
          >
            <div className="mx-auto mb-2.5 h-1 w-10 shrink-0 rounded-full bg-black/15 sm:hidden" />

            <div className="flex items-start justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0E1713] px-3 py-1 text-[10.5px] font-bold text-[#C5F04A]">
                  <Sparkles className="h-3 w-3" />
                  Live Portfolio Case Study
                </span>
                <h2 className="font-display mt-2.5 text-[23px] font-extrabold sm:text-[24px]">
                  NusaPadel<span className="text-[#D8572A]">.</span> Club OS
                </h2>
                <p className="text-[12px] text-[#5C6660]">
                  Sistem Booking Lapangan Real-Time + Admin Dashboard
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup case study"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/6 hover:bg-black/12"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Interactive 4-Step Demo Guide */}
            <div className="mt-5 rounded-[22px] border border-black/8 bg-white p-4">
              <div className="flex items-center gap-1.5 text-[11.5px] font-extrabold uppercase tracking-wider text-[#D8572A]">
                <Layers className="h-3.5 w-3.5" />
                Yang Bisa Dicoba di Demo Ini
              </div>
              <ol className="mt-2.5 space-y-2 text-[12px] text-[#35403B]">
                <li>
                  <strong>1. Booking Real-Time:</strong> Pilih cabang, tanggal, 1–4 slot jam,
                  dan perlengkapan lalu cek fitur <strong>Split Bill 4 Pemain</strong>.
                </li>
                <li>
                  <strong>2. Bayar DP 50% / QRIS:</strong> Pakai kode{' '}
                  <code className="font-mono-code rounded bg-black/6 px-1.5 py-0.5 text-[11px] font-bold">
                    PADELFIRST
                  </code>{' '}
                  untuk langsung mencetak <strong>QR E-Ticket + Smart Gate PIN</strong>.
                </li>
                <li>
                  <strong>3. Sinkronisasi Admin OS:</strong> Pindah ke tab{' '}
                  <strong>Admin Club OS</strong> — booking Anda langsung muncul di KPI,
                  grafik omzet, dan matriks jadwal!
                </li>
                <li>
                  <strong>4. Check-In, Lunasi DP &amp; Maintenance:</strong> Klik{' '}
                  <em>Check-In</em>, <em>Lunasi DP</em>, blokir slot maintenance, atau{' '}
                  <em>Export CSV</em>.
                </li>
              </ol>
            </div>

            {/* Design System Swatches */}
            <div className="mt-4 rounded-[22px] border border-black/8 bg-white p-4">
              <div className="flex items-center gap-1.5 text-[11.5px] font-extrabold uppercase tracking-wider text-[#0E1713]">
                <Palette className="h-3.5 w-3.5 text-[#D8572A]" />
                Design System (Klik untuk Salin HEX)
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {SWATCHES.map((s) => (
                  <button
                    key={s.hex}
                    type="button"
                    onClick={() => handleCopyHex(s.hex)}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-black/8 bg-[#F6F5F0] p-2.5 text-left transition hover:border-black/25"
                  >
                    <span
                      className="h-8 w-8 shrink-0 rounded-lg border border-black/10"
                      style={{ backgroundColor: s.hex }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[11.5px] font-extrabold">{s.name}</div>
                      <div className="font-mono-code flex items-center gap-1 text-[10px] text-[#5C6660]">
                        {copiedHex === s.hex ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" />
                            Disalin
                          </>
                        ) : (
                          <>
                            {s.hex}
                            <Copy className="h-2.5 w-2.5 opacity-60" />
                          </>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              <p className="mt-2.5 text-[11px] text-[#5C6660]">
                Tipografi: <strong>Bricolage Grotesque</strong> (Display) •{' '}
                <strong>Plus Jakarta Sans</strong> (UI) •{' '}
                <strong>JetBrains Mono</strong> (Slots &amp; QR Codes)
              </p>
            </div>

            {/* Tech Stack */}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {[
                'React 19 + TypeScript',
                'Tailwind CSS v4',
                'Framer Motion',
                'Dual-Role Sync',
                '100% WebP Assets',
                'CSV Export',
              ].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[#0E1713]/8 px-3 py-1 text-[11px] font-bold text-[#0E1713]"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Author / Hire Me Card */}
            <div className="mt-auto pt-5">
              <div className="rounded-[24px] bg-[#0E1713] p-5 text-[#F6F5F0]">
                <div className="text-[10.5px] font-bold uppercase tracking-widest text-[#C5F04A]">
                  Designed, Built &amp; Deployed By
                </div>
                <h3 className="font-display mt-1 text-[20px] font-extrabold">
                  Arya Fathul Ramadhan
                </h3>
                <p className="text-[12px] text-white/70">
                  Full-Stack &amp; UI/UX Engineer • Design, Build &amp; Deploy
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2 text-[11.5px] font-bold">
                  <a
                    href="https://wa.me/6282220788248?text=Halo%20Arya%2C%20saya%20tertarik%20diskusi%20proyek%20web%20booking%20seperti%20NusaPadel!"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-full bg-[#C5F04A] py-2.5 text-[#0E1713] transition hover:opacity-90"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                  <a
                    href="https://www.linkedin.com/in/aryafathulramadhan/"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-full bg-white/12 py-2.5 text-white transition hover:bg-white/20"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    LinkedIn
                  </a>
                  <a
                    href="mailto:aryafr4@gmail.com"
                    className="flex items-center justify-center gap-1.5 rounded-full bg-white/10 py-2.5 text-white/90 transition hover:bg-white/18"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Email
                  </a>
                  <a
                    href="https://github.com/aryafr/nusapadel-booking"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-full bg-white/10 py-2.5 text-white/90 transition hover:bg-white/18"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    Source Code
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
