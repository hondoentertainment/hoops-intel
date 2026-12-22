import { buildMorningCoffee } from "../client/src/lib/morningRecap.js";
import { renderRecapCardPng } from "../client/src/lib/recapPng.js";
import { handlePlayerHealthRequest } from "./_lib/playerHealthProxy.js";
import {
  FLAGSHIP_OG_TYPES,
  editionCardModel,
  liveFlagshipCardModel,
  gameCardModel,
  isPlayerHealthPayload,
  playerCardModel,
  playerHealthCardModel,
  playersCardModel,
  renderOgCardPng,
  repoPlayerHealthCardModel,
  repoPlayersCardModel,
  teamCardModel,
  type FlagshipOgType,
} from "../client/src/lib/ogCards.js";
import { nbaTodayYyyymmdd, parseDateQuery } from "../client/src/lib/playerHealth.js";
import { gamePreviews, gameResults, pulseEdition, pulseIndex, statLeaders } from "../client/src/lib/pulseData.js";
import { encodePng, createRaster, fillRect, strokeRect, RED, RULE } from "../client/src/lib/ogRaster.js";
import { drawText } from "../client/src/lib/ogFont.js";
import { loadOgTypefaces } from "../client/src/lib/ogTypefaces.js";
import { renderCompareOgFromRequest } from "../client/src/lib/compareOgCard.js";

export const config = { runtime: "edge" };

function recapModel() {
  return buildMorningCoffee({
    date: pulseEdition.date,
    edition: pulseEdition.edition,
    results: gameResults,
    pulse: pulseIndex,
    leaders: statLeaders,
    previews: gamePreviews,
  });
}

function pngHeaders(): HeadersInit {
  return {
    "Content-Type": "image/png",
    "Cache-Control": "public, max-age=300, s-maxage=3600",
  };
}

function isFlagship(type: string | null): type is FlagshipOgType {
  return Boolean(type && (FLAGSHIP_OG_TYPES as readonly string[]).includes(type));
}

async function fallbackPng(origin: string): Promise<Uint8Array<ArrayBuffer>> {
  const faces = await loadOgTypefaces(origin);
  const raster = createRaster();
  fillRect(raster, 0, 0, 1200, 14, RED);
  strokeRect(raster, 56, 48, 1088, 534, RULE, 2);
  drawText(raster, faces.semibold, "DAILY NBA DESK", 96, 150, 24, [0x68, 0x63, 0x59]);
  drawText(raster, faces.bold, "Hoops Intel", 96, 280, 72, [0x14, 0x12, 0x0b]);
  drawText(raster, faces.regular, "Scores, Pulse Index, injuries, and tonight's slate.", 96, 340, 28, [0x68, 0x63, 0x59]);
  drawText(raster, faces.regular, "hoopsintel.net", 96, 500, 24, [0x14, 0x12, 0x0b]);
  return encodePng(raster);
}

export default async function handler(req: Request) {
  const url = new URL(req.url);
  const origin = url.origin;
  const player = url.searchParams.get("player");
  const type = url.searchParams.get("type");
  const gameId = url.searchParams.get("gameId");
  const team = url.searchParams.get("team");
  const date = url.searchParams.get("date");

  try {
    if (type === "recap") {
      const png = await renderRecapCardPng(recapModel(), origin);
      return new Response(png, { headers: pngHeaders() });
    }
    if (type === "compare") {
      const png = await renderCompareOgFromRequest(url, origin);
      return new Response(png, { headers: pngHeaders() });
    }
    if (type === "edition") {
      const png = await renderOgCardPng(editionCardModel(date), origin);
      return new Response(png, { headers: pngHeaders() });
    }
    if (isFlagship(type)) {
      const png = await renderOgCardPng(await liveFlagshipCardModel(type), origin);
      return new Response(png, { headers: pngHeaders() });
    }
    if (type === "players") {
      let model = repoPlayersCardModel();
      try {
        const health = await handlePlayerHealthRequest(
          new Request("https://hoopsintel.net/api/player-health"),
        );
        if (health.ok) {
          const payload: unknown = await health.json();
          if (isPlayerHealthPayload(payload)) model = playersCardModel(payload);
        }
      } catch {
        // Keep the published directory counts when the live ESPN pull is unavailable.
      }
      const png = await renderOgCardPng(model, origin);
      return new Response(png, { headers: pngHeaders() });
    }
    if (type === "player-health") {
      const date = parseDateQuery(url.searchParams.get("date")) ?? nbaTodayYyyymmdd();
      let model = repoPlayerHealthCardModel(date);
      try {
        const health = await handlePlayerHealthRequest(
          new Request(`https://hoopsintel.net/api/player-health?date=${encodeURIComponent(date)}`),
        );
        if (health.ok) {
          const payload: unknown = await health.json();
          if (isPlayerHealthPayload(payload)) model = playerHealthCardModel(payload);
        }
      } catch {
        // Keep the published slate counts when the live ESPN pull is unavailable.
      }
      const png = await renderOgCardPng(model, origin);
      return new Response(png, { headers: pngHeaders() });
    }
    if ((type === "game" || gameId) && gameId) {
      const png = await renderOgCardPng(gameCardModel(gameId), origin);
      return new Response(png, { headers: pngHeaders() });
    }
    if ((type === "team" || team) && team) {
      const png = await renderOgCardPng(teamCardModel(team), origin);
      return new Response(png, { headers: pngHeaders() });
    }
    if (player || type === "player") {
      const slug = player || url.searchParams.get("slug") || "";
      const png = await renderOgCardPng(playerCardModel(slug), origin);
      return new Response(png, { headers: pngHeaders() });
    }
    return new Response(await fallbackPng(origin), { headers: pngHeaders() });
  } catch (error) {
    console.error("OG card render failed", error);
    try {
      return new Response(await fallbackPng(origin), { headers: pngHeaders() });
    } catch (fallbackError) {
      console.error("OG fallback render failed", fallbackError);
      return new Response("OG image unavailable", { status: 500 });
    }
  }
}
