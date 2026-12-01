// Generates the PWA icons as PNG files without any native dependencies.
// Run: node tools/make-icons.mjs
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';

function crc32(buf) {
  let c;
  const table = [];
  for (let n = 0; n < 256; n += 1) {
    c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

function png(size, pixel) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x += 1) {
      const [r, g, b, a] = pixel(x, y);
      const o = y * (size * 4 + 1) + 1 + x * 4;
      raw[o] = r;
      raw[o + 1] = g;
      raw[o + 2] = b;
      raw[o + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// Purple rounded square with a white dumbbell and a small heart-ish ring.
function icon(size, { rounded }) {
  const s = size;
  const radius = rounded ? s * 0.22 : 0;
  const inRound = (x, y) => {
    const cx = Math.min(Math.max(x, radius), s - radius);
    const cy = Math.min(Math.max(y, radius), s - radius);
    return (x - cx) ** 2 + (y - cy) ** 2 <= radius * radius;
  };
  const barY = s * 0.5;
  const barH = s * 0.07;
  const barX1 = s * 0.2;
  const barX2 = s * 0.8;
  const plateW = s * 0.085;
  const plateH = s * 0.3;
  const innerW = s * 0.06;
  const innerH = s * 0.22;
  const ring = { cx: s * 0.5, cy: s * 0.5, r: s * 0.36, w: s * 0.045 };
  return png(s, (x, y) => {
    if (!inRound(x + 0.5, y + 0.5)) return [0, 0, 0, 0];
    const t = (x + y) / (2 * s);
    const r = Math.round(109 + (74 - 109) * t);
    const g = Math.round(63 + (43 - 63) * t);
    const b = Math.round(224 + (176 - 224) * t);
    let white = false;
    // ring
    const d = Math.hypot(x + 0.5 - ring.cx, y + 0.5 - ring.cy);
    if (Math.abs(d - ring.r) < ring.w / 2 && !(y + 0.5 > barY - plateH / 2 && y + 0.5 < barY + plateH / 2 && Math.abs(x + 0.5 - s / 2) < s * 0.3)) white = true;
    // bar
    if (x >= barX1 && x <= barX2 && Math.abs(y + 0.5 - barY) <= barH / 2) white = true;
    // outer plates
    for (const px of [barX1 + plateW / 2, barX2 - plateW / 2]) {
      if (Math.abs(x + 0.5 - px) <= plateW / 2 && Math.abs(y + 0.5 - barY) <= plateH / 2) white = true;
    }
    // inner plates
    for (const px of [barX1 + plateW + innerW / 2 + s * 0.02, barX2 - plateW - innerW / 2 - s * 0.02]) {
      if (Math.abs(x + 0.5 - px) <= innerW / 2 && Math.abs(y + 0.5 - barY) <= innerH / 2) white = true;
    }
    return white ? [255, 255, 255, 255] : [r, g, b, 255];
  });
}

mkdirSync('public', { recursive: true });
writeFileSync('public/icon-192.png', icon(192, { rounded: false }));
writeFileSync('public/icon-512.png', icon(512, { rounded: false }));
writeFileSync('public/apple-touch-icon.png', icon(180, { rounded: false }));
writeFileSync(
  'public/favicon.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="#6d3fe0"/><rect x="20" y="46" width="60" height="8" rx="3" fill="#fff"/><rect x="18" y="34" width="9" height="32" rx="3" fill="#fff"/><rect x="73" y="34" width="9" height="32" rx="3" fill="#fff"/><rect x="30" y="38" width="6" height="24" rx="2" fill="#fff"/><rect x="64" y="38" width="6" height="24" rx="2" fill="#fff"/></svg>`,
);
console.log('icons written to public/');
