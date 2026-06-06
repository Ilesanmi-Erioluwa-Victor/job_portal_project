const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const TEAL = [15, 118, 110];
const BLUE = [37, 99, 235];

function renderPixels(size) {
  const radius = Math.max(Math.floor(size * 0.22), 1);
  const px = Buffer.alloc(size * size * 4);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = Math.max(radius - x, x - (size - 1 - radius), 0);
      const dy = Math.max(radius - y, y - (size - 1 - radius), 0);
      const dist = Math.sqrt(dx * dx + dy * dy);

      const i = (y * size + x) * 4;
      if (dist > radius) {
        px[i] = 0;
        px[i + 1] = 0;
        px[i + 2] = 0;
        px[i + 3] = 0;
        continue;
      }

      const t = (x + y) / (2 * (size - 1));
      const r = Math.round(TEAL[0] + (BLUE[0] - TEAL[0]) * t);
      const g = Math.round(TEAL[1] + (BLUE[1] - TEAL[1]) * t);
      const b = Math.round(TEAL[2] + (BLUE[2] - TEAL[2]) * t);
      px[i] = r;
      px[i + 1] = g;
      px[i + 2] = b;
      px[i + 3] = 255;
    }
  }
  return px;
}

function crc32(buf) {
  let c;
  if (!crc32.table) {
    crc32.table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      c = n;
      for (let k = 0; k < 8; k++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      crc32.table[n] = c >>> 0;
    }
  }
  c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crc32.table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function buildPng(size, pixels) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = size * 4;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 0;
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride);
  }
  const idat = zlib.deflateSync(raw);

  return Buffer.concat([
    sig,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function buildIco(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);

  const dirEntries = [];
  const dataChunks = [];
  let offset = 6 + pngs.length * 16;

  for (const { size, data } of pngs) {
    const entry = Buffer.alloc(16);
    entry[0] = size === 256 ? 0 : size;
    entry[1] = size === 256 ? 0 : size;
    entry[2] = 0;
    entry[3] = 0;
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    dirEntries.push(entry);
    dataChunks.push(data);
    offset += data.length;
  }

  return Buffer.concat([header, ...dirEntries, ...dataChunks]);
}

const outDir = path.join(__dirname, "..", "public");

const png32 = buildPng(32, renderPixels(32));
fs.writeFileSync(path.join(outDir, "favicon-32.png"), png32);

const png16 = buildPng(16, renderPixels(16));

const ico = buildIco([
  { size: 16, data: png16 },
  { size: 32, data: png32 },
]);
fs.writeFileSync(path.join(outDir, "favicon.ico"), ico);

fs.writeFileSync(path.join(outDir, "apple-touch-icon.png"), buildPng(180, renderPixels(180)));

console.log("Wrote favicon.svg, favicon.ico, favicon-32.png, apple-touch-icon.png to", outDir);
