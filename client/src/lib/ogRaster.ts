/**
 * Truecolor 1200×630 PNG helpers for Open Graph cards.
 * Indexed 5-color recap cards clipped long score lines; these buffers keep
 * Source Serif coverage and ESPN logo pixels intact.
 */

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

export const PAPER: Rgb = [0xf6, 0xf4, 0xef];
export const INK: Rgb = [0x14, 0x12, 0x0b];
export const MUTED: Rgb = [0x68, 0x63, 0x59];
export const RULE: Rgb = [0x82, 0x7c, 0x70];
export const RED: Rgb = [0xc8, 0x10, 0x2e];

export type Rgb = [number, number, number];

export type Raster = {
  width: number;
  height: number;
  data: Uint8ClampedArray;
};

export function createRaster(width = OG_WIDTH, height = OG_HEIGHT, fill: Rgb = PAPER): Raster {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i += 1) {
    data[i * 4] = fill[0];
    data[i * 4 + 1] = fill[1];
    data[i * 4 + 2] = fill[2];
    data[i * 4 + 3] = 255;
  }
  return { width, height, data };
}

export function fillRect(raster: Raster, x: number, y: number, w: number, h: number, color: Rgb) {
  const x0 = Math.max(0, Math.floor(x));
  const y0 = Math.max(0, Math.floor(y));
  const x1 = Math.min(raster.width, Math.ceil(x + w));
  const y1 = Math.min(raster.height, Math.ceil(y + h));
  for (let py = y0; py < y1; py += 1) {
    for (let px = x0; px < x1; px += 1) {
      const i = (py * raster.width + px) * 4;
      raster.data[i] = color[0];
      raster.data[i + 1] = color[1];
      raster.data[i + 2] = color[2];
      raster.data[i + 3] = 255;
    }
  }
}

export function strokeRect(raster: Raster, x: number, y: number, w: number, h: number, color: Rgb, thickness = 2) {
  fillRect(raster, x, y, w, thickness, color);
  fillRect(raster, x, y + h - thickness, w, thickness, color);
  fillRect(raster, x, y, thickness, h, color);
  fillRect(raster, x + w - thickness, y, thickness, h, color);
}

export function blendPixel(raster: Raster, x: number, y: number, color: Rgb, alpha: number) {
  if (x < 0 || y < 0 || x >= raster.width || y >= raster.height || alpha <= 0) return;
  const i = (y * raster.width + x) * 4;
  const a = Math.min(1, alpha);
  raster.data[i] = Math.round(raster.data[i]! * (1 - a) + color[0] * a);
  raster.data[i + 1] = Math.round(raster.data[i + 1]! * (1 - a) + color[1] * a);
  raster.data[i + 2] = Math.round(raster.data[i + 2]! * (1 - a) + color[2] * a);
  raster.data[i + 3] = 255;
}

export function blit(raster: Raster, src: Raster, dx: number, dy: number, dw: number, dh: number) {
  for (let y = 0; y < dh; y += 1) {
    const sy = Math.min(src.height - 1, Math.floor((y + 0.5) * src.height / dh));
    const py = Math.round(dy + y);
    if (py < 0 || py >= raster.height) continue;
    for (let x = 0; x < dw; x += 1) {
      const sx = Math.min(src.width - 1, Math.floor((x + 0.5) * src.width / dw));
      const px = Math.round(dx + x);
      if (px < 0 || px >= raster.width) continue;
      const si = (sy * src.width + sx) * 4;
      const alpha = (src.data[si + 3] ?? 0) / 255;
      if (alpha <= 0) continue;
      blendPixel(raster, px, py, [src.data[si]!, src.data[si + 1]!, src.data[si + 2]!], alpha);
    }
  }
}

export function parseHex(color: string): Rgb {
  const hex = color.replace("#", "").trim();
  if (hex.length === 3) {
    return [
      parseInt(hex[0]! + hex[0], 16),
      parseInt(hex[1]! + hex[1], 16),
      parseInt(hex[2]! + hex[2], 16),
    ];
  }
  return [
    parseInt(hex.slice(0, 2), 16) || 0,
    parseInt(hex.slice(2, 4), 16) || 0,
    parseInt(hex.slice(4, 6), 16) || 0,
  ];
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
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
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
  const read = new Response(stream.readable).arrayBuffer();
  const writer = stream.writable.getWriter();
  await writer.write(ownedBytes(scanlines));
  await writer.close();
  return new Uint8Array(await read);
}

async function zlibUnwrap(bytes: Uint8Array): Promise<Uint8Array> {
  const stream = new DecompressionStream("deflate");
  const read = new Response(stream.readable).arrayBuffer();
  const writer = stream.writable.getWriter();
  await writer.write(ownedBytes(bytes));
  await writer.close();
  return new Uint8Array(await read);
}

export async function encodePng(raster: Raster): Promise<Uint8Array<ArrayBuffer>> {
  const raw = new Uint8Array((raster.width * 3 + 1) * raster.height);
  for (let y = 0; y < raster.height; y += 1) {
    const row = y * (raster.width * 3 + 1);
    raw[row] = 0;
    for (let x = 0; x < raster.width; x += 1) {
      const src = (y * raster.width + x) * 4;
      const dst = row + 1 + x * 3;
      raw[dst] = raster.data[src]!;
      raw[dst + 1] = raster.data[src + 1]!;
      raw[dst + 2] = raster.data[src + 2]!;
    }
  }
  const compressed = await zlibWrap(raw);
  const ihdr = new Uint8Array(13);
  const ihdrView = new DataView(ihdr.buffer);
  ihdrView.setUint32(0, raster.width);
  ihdrView.setUint32(4, raster.height);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const parts = [signature, chunk("IHDR", ihdr), chunk("IDAT", compressed), chunk("IEND", new Uint8Array())];
  const size = parts.reduce((sum, part) => sum + part.length, 0);
  const png = new Uint8Array(size);
  let offset = 0;
  for (const part of parts) {
    png.set(part, offset);
    offset += part.length;
  }
  return ownedBytes(png);
}

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function unfilter(raw: Uint8Array, width: number, height: number, bpp: number): Uint8Array {
  const stride = width * bpp;
  const out = new Uint8Array(stride * height);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)]!;
    const src = y * (stride + 1) + 1;
    const dst = y * stride;
    for (let i = 0; i < stride; i += 1) {
      const x = raw[src + i]!;
      const a = i >= bpp ? out[dst + i - bpp]! : 0;
      const b = y > 0 ? out[dst - stride + i]! : 0;
      const c = y > 0 && i >= bpp ? out[dst - stride + i - bpp]! : 0;
      let value = x;
      if (filter === 1) value = (x + a) & 255;
      else if (filter === 2) value = (x + b) & 255;
      else if (filter === 3) value = (x + Math.floor((a + b) / 2)) & 255;
      else if (filter === 4) value = (x + paeth(a, b, c)) & 255;
      out[dst + i] = value;
    }
  }
  return out;
}

export async function decodePng(bytes: Uint8Array): Promise<Raster | null> {
  if (bytes.length < 24) return null;
  if (bytes[0] !== 137 || bytes[1] !== 80 || bytes[2] !== 78 || bytes[3] !== 71) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let palette: Uint8Array | null = null;
  let transparency: Uint8Array | null = null;
  const idat: Uint8Array[] = [];
  while (offset + 8 <= bytes.length) {
    const length = view.getUint32(offset);
    const type = String.fromCharCode(bytes[offset + 4]!, bytes[offset + 5]!, bytes[offset + 6]!, bytes[offset + 7]!);
    const data = bytes.subarray(offset + 8, offset + 8 + length);
    if (type === "IHDR") {
      width = view.getUint32(offset + 8);
      height = view.getUint32(offset + 12);
      bitDepth = bytes[offset + 16]!;
      colorType = bytes[offset + 17]!;
    } else if (type === "PLTE") {
      palette = data;
    } else if (type === "tRNS") {
      transparency = data;
    } else if (type === "IDAT") {
      idat.push(data);
    } else if (type === "IEND") {
      break;
    }
    offset += 12 + length;
  }
  if (!width || !height || bitDepth !== 8) return null;
  const joined = new Uint8Array(idat.reduce((sum, part) => sum + part.length, 0));
  let cursor = 0;
  for (const part of idat) {
    joined.set(part, cursor);
    cursor += part.length;
  }
  let inflated: Uint8Array;
  try {
    inflated = await zlibUnwrap(joined);
  } catch {
    return null;
  }
  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 4 ? 2 : 1;
  const pixels = unfilter(inflated, width, height, bpp);
  const raster = createRaster(width, height, [0, 0, 0]);
  for (let i = 0; i < width * height; i += 1) {
    const di = i * 4;
    if (colorType === 6) {
      raster.data[di] = pixels[i * 4]!;
      raster.data[di + 1] = pixels[i * 4 + 1]!;
      raster.data[di + 2] = pixels[i * 4 + 2]!;
      raster.data[di + 3] = pixels[i * 4 + 3]!;
    } else if (colorType === 2) {
      raster.data[di] = pixels[i * 3]!;
      raster.data[di + 1] = pixels[i * 3 + 1]!;
      raster.data[di + 2] = pixels[i * 3 + 2]!;
      raster.data[di + 3] = 255;
    } else if (colorType === 3 && palette) {
      const idx = pixels[i]!;
      raster.data[di] = palette[idx * 3]!;
      raster.data[di + 1] = palette[idx * 3 + 1]!;
      raster.data[di + 2] = palette[idx * 3 + 2]!;
      raster.data[di + 3] = transparency && idx < transparency.length ? transparency[idx]! : 255;
    } else if (colorType === 0) {
      raster.data[di] = pixels[i]!;
      raster.data[di + 1] = pixels[i]!;
      raster.data[di + 2] = pixels[i]!;
      raster.data[di + 3] = 255;
    } else {
      return null;
    }
  }
  return raster;
}

export function pngSize(bytes: Uint8Array): { width: number; height: number } {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

export function isPng(bytes: Uint8Array): boolean {
  return bytes.length > 24 && bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71;
}
