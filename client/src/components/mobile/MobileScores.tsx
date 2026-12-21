import { useMemo, useState } from "react";
import { useSearchParams } from "wouter";
import RestContextBadges from "../RestContextBadges";
import { teamName } from "../../lib/identity";
import { editionStandingLines, finalsPagerLabel, scoreLeaderLine, type StandingLine } from "../../lib/mobileDesk";
import { makeGameId } from "../../lib/gameCenter";
import { gamePreviews, gameResults, pulseEdition } from "../../lib/pulseData";
import type { NbaStandings } from "../../lib/standings";
import { usePlayerHealth } from "../../lib/usePlayerHealth";
import { useRestContext } from "../../lib/useRestContext";

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

function liveLines(data: NbaStandings): StandingLine[] {
  return [...data.west, ...data.east].map((row) => ({
    seed: row.seed,
    abbr: row.team,
    name: row.shortName || teamName(row.team),
    record: `${row.wins}-${row.losses}`,
    pct: row.pct,
    gb: row.gb,
    streak: row.streak,
    last10: row.last10,
    conf: row.conf,
    zone: row.zone,
  }));
}

function formatUpdated(fetchedAt: number): string {
  return new Date(fetchedAt).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

export default function MobileScores({
  standings,
  standingsError,
  onRetry,
}: {
  standings: NbaStandings | null;
  standingsError: string | null;
  onRetry: () => void;
}) {
  const [params, setParams] = useSearchParams();
  const view = params.get("view") === "standings" ? "standings" : "games";
  const [conference, setConference] = useState<"west" | "east" | "league">("west");
  const rows = useMemo(() => (standings ? liveLines(standings) : editionStandingLines()), [standings]);
  const visible = conference === "league" ? rows : rows.filter((row) => row.conf === conference);
  const label = finalsPagerLabel();
  const previewIds = gamePreviews.map(
    (preview) => preview.gameId || makeGameId(preview.awayTeam, preview.homeTeam, pulseEdition.date),
  );
  const resultIds = gameResults.map((game) => game.gameId);
  const rest = useRestContext([...previewIds, ...resultIds]);
  const health = usePlayerHealth();

  return (
    <div data-testid="mobile-scores">
      <div className="px-4 pt-5 flex flex-col gap-3">
        <div className="flex items-end justify-between gap-3">
          <h1
            className="text-[30px] leading-[35px] font-bold tracking-[-0.45px]"
            style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#141414)" }}
          >
            Scores
          </h1>
          <p className="text-[13px] font-medium pb-1" style={{ color: "var(--hi-muted,#686359)" }}>
            Source: ESPN
          </p>
        </div>
        <div
          className="flex h-11 p-[3px] rounded-xl"
          style={{ background: "var(--hi-surface-2,#EFEBE2)" }}
          role="tablist"
          aria-label="Scores sections"
        >
          {(
            [
              ["games", "Games"],
              ["standings", "Standings"],
            ] as const
          ).map(([id, title]) => {
            const selected = view === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={`flex-1 rounded-[9px] text-sm font-semibold min-h-11 ${focusRing}`}
                style={{
                  background: selected ? "var(--hi-surface,#fff)" : "transparent",
                  color: selected ? "var(--hi-text,#141414)" : "var(--hi-ink-secondary,#4A4740)",
                  boxShadow: selected ? "0 1px 1px rgba(20,20,20,0.12)" : undefined,
                }}
                onClick={() => setParams(id === "standings" ? { view: "standings" } : {}, { replace: true })}
              >
                {title}
              </button>
            );
          })}
        </div>
        <a
          href="/player-health"
          className={`min-h-11 inline-flex items-center text-sm font-semibold underline ${focusRing}`}
          style={{ color: "var(--hi-brand,#C8102E)" }}
        >
          View full Player Health Dashboard by game →
        </a>
        {view === "games" ? (
          <div
            className="flex items-center h-11 rounded-xl border"
            style={{ background: "var(--hi-surface,#fff)", borderColor: "var(--hi-hairline,#E2DDD1)" }}
          >
            <button type="button" className={`size-11 ${focusRing}`} aria-label="Previous slate" disabled aria-disabled="true">
              <Chevron dir="left" />
            </button>
            <p className="flex-1 text-center text-[15px] font-semibold" style={{ color: "var(--hi-text,#141414)" }}>
              {label}
            </p>
            <button type="button" className={`size-11 ${focusRing}`} aria-label="Next slate" disabled aria-disabled="true">
              <Chevron dir="right" />
            </button>
          </div>
        ) : (
          <div
            className="flex h-11 p-[3px] rounded-xl"
            role="tablist"
            aria-label="Conference"
            style={{ background: "var(--hi-surface-2,#EFEBE2)" }}
          >
            {(
              [
                ["west", "West"],
                ["east", "East"],
                ["league", "League"],
              ] as const
            ).map(([id, title]) => {
              const selected = conference === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`flex-1 rounded-[9px] text-sm font-semibold min-h-11 ${focusRing}`}
                  style={{
                    background: selected ? "var(--hi-surface,#fff)" : "transparent",
                    color: selected ? "var(--hi-text,#141414)" : "var(--hi-ink-secondary,#4A4740)",
                  }}
                  onClick={() => setConference(id)}
                >
                  {title}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {view === "games" ? (
        <div className="pt-4" data-testid="mobile-scores-games">
          {gamePreviews.length > 0 ? (
            <section className="pb-4" data-testid="mobile-tonight-slate">
              <h2
                className="px-4 pb-2 text-[18px] leading-6 font-semibold"
                style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#141414)" }}
              >
                Tonight
              </h2>
              <ul className="list-none m-0 p-0 border-t" style={{ borderColor: "var(--hi-hairline,#E2DDD1)" }}>
                {gamePreviews.map((preview, index) => {
                  const gameId = preview.gameId || makeGameId(preview.awayTeam, preview.homeTeam, pulseEdition.date);
                  return (
                    <li key={gameId} style={{ background: index % 2 === 1 ? "var(--hi-surface,#fff)" : "transparent" }}>
                      <a
                        href={`/game/${gameId}`}
                        className={`flex items-center gap-3.5 px-4 py-3 min-h-[72px] ${focusRing}`}
                      >
                        <span className="flex-1 min-w-0">
                          <span className="block text-[17px] font-bold" style={{ color: "var(--hi-text,#141414)" }}>
                            {preview.awayTeam} @ {preview.homeTeam}
                          </span>
                          <span className="block pt-1 text-[13px] leading-[18px] font-medium" style={{ color: "var(--hi-ink-secondary,#4A4740)" }}>
                            {[preview.time, preview.tv].filter(Boolean).join(" · ")}
                          </span>
                        </span>
                        <Chevron dir="right" />
                      </a>
                      <RestContextBadges
                        context={rest.byGameId.get(gameId) ?? null}
                        health={health.data}
                        away={preview.awayTeam}
                        home={preview.homeTeam}
                        compact
                      />
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}
          {gameResults.length === 0 ? (
            <p className="mx-4 rounded-xl border border-dashed px-4 py-6 text-sm" style={{ borderColor: "var(--hi-control-border,#827C70)", color: "var(--hi-muted,#686359)" }}>
              No finals on this slate.
            </p>
          ) : (
            <ul className="list-none m-0 p-0 border-t" style={{ borderColor: "var(--hi-hairline,#E2DDD1)" }}>
              {gameResults.map((game, index) => {
                const tied = game.homeScore === game.awayScore;
                const homeWon = tied || game.homeScore > game.awayScore;
                const awayWon = tied || game.awayScore > game.homeScore;
                return (
                  <li key={game.gameId} style={{ background: index % 2 === 1 ? "var(--hi-surface,#fff)" : "transparent" }}>
                    <a
                      href={`/game/${game.gameId}`}
                      className={`flex items-center gap-3.5 px-4 py-3 min-h-[88px] ${focusRing}`}
                    >
                      <span className="flex-1 min-w-0">
                        <ScoreLine abbr={game.awayTeam} score={game.awayScore} won={awayWon} />
                        <ScoreLine abbr={game.homeTeam} score={game.homeScore} won={homeWon} />
                        <span className="block pt-1 text-[13px] leading-[18px] font-medium truncate" style={{ color: "var(--hi-ink-secondary,#4A4740)" }}>
                          {scoreLeaderLine(game)}
                        </span>
                      </span>
                      <span className="w-px self-stretch" style={{ background: "var(--hi-hairline,#E2DDD1)" }} aria-hidden />
                      <span className="w-14 shrink-0 flex flex-col items-center gap-1.5">
                        <span className="text-[13px] leading-[18px] font-bold" style={{ color: "var(--hi-text,#141414)" }}>
                          FINAL
                        </span>
                        <Chevron dir="right" />
                      </span>
                    </a>
                    <div className="border-b" style={{ borderColor: "var(--hi-hairline,#E2DDD1)" }}>
                      <RestContextBadges
                        context={rest.byGameId.get(game.gameId) ?? null}
                        health={health.data}
                        away={game.awayTeam}
                        home={game.homeTeam}
                        compact
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : (
        <div className="pt-4" data-testid="mobile-scores-standings">
          {standingsError ? (
            <div
              className="mx-4 mb-3 rounded-xl border px-4 py-3 flex items-start gap-3"
              role="status"
              style={{ background: "#FFF8EB", borderColor: "#E7C98A", color: "var(--hi-text,#141414)" }}
            >
              <p className="flex-1 text-sm">
                <span className="font-semibold">Feed delayed. </span>
                {standings ? `Showing the table from ${formatUpdated(standings.fetchedAt)}.` : "Showing today’s edition table."}
              </p>
              <button type="button" onClick={onRetry} className={`text-sm font-semibold min-h-11 px-2 ${focusRing}`} style={{ color: "var(--hi-brand,#C8102E)" }}>
                Retry
              </button>
            </div>
          ) : standings ? (
            <p className="px-4 pb-2 text-[13px] font-medium" style={{ color: "var(--hi-muted,#686359)" }}>
              Live from ESPN · updated {formatUpdated(standings.fetchedAt)}
            </p>
          ) : (
            <p className="px-4 pb-2 text-[13px] font-medium" style={{ color: "var(--hi-muted,#686359)" }}>
              Today’s edition table
            </p>
          )}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left border-t" style={{ borderColor: "var(--hi-hairline,#E2DDD1)" }}>
              <caption className="sr-only">
                {conference === "league" ? "League" : conference === "west" ? "Western conference" : "Eastern conference"} standings
              </caption>
              <thead>
                <tr className="text-[12px] font-bold uppercase tracking-[0.06em]" style={{ color: "var(--hi-muted,#686359)" }}>
                  <th className="px-4 py-2 font-bold">Team</th>
                  <th className="px-2 py-2 font-bold">W-L</th>
                  <th className="px-2 py-2 font-bold">PCT</th>
                  <th className="px-2 py-2 font-bold">GB</th>
                  <th className="px-2 py-2 font-bold">STRK</th>
                  <th className="px-2 py-2 font-bold">L10</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr
                    key={`${row.conf}-${row.abbr}`}
                    data-testid="mobile-standings-row"
                    style={{
                      background: row.zone === "play-in" ? "var(--hi-brand-soft,#F8E6E8)" : "var(--hi-surface,#fff)",
                    }}
                  >
                    <td className="px-4 py-0 border-t" style={{ borderColor: "var(--hi-hairline,#E2DDD1)" }}>
                      <a href={`/team/${row.abbr.toLowerCase()}`} className={`flex items-center gap-2 min-h-11 ${focusRing}`}>
                        <span
                          className="w-1.5 h-6 rounded-full"
                          style={{ background: row.zone === "playoff" ? "var(--hi-success,#167B46)" : row.zone === "play-in" ? "var(--hi-warn,#B26B00)" : "transparent" }}
                          aria-hidden
                        />
                        <span className="w-4 text-sm font-bold tabular-nums" style={{ color: "var(--hi-text,#141414)" }}>
                          {row.seed}
                        </span>
                        <span>
                          <span className="block text-sm font-bold" style={{ color: "var(--hi-text,#141414)" }}>
                            {row.abbr}
                          </span>
                          <span className="block text-[12px]" style={{ color: "var(--hi-muted,#686359)" }}>
                            {row.name}
                          </span>
                        </span>
                      </a>
                    </td>
                    <td className="px-2 text-sm font-semibold tabular-nums border-t" style={{ color: "var(--hi-text,#141414)", borderColor: "var(--hi-hairline,#E2DDD1)" }}>
                      {row.record}
                    </td>
                    <td className="px-2 text-sm tabular-nums border-t" style={{ color: "var(--hi-text,#141414)", borderColor: "var(--hi-hairline,#E2DDD1)" }}>
                      {row.pct}
                    </td>
                    <td className="px-2 text-sm tabular-nums border-t" style={{ color: "var(--hi-text,#141414)", borderColor: "var(--hi-hairline,#E2DDD1)" }}>
                      {row.gb}
                    </td>
                    <td className="px-2 text-sm font-semibold border-t" style={{ color: row.streak.startsWith("L") ? "var(--hi-danger,#B42318)" : "var(--hi-success,#167B46)", borderColor: "var(--hi-hairline,#E2DDD1)" }}>
                      {row.streak}
                    </td>
                    <td className="px-2 text-sm tabular-nums border-t" style={{ color: "var(--hi-muted,#686359)", borderColor: "var(--hi-hairline,#E2DDD1)" }}>
                      {row.last10}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="px-4 pt-3 text-[13px]" style={{ color: "var(--hi-muted,#686359)" }}>
            Playoff seeds 1–6. Swipe the table for last 10.{" "}
            <a href="/standings" className={`font-semibold underline ${focusRing}`} style={{ color: "var(--hi-brand,#C8102E)" }}>
              Open the full board
            </a>
          </p>
        </div>
      )}
    </div>
  );
}

function ScoreLine({ abbr, score, won }: { abbr: string; score: number; won: boolean }) {
  return (
    <span className="flex items-center h-[26px] text-[17px]">
      <span className={`w-14 ${won ? "font-bold" : "font-medium"}`} style={{ color: won ? "var(--hi-text,#141414)" : "var(--hi-muted,#686359)" }}>
        {abbr}
      </span>
      <span className={`ml-auto ${won ? "font-bold" : "font-medium"}`} style={{ color: won ? "var(--hi-text,#141414)" : "var(--hi-muted,#686359)" }}>
        {score}
      </span>
    </span>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="inline-block mx-auto" style={{ color: "var(--hi-muted,#686359)" }}>
      {dir === "left" ? <path d="M15 6 9 12l6 6" /> : <path d="M9 6l6 6-6 6" />}
    </svg>
  );
}
