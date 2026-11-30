#!/usr/bin/env node
// Confirms the desk share image is a 1200×630 PNG. The SVG stays as the design source.
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const png = readFileSync(join(ROOT, "public/og/desk.png"));
if (png.length < 24 || png.readUInt32BE(0) !== 0x89504e47) {
  throw new Error("public/og/desk.png is not a PNG");
}
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
if (width !== 1200 || height !== 630) {
  throw new Error(`desk.png is ${width}x${height}, expected 1200x630`);
}
console.log("✓ Desk OG image is public/og/desk.png 1200x630");
