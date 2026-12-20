import { parseOgFace, type OgFace } from "./ogFont";

export type OgTypefaces = {
  regular: OgFace;
  semibold: OgFace;
  bold: OgFace;
};

const FILES = {
  regular: "SourceSerif4-Regular.ttf",
  semibold: "SourceSerif4-Semibold.ttf",
  bold: "SourceSerif4-Bold.ttf",
} as const;

let cached: OgTypefaces | null = null;

async function readFont(name: string, origin?: string): Promise<Uint8Array> {
  try {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const url = await import("node:url");
    const here = path.dirname(url.fileURLToPath(import.meta.url));
    const candidates = [
      path.resolve(here, "../../../public/fonts", name),
      path.resolve(process.cwd(), "public/fonts", name),
      path.resolve(process.cwd(), "dist", "fonts", name),
    ];
    for (const file of candidates) {
      try {
        return new Uint8Array(await fs.readFile(file));
      } catch {
        // Try the next packaged location.
      }
    }
  } catch {
    // Edge runtimes load the same files over HTTP.
  }
  if (!origin) throw new Error(`Missing OG font ${name}`);
  const response = await fetch(`${origin}/fonts/${name}`);
  if (!response.ok) throw new Error(`OG font ${name} returned ${response.status}`);
  return new Uint8Array(await response.arrayBuffer());
}

export async function loadOgTypefaces(origin?: string): Promise<OgTypefaces> {
  if (cached) return cached;
  const [regular, semibold, bold] = await Promise.all([
    readFont(FILES.regular, origin),
    readFont(FILES.semibold, origin),
    readFont(FILES.bold, origin),
  ]);
  cached = {
    regular: parseOgFace(regular),
    semibold: parseOgFace(semibold),
    bold: parseOgFace(bold),
  };
  return cached;
}
