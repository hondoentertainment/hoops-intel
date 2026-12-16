import { clampLine, type MorningCoffeeModel } from "./morningRecap";

/**
 * 1200×630 indexed PNG of the recap card. Share targets such as X ignore
 * SVG Open Graph images, so the homepage metadata points at this raster.
 * Glyphs are a 5×7 face scaled up. Words are the same edition lines as the page.
 */

const WIDTH = 1200;
const HEIGHT = 630;

const PAPER = 0;
const RED = 1;
const INK = 2;
const MUTED = 3;
const RULE = 4;

const PALETTE: Array<[number, number, number]> = [
  [0xf6, 0xf4, 0xef],
  [0xc8, 0x10, 0x2e],
  [0x14, 0x12, 0x0b],
  [0x68, 0x63, 0x59],
  [0x82, 0x7c, 0x70],
];

/** 5×7 glyphs, '#' on. Uppercase only — the raster card is set in small caps. */
const GLYPH: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".####", "#....", "#....", "#.###", "#...#", "#...#", ".####"],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  J: ["..###", "....#", "....#", "....#", "#...#", "#...#", ".###."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#...#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  "0": [".###.", "#..##", "#.#.#", "#.#.#", "##..#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "..##.", ".#...", "#....", "#####"],
  "3": [".###.", "#...#", "....#", "..##.", "....#", "#...#", ".###."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  ".": [".....", ".....", ".....", ".....", ".....", ".##..", ".##.."],
  ",": [".....", ".....", ".....", ".....", "..#..", "..#..", ".#..."],
  ":": [".....", ".#...", ".#...", ".....", ".#...", ".#...", "....."],
  "'": [".#...", ".#...", ".....", ".....", ".....", ".....", "....."],
  "-": [".....", ".....", ".....", ".###.", ".....", ".....", "....."],
  "/": ["....#", "...#.", "..#..", ".#...", "#....", ".....", "....."],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
  "(": ["..##.", ".#...", "#....", "#....", "#....", ".#...", "..##."],
  ")": [".##..", "...#.", "....#", "....#", "....#", "...#.", ".##.."],
  "&": [".##..", "#..#.", ".#...", ".#.#.", "#.#..", "#..#.", ".##.#"],
};

export type RecapCardCopy = {
  meta: string;
  scores: string;
  standout: string;
  standoutLine: string;
  stat: string;
  tonight: string;
  tonightNote: string;
};

/** The words painted on the share card. Betting fields are never read. */
export function recapCardCopy(model: MorningCoffeeModel): RecapCardCopy {
  const meta = [model.date, model.edition].filter(Boolean).join(" · ") || "Daily NBA desk";
  const scores =
    model.results.length > 0
      ? model.results
          .slice(0, 3)
          .map((game) => `${game.awayTeam} ${game.awayScore}, ${game.homeTeam} ${game.homeScore}`)
          .join("   ·   ")
      : "No finals in this edition.";
  const standout = model.standout
    ? `${model.standout.player}${model.standout.team ? ` · ${model.standout.team}` : ""}`
    : "No standout. The edition has no final.";
  const stat = model.stat
    ? `${model.stat.value} ${model.stat.category.toLowerCase()} · ${model.stat.player}`
    : "No slate leader in this edition.";
  const tonight =
    model.watch.length > 0
      ? model.watch
          .slice(0, 3)
          .map((game) => `${game.awayTeam} at ${game.homeTeam}`)
          .join("   ·   ")
      : "No games on tonight's slate.";
  const lead = model.watch[0];
  const tonightNote = lead?.reason ? clampLine(lead.reason, 78) : "";
  return {
    meta,
    scores,
    standout,
    standoutLine: model.standout?.line ?? "",
    stat,
    tonight,
    tonightNote,
  };
}

function shareFace(value: string): string {
  return value
    .replace(/[·•]/g, " ")
    .replace(/[—–]/g, "-")
    .replace(/…/g, "...")
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, "")
    .toUpperCase();
}

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  out.set([type.charCodeAt(0), type.charCodeAt(1), type.charCodeAt(2), type.charCodeAt(3)], 4);
  out.set(data, 8);
  const crc = crc32(out.subarray(4, 8 + data.length));
  view.setUint32(8 + data.length, crc);
  return out;
}

function ownedBytes(data: Uint8Array): Uint8Array<ArrayBuffer> {
  const buffer = new ArrayBuffer(data.byteLength);
  const view = new Uint8Array(buffer);
  view.set(data);
  return view;
}

async function zlibWrap(scanlines: Uint8Array): Promise<Uint8Array<ArrayBuffer>> {
  const stream = new CompressionStream("deflate");
  const writer = stream.writable.getWriter();
  await writer.write(ownedBytes(scanlines));
  await writer.close();
  return new Uint8Array(await new Response(stream.readable).arrayBuffer());
}

function paintText(
  pixels: Uint8Array,
  x: number,
  y: number,
  text: string,
  color: number,
  scale: number,
) {
  let cursor = x;
  const advance = (5 + 1) * scale;
  for (const char of shareFace(text)) {
    if (cursor > WIDTH - 16) break;
    const rows = char === " " ? null : GLYPH[char];
    if (rows) {
      rows.forEach((row, rowIndex) => {
        for (let col = 0; col < 5; col += 1) {
          if (row[col] !== "#") continue;
          for (let dy = 0; dy < scale; dy += 1) {
            const py = y + rowIndex * scale + dy;
            if (py < 0 || py >= HEIGHT) continue;
            for (let dx = 0; dx < scale; dx += 1) {
              const px = cursor + col * scale + dx;
              if (px < 0 || px >= WIDTH) continue;
              pixels[py * WIDTH + px] = color;
            }
          }
        }
      });
    }
    cursor += advance;
  }
}

function paintCard(model: MorningCoffeeModel): Uint8Array {
  const pixels = new Uint8Array(WIDTH * HEIGHT);
  pixels.fill(PAPER);
  for (let y = 0; y < 14; y += 1) pixels.fill(RED, y * WIDTH, (y + 1) * WIDTH);
  const stroke = (x: number, y: number, w: number, h: number) => {
    for (let py = y; py < y + h; py += 1) {
      for (let px = x; px < x + w; px += 1) {
        const edge = py < y + 2 || py >= y + h - 2 || px < x + 2 || px >= x + w - 2;
        if (edge) pixels[py * WIDTH + px] = RULE;
      }
    }
  };
  stroke(48, 40, 1104, 548);
  const copy = recapCardCopy(model);
  paintText(pixels, 80, 72, "LAST NIGHT IN 90 SECONDS", RED, 3);
  paintText(pixels, 80, 118, copy.meta, MUTED, 2);
  paintText(pixels, 80, 168, "TOP RESULTS", MUTED, 2);
  paintText(pixels, 80, 200, copy.scores, INK, 4);
  paintText(pixels, 80, 280, "STANDOUT", MUTED, 2);
  paintText(pixels, 80, 312, copy.standout, INK, 4);
  if (copy.standoutLine) paintText(pixels, 80, 360, copy.standoutLine, MUTED, 3);
  paintText(pixels, 80, 430, "THE STAT THAT MATTERS", MUTED, 2);
  paintText(pixels, 80, 462, copy.stat, INK, 3);
  paintText(pixels, 80, 508, "TONIGHT", MUTED, 2);
  paintText(pixels, 80, 532, copy.tonight, INK, 3);
  if (copy.tonightNote) paintText(pixels, 80, 568, copy.tonightNote, MUTED, 2);
  return pixels;
}

export async function renderRecapCardPng(model: MorningCoffeeModel): Promise<Uint8Array<ArrayBuffer>> {
  const pixels = paintCard(model);
  const raw = new Uint8Array((WIDTH + 1) * HEIGHT);
  for (let y = 0; y < HEIGHT; y += 1) {
    raw.set(pixels.subarray(y * WIDTH, (y + 1) * WIDTH), y * (WIDTH + 1) + 1);
  }
  const compressed = await zlibWrap(raw);
  const ihdr = new Uint8Array(13);
  const ihdrView = new DataView(ihdr.buffer);
  ihdrView.setUint32(0, WIDTH);
  ihdrView.setUint32(4, HEIGHT);
  ihdr[8] = 8;
  ihdr[9] = 3;
  const plte = new Uint8Array(PALETTE.length * 3);
  PALETTE.forEach(([r, g, b], index) => {
    plte[index * 3] = r;
    plte[index * 3 + 1] = g;
    plte[index * 3 + 2] = b;
  });
  const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const parts = [signature, chunk("IHDR", ihdr), chunk("PLTE", plte), chunk("IDAT", compressed), chunk("IEND", new Uint8Array())];
  const size = parts.reduce((sum, part) => sum + part.length, 0);
  const png = new Uint8Array(size);
  let offset = 0;
  for (const part of parts) {
    png.set(part, offset);
    offset += part.length;
  }
  return ownedBytes(png);
}
