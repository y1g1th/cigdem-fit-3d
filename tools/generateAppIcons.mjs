/**
 * Pure Node.js PNG + Multi-Size Windows ICO & Android mipmap icon generator
 * Renders a luxury plum-obsidian rounded badge with rose-coral & gold ring + "ÇF" monogram.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = 'C:/Users/yigit/.gemini/antigravity/scratch/cigdem-fit-3d';

// CRC32 table for PNG chunks
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  crcTable[n] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const t = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.concat([t, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcBuf), 0);
  return Buffer.concat([len, t, data, crc]);
}

function encodePngRgba(width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowOff = y * (width * 4 + 1);
    raw[rowOff] = 0; // filter None
    rgba.copy(raw, rowOff + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function encodePngRgb24(width, height, rgba) {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowOff = y * (width * 3 + 1);
    raw[rowOff] = 0; // filter None
    for (let x = 0; x < width; x++) {
      const srcIdx = (y * width + x) * 4;
      const dstIdx = rowOff + 1 + x * 3;
      raw[dstIdx] = rgba[srcIdx];
      raw[dstIdx + 1] = rgba[srcIdx + 1];
      raw[dstIdx + 2] = rgba[srcIdx + 2];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB (no alpha - Apple AppIcon requirement)
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// 5x7 pixel glyphs for 'C' (with cedilla dot) and 'F'
const GLYPH_C = [
  '01110',
  '10001',
  '10000',
  '10000',
  '10001',
  '01110',
  '00100',
];
const GLYPH_F = [
  '11111',
  '10000',
  '11110',
  '10000',
  '10000',
  '10000',
  '00000',
];

function renderIconRgba(size, roundOnly = false, opaqueSquare = false) {
  const buf = Buffer.alloc(size * size * 4);
  const half = size * 0.5;
  const cornerR = roundOnly ? half : size * 0.22;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const nx = x + 0.5 - half;
      const ny = y + 0.5 - half;

      // Signed distance to rounded box
      const boxHalf = half - size * 0.03;
      const inner = boxHalf - cornerR;
      const qx = Math.max(Math.abs(nx) - inner, 0);
      const qy = Math.max(Math.abs(ny) - inner, 0);
      const dist = Math.hypot(qx, qy) - cornerR;

      if (!opaqueSquare && dist > 0.75) {
        buf[idx + 3] = 0;
        continue;
      }

      const aa = opaqueSquare ? 1 : Math.max(0, Math.min(1, 0.75 - dist));
      const u = x / size;
      const v = y / size;

      // Rich plum background gradient
      let r = 20 + u * 28;
      let g = 13 + v * 12;
      let b = 38 + (1 - u) * 26;

      // Border glow ring (or subtle inner square border for opaque iOS/PWA icons)
      const ringBand = opaqueSquare
        ? Math.max(Math.abs(nx), Math.abs(ny)) > half - size * 0.075 &&
          Math.max(Math.abs(nx), Math.abs(ny)) < half - size * 0.035
        : dist > -size * 0.045;
      if (ringBand) {
        const t = (u + v) * 0.5;
        r = 244 * (1 - t) + 245 * t;
        g = 63 * (1 - t) + 158 * t;
        b = 94 * (1 - t) + 11 * t;
      }

      // Inner subtle gold/rose ring
      const rad = Math.hypot(nx, ny) / half;
      if (Math.abs(rad - 0.72) < 0.025) {
        r = r * 0.65 + 244 * 0.35;
        g = g * 0.65 + 63 * 0.35;
        b = b * 0.65 + 94 * 0.35;
      }

      // Monogram "ÇF"
      const gx = (x / size - 0.20) / 0.60;
      const gy = (y / size - 0.24) / 0.54;
      let onGlyph = false;
      if (gy >= 0 && gy < 1 && gx >= 0 && gx < 1) {
        const row = Math.min(6, Math.floor(gy * 7));
        if (gx < 0.45) {
          const col = Math.floor((gx / 0.45) * 5);
          if (GLYPH_C[row]?.[col] === '1') onGlyph = true;
        } else if (gx > 0.55) {
          const col = Math.floor(((gx - 0.55) / 0.45) * 5);
          if (GLYPH_F[row]?.[col] === '1') onGlyph = true;
        }
      }
      if (onGlyph) {
        const t = u;
        r = 251 * (1 - t) + 253 * t;
        g = 113 * (1 - t) + 224 * t;
        b = 133 * (1 - t) + 110 * t;
      }

      buf[idx] = Math.round(Math.min(255, r));
      buf[idx + 1] = Math.round(Math.min(255, g));
      buf[idx + 2] = Math.round(Math.min(255, b));
      buf[idx + 3] = Math.round(aa * 255);
    }
  }
  return buf;
}

// 1. Write Windows multi-resolution ICO (16, 32, 48, 256)
const icoSizes = [16, 32, 48, 256];
const pngBuffers = icoSizes.map((s) => encodePngRgba(s, s, renderIconRgba(s, false)));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type = 1 (ICO)
header.writeUInt16LE(icoSizes.length, 4);

const entries = [];
let offset = 6 + icoSizes.length * 16;
for (let i = 0; i < icoSizes.length; i++) {
  const s = icoSizes[i];
  const png = pngBuffers[i];
  const ent = Buffer.alloc(16);
  ent[0] = s >= 256 ? 0 : s;
  ent[1] = s >= 256 ? 0 : s;
  ent[2] = 0;
  ent[3] = 0;
  ent.writeUInt16LE(1, 4);
  ent.writeUInt16LE(32, 6);
  ent.writeUInt32LE(png.length, 8);
  ent.writeUInt32LE(offset, 12);
  entries.push(ent);
  offset += png.length;
}
fs.mkdirSync(path.join(ROOT, 'windows'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'windows/app.ico'), Buffer.concat([header, ...entries, ...pngBuffers]));
console.log('[icons] Wrote windows/app.ico');

// 2. Write Android mipmap PNG icons if android/app/src/main/res exists (or staging folder)
const mipmaps = [
  { dir: 'mipmap-mdpi', size: 48 },
  { dir: 'mipmap-hdpi', size: 72 },
  { dir: 'mipmap-xhdpi', size: 96 },
  { dir: 'mipmap-xxhdpi', size: 144 },
  { dir: 'mipmap-xxxhdpi', size: 192 },
];

const resDir = path.join(ROOT, 'android/app/src/main/res');
if (fs.existsSync(resDir)) {
  for (const m of mipmaps) {
    const targetDir = path.join(resDir, m.dir);
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, 'ic_launcher.png'), encodePngRgba(m.size, m.size, renderIconRgba(m.size, false)));
    fs.writeFileSync(path.join(targetDir, 'ic_launcher_round.png'), encodePngRgba(m.size, m.size, renderIconRgba(m.size, true)));
    fs.writeFileSync(path.join(targetDir, 'ic_launcher_foreground.png'), encodePngRgba(m.size, m.size, renderIconRgba(m.size, false)));
  }
  console.log('[icons] Updated Android mipmap icons in android/app/src/main/res');
}

// 3. Write opaque PWA & Apple Touch Icons into public/
const publicDir = path.join(ROOT, 'public');
const publicIconsDir = path.join(publicDir, 'icons');
fs.mkdirSync(publicIconsDir, { recursive: true });
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), encodePngRgba(180, 180, renderIconRgba(180, false, true)));
fs.writeFileSync(path.join(publicIconsDir, 'icon-192.png'), encodePngRgba(192, 192, renderIconRgba(192, false, true)));
fs.writeFileSync(path.join(publicIconsDir, 'icon-512.png'), encodePngRgba(512, 512, renderIconRgba(512, false, true)));
fs.writeFileSync(path.join(publicIconsDir, 'icon-maskable-512.png'), encodePngRgba(512, 512, renderIconRgba(512, false, true)));
console.log('[icons] Wrote public/apple-touch-icon.png & public/icons/ PWA PNGs');

// 4. Write 24-bit RGB 1024x1024 Xcode AppIcon when ios/ project exists
const iosIconDir = path.join(ROOT, 'ios/App/App/Assets.xcassets/AppIcon.appiconset');
if (fs.existsSync(iosIconDir)) {
  fs.writeFileSync(path.join(iosIconDir, 'AppIcon-512@2x.png'), encodePngRgb24(1024, 1024, renderIconRgba(1024, false, true)));
  console.log('[icons] Updated iOS 1024x1024 RGB AppIcon-512@2x.png');
}
