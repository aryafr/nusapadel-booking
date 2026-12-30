import React from 'react';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  fgColor?: string;
  bgColor?: string;
}

/**
 * Deterministic vector QR-style matrix (25x25 modules) with standard 3 finder patterns
 * and crisp SVG rendering for instant E-Tickets with zero external CDN dependencies.
 */
export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({
  value,
  size = 180,
  fgColor = '#0E1713',
  bgColor = '#FFFFFF',
}) => {
  const grid = 25;
  const modules: boolean[][] = Array.from({ length: grid }, () =>
    Array.from({ length: grid }, () => false)
  );
  const reserved: boolean[][] = Array.from({ length: grid }, () =>
    Array.from({ length: grid }, () => false)
  );

  // Draw standard 7x7 finder patterns at TL, TR, BL + 1-module quiet border
  const drawFinder = (startR: number, startC: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = startR + r;
        const cc = startC + c;
        if (rr < 0 || rr >= grid || cc < 0 || cc >= grid) continue;
        reserved[rr][cc] = true;
        if (r === -1 || r === 7 || c === -1 || c === 7) {
          modules[rr][cc] = false;
        } else if (
          r === 0 ||
          r === 6 ||
          c === 0 ||
          c === 6 ||
          (r >= 2 && r <= 4 && c >= 2 && c <= 4)
        ) {
          modules[rr][cc] = true;
        }
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, grid - 7);
  drawFinder(grid - 7, 0);

  // Draw alignment pattern near bottom-right (center at 18,18)
  for (let r = 16; r <= 20; r++) {
    for (let c = 16; c <= 20; c++) {
      reserved[r][c] = true;
      const dist = Math.max(Math.abs(r - 18), Math.abs(c - 18));
      modules[r][c] = dist === 2 || dist === 0;
    }
  }

  // Timing patterns
  for (let i = 8; i < grid - 8; i++) {
    reserved[6][i] = true;
    reserved[i][6] = true;
    modules[6][i] = i % 2 === 0;
    modules[i][6] = i % 2 === 0;
  }

  // Deterministic PRNG seeded by `value`
  let seed = 2166136261;
  for (let i = 0; i < value.length; i++) {
    seed ^= value.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  const nextBit = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return ((seed >>> 0) % 100) < 48;
  };

  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      if (reserved[r][c]) continue;
      // Leave small clean center square for brand dot
      if (r >= 10 && r <= 14 && c >= 10 && c <= 14) continue;
      modules[r][c] = nextBit();
    }
  }

  const quiet = 2;
  const viewSize = grid + quiet * 2;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewSize} ${viewSize}`}
      role="img"
      aria-label={`QR E-Ticket ${value}`}
      className="block rounded-2xl"
    >
      <rect width={viewSize} height={viewSize} rx="2" fill={bgColor} />
      {modules.map((row, r) =>
        row.map((on, c) =>
          on ? (
            <rect
              key={`${r}-${c}`}
              x={c + quiet}
              y={r + quiet}
              width={0.96}
              height={0.96}
              rx={0.18}
              fill={fgColor}
            />
          ) : null
        )
      )}
      {/* Center NusaPadel emblem */}
      <rect
        x={10 + quiet}
        y={10 + quiet}
        width={5}
        height={5}
        rx={1.2}
        fill="#0E1713"
      />
      <circle cx={12.5 + quiet} cy={12.5 + quiet} r={1.25} fill="#C5F04A" />
    </svg>
  );
};
