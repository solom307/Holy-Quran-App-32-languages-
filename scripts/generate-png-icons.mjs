import fs from 'fs';
import zlib from 'zlib';

function crc32(buf) {
  let table = new Int32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c;
  }
  let crc = -1;
  for (let i = 0; i < buf.length; i++) {
    crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff];
  }
  return (crc ^ -1) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);

  const crcBuf = Buffer.alloc(4);
  const typeAndData = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(typeAndData), 0);

  return Buffer.concat([lenBuf, typeAndData, crcBuf]);
}

function createPng(width, height, isMaskable = false) {
  // Signature
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  // IHDR
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // 8-bit depth
  ihdrData[9] = 6; // RGBA color type
  ihdrData[10] = 0;
  ihdrData[11] = 0;
  ihdrData[12] = 0;
  const ihdrChunk = makeChunk('IHDR', ihdrData);

  // Raw image data with scanlines
  const rowSize = width * 4 + 1; // 1 filter byte per row
  const rawData = Buffer.alloc(rowSize * height);

  const cx = width / 2;
  const cy = height / 2;
  const rMax = width * 0.44;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    rawData[rowOffset] = 0; // Filter None

    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Emerald green background: #064e3b -> R:6, G:78, B:59
      // Darker edges: #022c22 -> R:2, G:44, B:34
      const t = Math.min(1, dist / (width * 0.7));
      let r = Math.round(6 * (1 - t) + 2 * t);
      let g = Math.round(78 * (1 - t) + 44 * t);
      let b = Math.round(59 * (1 - t) + 34 * t);
      let a = 255;

      // Rounded corners if not maskable
      if (!isMaskable) {
        const cornerR = width * 0.22;
        const inLeft = x < cornerR;
        const inRight = x > width - cornerR;
        const inTop = y < cornerR;
        const inBottom = y > height - cornerR;

        if ((inLeft || inRight) && (inTop || inBottom)) {
          const cornerCx = inLeft ? cornerR : width - cornerR;
          const cornerCy = inTop ? cornerR : height - cornerR;
          const cDist = Math.hypot(x - cornerCx, y - cornerCy);
          if (cDist > cornerR) {
            a = 0; // Transparent outside
          }
        }
      }

      // Golden decorative border ring
      const goldR = isMaskable ? width * 0.38 : width * 0.40;
      if (Math.abs(dist - goldR) < Math.max(2, width * 0.015) && a > 0) {
        r = 217; g = 119; b = 6; // gold: #d97706
      }

      // Quran book shape in center
      // Book open page coordinates
      const nx = (x - cx) / (width * 0.35);
      const ny = (y - cy) / (height * 0.35);

      if (ny > -0.45 && ny < 0.45 && Math.abs(nx) < 0.65 && a > 0) {
        // Curve of pages
        const pageTop = -0.4 + 0.15 * Math.pow(Math.abs(nx) - 0.3, 2);
        const pageBottom = 0.35 + 0.12 * Math.pow(Math.abs(nx) - 0.3, 2);

        if (ny >= pageTop && ny <= pageBottom) {
          // Inside open book: Ivory page color
          r = 253; g = 251; b = 247;
          // Book spine line
          if (Math.abs(nx) < 0.04) {
            r = 217; g = 119; b = 6; // Gold spine
          }
          // Lines of Quran text on page
          const lineY = ((ny - pageTop) / (pageBottom - pageTop));
          if (lineY > 0.2 && lineY < 0.8 && Math.abs(nx) > 0.1 && Math.abs(nx) < 0.55) {
            const lineBand = (lineY * 8) % 1;
            if (lineBand > 0.4 && lineBand < 0.7) {
              r = 20; g = 83; b = 45; // Emerald ink lines
            }
          }
        }
      }

      // Rehal stand at bottom
      if (ny >= 0.42 && ny <= 0.75 && Math.abs(nx) < 0.5 && a > 0) {
        if (Math.abs(Math.abs(nx) - 0.25) < 0.08 || (ny > 0.68 && Math.abs(nx) < 0.4)) {
          r = 245; g = 158; b = 11; // Gold stand
        }
      }

      rawData[pxOffset] = r;
      rawData[pxOffset + 1] = g;
      rawData[pxOffset + 2] = b;
      rawData[pxOffset + 3] = a;
    }
  }

  const idatChunk = makeChunk('IDAT', zlib.deflateSync(rawData));
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([sig, ihdrChunk, idatChunk, iendChunk]);
}

fs.writeFileSync('public/pwa-192x192.png', createPng(192, 192, false));
fs.writeFileSync('public/pwa-512x512.png', createPng(512, 512, false));
fs.writeFileSync('public/pwa-maskable-512x512.png', createPng(512, 512, true));
fs.writeFileSync('public/apple-touch-icon.png', createPng(180, 180, false));

console.log('Successfully created all PWA PNG icons!');
