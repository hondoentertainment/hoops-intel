/**
 * Minimal TrueType rasterizer for the Source Serif 4 faces used on OG cards.
 * Edge runtimes have no canvas, so glyphs are filled from glyf outlines.
 */

import { blendPixel, type Raster, type Rgb } from "./ogRaster";

type Point = { x: number; y: number; on: boolean };

type Contour = Point[];

type Glyph = {
  contours: Contour[];
  advance: number;
  xMin: number;
};

export type OgFace = {
  unitsPerEm: number;
  ascender: number;
  glyph: (code: number) => Glyph;
  measure: (text: string, size: number) => number;
};

type FontTables = {
  view: DataView;
  bytes: Uint8Array;
  tables: Map<string, { offset: number; length: number }>;
};

function u16(view: DataView, offset: number): number {
  return view.getUint16(offset);
}
function i16(view: DataView, offset: number): number {
  return view.getInt16(offset);
}
function u32(view: DataView, offset: number): number {
  return view.getUint32(offset);
}

function table(font: FontTables, tag: string): { offset: number; length: number } {
  const found = font.tables.get(tag);
  if (!found) throw new Error(`TTF missing ${tag}`);
  return found;
}

function parseTables(bytes: Uint8Array): FontTables {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const numTables = u16(view, 4);
  const tables = new Map<string, { offset: number; length: number }>();
  for (let i = 0; i < numTables; i += 1) {
    const o = 12 + i * 16;
    const tag = String.fromCharCode(bytes[o]!, bytes[o + 1]!, bytes[o + 2]!, bytes[o + 3]!);
    tables.set(tag, { offset: u32(view, o + 8), length: u32(view, o + 12) });
  }
  return { view, bytes, tables };
}

function cmapIndex(font: FontTables): (code: number) => number {
  const cmap = table(font, "cmap");
  const view = font.view;
  const num = u16(view, cmap.offset + 2);
  let format4 = 0;
  let format12 = 0;
  for (let i = 0; i < num; i += 1) {
    const rec = cmap.offset + 4 + i * 8;
    const platform = u16(view, rec);
    const encoding = u16(view, rec + 2);
    const offset = cmap.offset + u32(view, rec + 4);
    const format = u16(view, offset);
    if (format === 12 && (platform === 3 || platform === 0)) format12 = offset;
    if (format === 4 && ((platform === 3 && encoding === 1) || platform === 0)) format4 = offset;
  }
  if (format12) {
    const nGroups = u32(view, format12 + 12);
    return (code: number) => {
      for (let i = 0; i < nGroups; i += 1) {
        const g = format12 + 16 + i * 12;
        const start = u32(view, g);
        const end = u32(view, g + 4);
        const startGlyph = u32(view, g + 8);
        if (code >= start && code <= end) return startGlyph + (code - start);
      }
      return 0;
    };
  }
  if (!format4) return () => 0;
  const segCount = u16(view, format4 + 6) / 2;
  const endCodes = format4 + 14;
  const startCodes = endCodes + 2 + segCount * 2;
  const idDelta = startCodes + segCount * 2;
  const idRangeOffset = idDelta + segCount * 2;
  return (code: number) => {
    if (code > 0xffff) return 0;
    for (let i = 0; i < segCount; i += 1) {
      const end = u16(view, endCodes + i * 2);
      if (code > end) continue;
      const start = u16(view, startCodes + i * 2);
      if (code < start) return 0;
      const range = u16(view, idRangeOffset + i * 2);
      const delta = i16(view, idDelta + i * 2);
      if (range === 0) return (code + delta) & 0xffff;
      const glyphOffset = idRangeOffset + i * 2 + range + (code - start) * 2;
      const glyph = u16(view, glyphOffset);
      return glyph === 0 ? 0 : (glyph + delta) & 0xffff;
    }
    return 0;
  };
}

function locaOffset(font: FontTables, index: number, format: number): number {
  const loca = table(font, "loca");
  if (format === 0) return u16(font.view, loca.offset + index * 2) * 2;
  return u32(font.view, loca.offset + index * 4);
}

function readSimpleGlyph(view: DataView, offset: number, contoursCount: number): Contour[] {
  const endPts: number[] = [];
  let cursor = offset + 10;
  for (let i = 0; i < contoursCount; i += 1) {
    endPts.push(u16(view, cursor));
    cursor += 2;
  }
  const instructionLength = u16(view, cursor);
  cursor += 2 + instructionLength;
  const pointCount = (endPts[endPts.length - 1] ?? -1) + 1;
  const flags: number[] = [];
  while (flags.length < pointCount) {
    const flag = view.getUint8(cursor);
    cursor += 1;
    flags.push(flag);
    if (flag & 8) {
      const repeat = view.getUint8(cursor);
      cursor += 1;
      for (let i = 0; i < repeat; i += 1) flags.push(flag);
    }
  }
  const xs: number[] = [];
  let x = 0;
  for (let i = 0; i < pointCount; i += 1) {
    const flag = flags[i]!;
    if (flag & 2) {
      const dx = view.getUint8(cursor);
      cursor += 1;
      x += flag & 16 ? dx : -dx;
    } else if (!(flag & 16)) {
      x += i16(view, cursor);
      cursor += 2;
    }
    xs.push(x);
  }
  const ys: number[] = [];
  let y = 0;
  for (let i = 0; i < pointCount; i += 1) {
    const flag = flags[i]!;
    if (flag & 4) {
      const dy = view.getUint8(cursor);
      cursor += 1;
      y += flag & 32 ? dy : -dy;
    } else if (!(flag & 32)) {
      y += i16(view, cursor);
      cursor += 2;
    }
    ys.push(y);
  }
  const contours: Contour[] = [];
  let start = 0;
  for (const end of endPts) {
    const contour: Contour = [];
    for (let i = start; i <= end; i += 1) {
      contour.push({ x: xs[i]!, y: ys[i]!, on: Boolean(flags[i]! & 1) });
    }
    contours.push(contour);
    start = end + 1;
  }
  return contours;
}

function transformContours(contours: Contour[], a: number, b: number, c: number, d: number, dx: number, dy: number): Contour[] {
  return contours.map((contour) =>
    contour.map((point) => ({
      x: a * point.x + c * point.y + dx,
      y: b * point.x + d * point.y + dy,
      on: point.on,
    })),
  );
}

function readGlyphContours(font: FontTables, glyphIndex: number, locFormat: number, depth = 0): Contour[] {
  if (depth > 8) return [];
  const glyf = table(font, "glyf");
  const start = locaOffset(font, glyphIndex, locFormat);
  const end = locaOffset(font, glyphIndex + 1, locFormat);
  if (end <= start) return [];
  const offset = glyf.offset + start;
  const contoursCount = i16(font.view, offset);
  if (contoursCount >= 0) return readSimpleGlyph(font.view, offset, contoursCount);

  const contours: Contour[] = [];
  let cursor = offset + 10;
  let flags = 0;
  do {
    flags = u16(font.view, cursor);
    const component = u16(font.view, cursor + 2);
    cursor += 4;
    let dx = 0;
    let dy = 0;
    if (flags & 1) {
      const ax = i16(font.view, cursor);
      const ay = i16(font.view, cursor + 2);
      cursor += 4;
      if (flags & 2) {
        dx = ax;
        dy = ay;
      }
    } else {
      const ax = font.view.getUint8(cursor);
      const ay = font.view.getUint8(cursor + 1);
      cursor += 2;
      if (flags & 2) {
        dx = ax > 127 ? ax - 256 : ax;
        dy = ay > 127 ? ay - 256 : ay;
      }
    }
    let a = 1;
    let b = 0;
    let c = 0;
    let d = 1;
    if (flags & 8) {
      a = d = i16(font.view, cursor) / 16384;
      cursor += 2;
    } else if (flags & 64) {
      a = i16(font.view, cursor) / 16384;
      d = i16(font.view, cursor + 2) / 16384;
      cursor += 4;
    } else if (flags & 128) {
      a = i16(font.view, cursor) / 16384;
      b = i16(font.view, cursor + 2) / 16384;
      c = i16(font.view, cursor + 4) / 16384;
      d = i16(font.view, cursor + 6) / 16384;
      cursor += 8;
    }
    const child = readGlyphContours(font, component, locFormat, depth + 1);
    contours.push(...transformContours(child, a, b, c, d, dx, dy));
  } while (flags & 32);
  return contours;
}

function flattenContour(contour: Contour, scale: number): Array<{ x: number; y: number }> {
  if (contour.length === 0) return [];
  const points: Point[] = contour.map((point) => ({ ...point }));
  const expanded: Point[] = [];
  for (let i = 0; i < points.length; i += 1) {
    const current = points[i]!;
    const next = points[(i + 1) % points.length]!;
    expanded.push(current);
    if (!current.on && !next.on) {
      expanded.push({ x: (current.x + next.x) / 2, y: (current.y + next.y) / 2, on: true });
    }
  }
  let startIndex = expanded.findIndex((point) => point.on);
  if (startIndex < 0) startIndex = 0;
  const ordered = expanded.slice(startIndex).concat(expanded.slice(0, startIndex));
  const out: Array<{ x: number; y: number }> = [];
  const start = ordered[0]!;
  out.push({ x: start.x * scale, y: start.y * scale });
  for (let i = 1; i <= ordered.length; i += 1) {
    const current = ordered[i % ordered.length]!;
    if (current.on) {
      out.push({ x: current.x * scale, y: current.y * scale });
      continue;
    }
    const next = ordered[(i + 1) % ordered.length]!;
    const prev = out[out.length - 1]!;
    const cx = current.x * scale;
    const cy = current.y * scale;
    const ex = next.x * scale;
    const ey = next.y * scale;
    const steps = 8;
    for (let s = 1; s <= steps; s += 1) {
      const t = s / steps;
      const mt = 1 - t;
      out.push({
        x: mt * mt * prev.x + 2 * mt * t * cx + t * t * ex,
        y: mt * mt * prev.y + 2 * mt * t * cy + t * t * ey,
      });
    }
    i += 1;
  }
  return out;
}

function fillPolygons(raster: Raster, polygons: Array<Array<{ x: number; y: number }>>, color: Rgb, originX: number, originY: number) {
  const edges: Array<{ x0: number; y0: number; x1: number; y1: number }> = [];
  let minY = raster.height;
  let maxY = 0;
  for (const poly of polygons) {
    for (let i = 0; i < poly.length; i += 1) {
      const a = poly[i]!;
      const b = poly[(i + 1) % poly.length]!;
      const x0 = originX + a.x;
      const y0 = originY - a.y;
      const x1 = originX + b.x;
      const y1 = originY - b.y;
      if (y0 === y1) continue;
      edges.push({ x0, y0, x1, y1 });
      minY = Math.min(minY, y0, y1);
      maxY = Math.max(maxY, y0, y1);
    }
  }
  const yStart = Math.max(0, Math.floor(minY));
  const yEnd = Math.min(raster.height - 1, Math.ceil(maxY));
  const samples = 4;
  for (let y = yStart; y <= yEnd; y += 1) {
    const cover = new Float32Array(raster.width);
    for (let s = 0; s < samples; s += 1) {
      const yy = y + (s + 0.5) / samples;
      const hits: Array<{ x: number; dir: number }> = [];
      for (const edge of edges) {
        const { x0, y0, x1, y1 } = edge;
        if ((yy < y0 && yy < y1) || (yy >= y0 && yy >= y1)) continue;
        const t = (yy - y0) / (y1 - y0);
        hits.push({ x: x0 + t * (x1 - x0), dir: y1 > y0 ? 1 : -1 });
      }
      hits.sort((a, b) => a.x - b.x);
      let winding = 0;
      for (let i = 0; i < hits.length - 1; i += 1) {
        winding += hits[i]!.dir;
        if (winding === 0) continue;
        const xA = hits[i]!.x;
        const xB = hits[i + 1]!.x;
        const left = Math.max(0, xA);
        const right = Math.min(raster.width, xB);
        if (right <= left) continue;
        const xStart = Math.floor(left);
        const xEnd = Math.min(raster.width - 1, Math.ceil(right) - 1);
        for (let x = xStart; x <= xEnd; x += 1) {
          const overlap = Math.min(right, x + 1) - Math.max(left, x);
          if (overlap > 0) cover[x]! += overlap / samples;
        }
      }
    }
    for (let x = 0; x < raster.width; x += 1) {
      if (cover[x]! > 0) blendPixel(raster, x, y, color, Math.min(1, cover[x]!));
    }
  }
}

export function parseOgFace(bytes: Uint8Array): OgFace {
  const font = parseTables(bytes);
  const head = table(font, "head");
  const hhea = table(font, "hhea");
  const hmtx = table(font, "hmtx");
  const maxp = table(font, "maxp");
  const unitsPerEm = u16(font.view, head.offset + 18);
  const locFormat = i16(font.view, head.offset + 50);
  const ascender = i16(font.view, hhea.offset + 4);
  const numGlyphs = u16(font.view, maxp.offset + 4);
  const numHMetrics = u16(font.view, hhea.offset + 34);
  const cmap = cmapIndex(font);
  const cache = new Map<number, Glyph>();

  const advanceOf = (glyphIndex: number) => {
    const index = Math.min(glyphIndex, numHMetrics - 1);
    return u16(font.view, hmtx.offset + index * 4);
  };

  const glyph = (code: number): Glyph => {
    const glyphIndex = cmap(code);
    const cached = cache.get(glyphIndex);
    if (cached) return cached;
    const contours = glyphIndex < numGlyphs ? readGlyphContours(font, glyphIndex, locFormat) : [];
    let xMin = 0;
    if (contours.length) {
      xMin = Math.min(...contours.flatMap((contour) => contour.map((point) => point.x)));
    }
    const built = { contours, advance: advanceOf(glyphIndex), xMin };
    cache.set(glyphIndex, built);
    return built;
  };

  return {
    unitsPerEm,
    ascender,
    glyph,
    measure(text: string, size: number) {
      let width = 0;
      for (const char of text) {
        width += (glyph(char.codePointAt(0) ?? 32).advance / unitsPerEm) * size;
      }
      return width;
    },
  };
}

export function drawText(
  raster: Raster,
  face: OgFace,
  text: string,
  x: number,
  baseline: number,
  size: number,
  color: Rgb,
): number {
  const scale = size / face.unitsPerEm;
  let cursor = x;
  for (const char of text) {
    const glyph = face.glyph(char.codePointAt(0) ?? 32);
    if (glyph.contours.length) {
      const polygons = glyph.contours.map((contour) => flattenContour(contour, scale));
      fillPolygons(raster, polygons, color, cursor, baseline);
    }
    cursor += glyph.advance * scale;
  }
  return cursor;
}

export function wrapText(face: OgFace, text: string, size: number, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0]!;
  for (const word of words.slice(1)) {
    const next = `${current} ${word}`;
    if (face.measure(next, size) <= maxWidth) current = next;
    else {
      lines.push(current);
      current = word;
    }
  }
  lines.push(current);
  return lines;
}

export function fitSize(face: OgFace, text: string, maxWidth: number, start: number, min = 18): number {
  let size = start;
  while (size > min && face.measure(text, size) > maxWidth) size -= 1;
  return size;
}
