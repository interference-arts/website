// Renders public/og.png (1200×630) from the same generator as the hero
// graphic. Re-run after changing src/lib/signal.ts:
//   node scripts/make-og-image.mjs
// Requires a Node version with TypeScript type stripping (22.18+).
import sharp from 'sharp';
import { generateSignal } from '../src/lib/signal.ts';

const W = 1200;
const H = 630;
const pad = 72;
const { width, height, strands } = generateSignal({ width: 1000, height: 280, strands: 6 });
const sx = (W - pad * 2) / width;
const sy = 250 / height;

// Strand 3 is the orange one, drawn last, matching the hero graphic.
const ACCENT = 3;
const line = (s, accent) =>
  `<path d="${s.d}" fill="none" stroke="${accent ? '#f58a2a' : '#f5f4ef'}" stroke-opacity="${accent ? 1 : s.opacity}" stroke-width="${(accent ? 2.6 : 2) / sx}" stroke-linejoin="round"/>`;
const paths =
  strands.filter((_, i) => i !== ACCENT).map((s) => line(s, false)).join('') + line(strands[ACCENT], true);

const font = `font-family="Segoe UI, Helvetica Neue, Arial, sans-serif"`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#181818"/>
  <text x="${pad}" y="${pad + 34}" ${font} font-size="40" font-weight="700" fill="#f58a2a" letter-spacing="1">INTERFERENCE.</text>
  <text x="${pad}" y="${pad + 84}" ${font} font-size="26" fill="#bdbcb6" letter-spacing="1">INDEPENDENT ARTS GRANT</text>
  <g transform="translate(${pad} 260) scale(${sx} ${sy})">${paths}</g>
  <text x="${pad}" y="${H - pad + 10}" ${font} font-size="34" font-weight="600" fill="#f5f4ef">Interference by design.</text>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true }).toFile('public/og.png');
console.log('Wrote public/og.png');
