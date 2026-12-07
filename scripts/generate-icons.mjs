/**
 * Generates the PWA icon set (no image dependencies).
 * Run: node scripts/generate-icons.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { deflateSync } from 'node:zlib';

const OUT_DIR = resolve(process.cwd(), 'public/icons');

/* ---------- PNG encoding ---------- */

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buffer) {
  let crc = -1;
  for (let i = 0; i < buffer.length; i += 1) crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ -1) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const typeBuffer = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function encodePng(width, height, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0;
    Buffer.from(rgba.buffer, rgba.byteOffset + y * stride, stride).copy(raw, y * (stride + 1) + 1);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/* ---------- Tiny software renderer ---------- */

const lerp = (a, b, t) => a + (b - a) * t;

function createCanvas(size) {
  return { size, data: new Uint8ClampedArray(size * size * 4) };
}

function blend(canvas, x, y, r, g, b, a) {
  if (a <= 0) return;
  if (x < 0 || y < 0 || x >= canvas.size || y >= canvas.size) return;
  const i = (y * canvas.size + x) * 4;
  const d = canvas.data;
  const alpha = Math.min(1, a);
  d[i] = Math.round(lerp(d[i], r, alpha));
  d[i + 1] = Math.round(lerp(d[i + 1], g, alpha));
  d[i + 2] = Math.round(lerp(d[i + 2], b, alpha));
  d[i + 3] = Math.max(d[i + 3], Math.round(255 * alpha));
}

function fillBackdrop(canvas) {
  const s = canvas.size;
  for (let y = 0; y < s; y += 1) {
    for (let x = 0; x < s; x += 1) {
      const nx = x / s;
      const ny = y / s;
      const t = ny;
      let r = lerp(12, 58, t);
      let g = lerp(13, 40, t);
      let b = lerp(44, 116, t);
      const dx = nx - 0.5;
      const dy = ny - 0.38;
      const glow = Math.exp(-(dx * dx * 3.4 + dy * dy * 5.6) * 2.0);
      r += glow * 46;
      g += glow * 34;
      b += glow * 70;
      const edge = Math.min(nx, ny, 1 - nx, 1 - ny);
      const vignette = Math.min(1, edge * 6);
      r *= 0.55 + 0.45 * vignette;
      g *= 0.55 + 0.45 * vignette;
      b *= 0.6 + 0.4 * vignette;
      blend(canvas, x, y, r, g, b, 1);
    }
  }
}

function fillCircle(canvas, cx, cy, radius, color, alpha = 1) {
  const s = canvas.size;
  const x0 = Math.max(0, Math.floor(cx - radius - 1));
  const x1 = Math.min(s - 1, Math.ceil(cx + radius + 1));
  const y0 = Math.max(0, Math.floor(cy - radius - 1));
  const y1 = Math.min(s - 1, Math.ceil(cy + radius + 1));
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const d = Math.hypot(x - cx, y - cy);
      const a = alpha * Math.min(1, radius - d + 0.5);
      if (a > 0) blend(canvas, x, y, color[0], color[1], color[2], a);
    }
  }
}

function strokeCircle(canvas, cx, cy, radius, width, color, alpha = 1) {
  const s = canvas.size;
  for (let y = 0; y < s; y += 1) {
    for (let x = 0; x < s; x += 1) {
      const d = Math.abs(Math.hypot(x - cx, y - cy) - radius);
      const a = alpha * Math.min(1, width / 2 - d + 0.5);
      if (a > 0) blend(canvas, x, y, color[0], color[1], color[2], a);
    }
  }
}

function fillEllipse(canvas, cx, cy, rx, ry, color, alpha = 1) {
  const s = canvas.size;
  const x0 = Math.max(0, Math.floor(cx - rx - 1));
  const x1 = Math.min(s - 1, Math.ceil(cx + rx + 1));
  const y0 = Math.max(0, Math.floor(cy - ry - 1));
  const y1 = Math.min(s - 1, Math.ceil(cy + ry + 1));
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const nx = (x - cx) / rx;
      const ny = (y - cy) / ry;
      const d = Math.hypot(nx, ny);
      const a = alpha * Math.min(1, (1 - d) * Math.min(rx, ry) + 0.5);
      if (a > 0) blend(canvas, x, y, color[0], color[1], color[2], a);
    }
  }
}

function fillTriangle(canvas, ax, ay, bx, by, cx, cy, color, alpha = 1) {
  const s = canvas.size;
  const minX = Math.max(0, Math.floor(Math.min(ax, bx, cx)));
  const maxX = Math.min(s - 1, Math.ceil(Math.max(ax, bx, cx)));
  const minY = Math.max(0, Math.floor(Math.min(ay, by, cy)));
  const maxY = Math.min(s - 1, Math.ceil(Math.max(ay, by, cy)));
  const sign = (x1, y1, x2, y2, x3, y3) => (x1 - x3) * (y2 - y3) - (x2 - x3) * (y1 - y3);
  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const d1 = sign(x, y, ax, ay, bx, by);
      const d2 = sign(x, y, bx, by, cx, cy);
      const d3 = sign(x, y, cx, cy, ax, ay);
      const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
      const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
      if (!(hasNeg && hasPos)) blend(canvas, x, y, color[0], color[1], color[2], alpha);
    }
  }
}

function drawCrescent(canvas, cx, cy, radius, offset, color) {
  const s = canvas.size;
  const x0 = Math.max(0, Math.floor(cx - radius - 1));
  const x1 = Math.min(s - 1, Math.ceil(cx + radius + 1));
  const y0 = Math.max(0, Math.floor(cy - radius - 1));
  const y1 = Math.min(s - 1, Math.ceil(cy + radius + 1));
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const outer = radius - Math.hypot(x - cx, y - cy);
      const inner = Math.hypot(x - (cx + offset), y - (cy - offset * 0.45)) - radius * 0.92;
      const a = Math.max(0, Math.min(1, outer + 0.5) - Math.max(0, Math.min(1, inner + 0.5)));
      if (a > 0) blend(canvas, x, y, color[0], color[1], color[2], a);
    }
  }
}

function drawStar(canvas, cx, cy, size, color, alpha) {
  fillTriangle(canvas, cx, cy - size, cx + size * 0.26, cy, cx, cy + size, color, alpha);
  fillTriangle(canvas, cx, cy - size, cx - size * 0.26, cy, cx, cy + size, color, alpha);
  fillTriangle(canvas, cx - size, cy, cx, cy - size * 0.25, cx + size, cy, color, alpha);
  fillTriangle(canvas, cx - size, cy, cx, cy + size * 0.25, cx + size, cy, color, alpha);
}

function downsample(canvas, targetSize, factor) {
  const out = new Uint8ClampedArray(targetSize * targetSize * 4);
  for (let y = 0; y < targetSize; y += 1) {
    for (let x = 0; x < targetSize; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let sy = 0; sy < factor; sy += 1) {
        for (let sx = 0; sx < factor; sx += 1) {
          const i = ((y * factor + sy) * canvas.size + (x * factor + sx)) * 4;
          r += canvas.data[i];
          g += canvas.data[i + 1];
          b += canvas.data[i + 2];
          a += canvas.data[i + 3];
        }
      }
      const n = factor * factor;
      const o = (y * targetSize + x) * 4;
      out[o] = r / n;
      out[o + 1] = g / n;
      out[o + 2] = b / n;
      out[o + 3] = a / n;
    }
  }
  return out;
}

function renderIcon(size, { maskable = false } = {}) {
  const factor = 3;
  const canvas = createCanvas(size * factor);
  const S = canvas.size;
  const scale = maskable ? 0.78 : 1;
  const center = S / 2;

  fillBackdrop(canvas);
  strokeCircle(canvas, center, center, S * 0.37, S * 0.008, [255, 255, 255], 0.16);

  const starSeeds = [
    [0.18, 0.24, 0.026], [0.83, 0.19, 0.02], [0.3, 0.14, 0.016],
    [0.72, 0.31, 0.02], [0.13, 0.62, 0.018], [0.88, 0.66, 0.022],
    [0.36, 0.82, 0.016], [0.62, 0.88, 0.018], [0.5, 0.1, 0.014],
  ];
  starSeeds.forEach(([x, y, s], index) => {
    const px = center + (x * S - center) * scale;
    const py = center + (y * S - center) * scale;
    drawStar(canvas, px, py, S * s * scale, index % 3 === 0 ? [255, 217, 102] : [235, 240, 255], 0.55 + (index % 4) * 0.1);
  });

  // Moon
  const moonX = center + S * 0.12 * scale;
  const moonY = center - S * 0.13 * scale;
  const moonR = S * 0.19 * scale;
  fillCircle(canvas, moonX, moonY, moonR * 1.32, [255, 233, 176], 0.12);
  drawCrescent(canvas, moonX, moonY, moonR, moonR * 0.52, [255, 233, 176]);

  // Floating island
  const isleY = center + S * 0.23 * scale;
  const isleRX = S * 0.24 * scale;
  const isleRY = S * 0.085 * scale;
  fillEllipse(canvas, center, isleY + isleRY * 1.4, isleRX * 0.85, isleRY * 0.8, [30, 26, 60], 0.55);
  fillEllipse(canvas, center, isleY, isleRX, isleRY, [124, 197, 118], 1);
  fillEllipse(canvas, center, isleY - isleRY * 0.22, isleRX * 0.94, isleRY * 0.72, [143, 217, 138], 1);
  fillEllipse(canvas, center - isleRX * 0.45, isleY + isleRY * 0.1, isleRX * 0.22, isleRY * 0.3, [255, 181, 213], 0.9);

  // Tree
  const treeX = center + isleRX * 0.16;
  const treeBase = isleY + isleRY * 0.1;
  const treeH = S * 0.15 * scale;
  fillTriangle(canvas, treeX, treeBase - treeH, treeX - treeH * 0.36, treeBase, treeX + treeH * 0.36, treeBase, [76, 158, 96], 1);
  fillTriangle(canvas, treeX, treeBase - treeH * 0.75, treeX - treeH * 0.3, treeBase - treeH * 0.18, treeX + treeH * 0.3, treeBase - treeH * 0.18, [94, 176, 110], 1);
  fillTriangle(canvas, treeX, treeBase - treeH * 1.12, treeX - treeH * 0.22, treeBase - treeH * 0.6, treeX + treeH * 0.22, treeBase - treeH * 0.6, [110, 190, 122], 1);

  // Little creature
  const petX = center - isleRX * 0.42;
  const petY = isleY - isleRY * 0.1;
  fillCircle(canvas, petX, petY, S * 0.033 * scale, [255, 180, 107], 1);
  fillCircle(canvas, petX - S * 0.016 * scale, petY - S * 0.026 * scale, S * 0.014 * scale, [255, 180, 107], 1);
  fillCircle(canvas, petX + S * 0.016 * scale, petY - S * 0.026 * scale, S * 0.014 * scale, [255, 180, 107], 1);

  return { rgba: downsample(canvas, size, factor), size };
}

function encodeIco(png32) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry[0] = 32;
  entry[1] = 32;
  entry[2] = 0;
  entry[3] = 0;
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png32.length, 8);
  entry.writeUInt32LE(22, 12);
  return Buffer.concat([header, entry, png32]);
}

mkdirSync(OUT_DIR, { recursive: true });

const targets = [
  { name: 'icon-192.png', size: 192 },
  { name: 'icon-512.png', size: 512 },
  { name: 'icon-maskable-512.png', size: 512, maskable: true },
  { name: 'apple-touch-icon.png', size: 180 },
  { name: 'favicon-32.png', size: 32 },
];

targets.forEach(({ name, size, maskable }) => {
  const { rgba } = renderIcon(size, { maskable });
  writeFileSync(resolve(OUT_DIR, name), encodePng(size, size, rgba));
  console.log(`wrote public/icons/${name}`);
});

const favicon = renderIcon(32);
writeFileSync(resolve(process.cwd(), 'public/favicon.ico'), encodeIco(encodePng(32, 32, favicon.rgba)));
console.log('wrote public/favicon.ico');
