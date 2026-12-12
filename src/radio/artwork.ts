const FONT: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [14, 17, 16, 16, 16, 17, 14],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 14],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14],
  J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 25, 21, 19, 17, 17, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [14, 17, 16, 14, 1, 17, 14],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 21, 10],
  X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4],
  Z: [31, 1, 2, 4, 8, 16, 31],
  "0": [14, 17, 19, 21, 25, 17, 14],
  "1": [4, 12, 4, 4, 4, 4, 14],
  "2": [14, 17, 1, 6, 8, 16, 31],
  "3": [14, 17, 1, 6, 1, 17, 14],
  "4": [2, 6, 10, 18, 31, 2, 2],
  "5": [31, 16, 30, 1, 1, 17, 14],
  "6": [6, 8, 16, 30, 17, 17, 14],
  "7": [31, 1, 2, 4, 8, 8, 8],
  "8": [14, 17, 17, 14, 17, 17, 14],
  "9": [14, 17, 17, 15, 1, 2, 12],
};

function crc32(data: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, 4, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])), 0);
  return Buffer.concat([head, data, crc]);
}

function parseColor(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3 ? clean.replace(/./g, (c) => c + c) : clean.padEnd(6, "0").slice(0, 6);
  const n = Number.parseInt(full, 16);
  if (!Number.isFinite(n)) return [58, 58, 60];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function artworkMark(name: string): string {
  const folded = name.normalize("NFD").replace(/\p{M}/gu, "").toUpperCase();
  const letters = folded.replace(/[^A-Z0-9]/g, "");
  return (letters.slice(0, 2) || "LR").slice(0, 2);
}

export async function renderStationPng(mark: string, hex: string): Promise<Buffer> {
  const { deflateSync } = await import("node:zlib");
  const size = 512;
  const [br, bg, bb] = parseColor(hex);
  const light = br * 0.299 + bg * 0.587 + bb * 0.114 > 170;
  const [fr, fg, fb] = light ? [26, 26, 26] : [255, 255, 255];
  const glyphs = artworkMark(mark)
    .split("")
    .map((ch) => FONT[ch] ?? FONT.L);
  const scale = 34;
  const gap = 22;
  const blockW = glyphs.length * 5 * scale + (glyphs.length - 1) * gap;
  const blockH = 7 * scale;
  const originX = Math.round((size - blockW) / 2);
  const originY = Math.round((size - blockH) / 2);
  const raw = Buffer.alloc((size * 3 + 1) * size);

  for (let y = 0; y < size; y++) {
    const row = y * (size * 3 + 1);
    raw[row] = 0;
    for (let x = 0; x < size; x++) {
      let ink = false;
      const gy = y - originY;
      if (gy >= 0 && gy < blockH) {
        const rowBits = Math.floor(gy / scale);
        let cursor = originX;
        for (const glyph of glyphs) {
          const gx = x - cursor;
          if (gx >= 0 && gx < 5 * scale) {
            const col = Math.floor(gx / scale);
            ink = ((glyph[rowBits] >> (4 - col)) & 1) === 1;
            break;
          }
          cursor += 5 * scale + gap;
        }
      }
      const i = row + 1 + x * 3;
      raw[i] = ink ? fr : br;
      raw[i + 1] = ink ? fg : bg;
      raw[i + 2] = ink ? fb : bb;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
