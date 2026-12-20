import { parseOgFace, type OgFace } from "./ogFont";
import {
  SOURCE_SERIF_BOLD_B64,
  SOURCE_SERIF_REGULAR_B64,
  SOURCE_SERIF_SEMIBOLD_B64,
  decodeFontBase64,
} from "./ogFontBytes";

export type OgTypefaces = {
  regular: OgFace;
  semibold: OgFace;
  bold: OgFace;
};

let cached: OgTypefaces | null = null;

export async function loadOgTypefaces(_origin?: string): Promise<OgTypefaces> {
  if (cached) return cached;
  cached = {
    regular: parseOgFace(decodeFontBase64(SOURCE_SERIF_REGULAR_B64)),
    semibold: parseOgFace(decodeFontBase64(SOURCE_SERIF_SEMIBOLD_B64)),
    bold: parseOgFace(decodeFontBase64(SOURCE_SERIF_BOLD_B64)),
  };
  return cached;
}
