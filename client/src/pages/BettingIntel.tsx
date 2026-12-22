import ToolPageLayout from "../components/ToolPageLayout";
import { CampDeskEmpty } from "../components/enhanced/CampDeskUi";
import { BookConsensusPanel, BooksPendingNote } from "../components/BookConsensusPanel";
import { gamePreviews, pulseEdition } from "../lib/pulseData";
import { lineMovementForMatchup, spreadMoved } from "../lib/lineMovement";
import { lineOpenersArchive } from "../lib/lineOpenersArchiveData";
import { bookGamesMissingFromPreviews, booksForMatchup, oddsBooksGames, slateHasExternalQuotes, type OddsBooksGame } from "../lib/oddsBooks";
import { slateMarketVsEditorialStats } from "../lib/editionPredictionStats";
import { bettingDisclaimer, compactBettingStatusLine, summarizeLineMovementEducation, slateLineMovementSummary, slateLineHonestyNotice } from "../lib/bettingLineStory";
import { makeGameId } from "../lib/gameCenter";
import { formatLineMovementBadge } from "../lib/spreadMovement";
import { liveWireMonthGateClosed } from "../lib/deskMode";

function MarketQuoteList({ games, intro, headingId }: { games: OddsBooksGame[]; intro: string; headingId: string }) {
  if (!games.length) return null;
  return (
    <section className="mb-12" aria-labelledby={headingId}>
      <h2 id={headingId} className="hi-th mb-2">
        Books on the board
      </h2>
      <p className="text-sm mb-4" style={{ color: "var(--hi-muted,#5c5c58)" }}>
        {intro}
      </p>
      <div className="space-y-4">
        {games.map((game) => (
          <article key={`${game.awayTeam}-${game.homeTeam}`} className="enhanced-card p-4">
            <h3 className="hi-title text-base mb-1" style={{ color: "var(--hi-text,#0a0a0a)" }}>
              {game.awayTeam} @ {game.homeTeam}
            </h3>
            <p className="mono-data text-sm mb-3" style={{ color: "var(--hi-muted,#5c5c58)" }}>
              {game.closingSpread}
            </p>
            <BookConsensusPanel game={game} />
          </article>
        ))}
      </div>
    </section>
  );
}

function lineLadder(opener?: string, closer?: string, current?: string): string | null {
  const parts = [opener, closer, current].filter(Boolean);
  if (parts.length === 0) return null;
  const unique = parts.filter((p, i) => i === 0 || p !== parts[i - 1]);
  return unique.length > 1 ? unique.join(" → ") : unique[0] ?? null;
}

export default function BettingIntel() {
  const slate = slateMarketVsEditorialStats(gamePreviews);
  const movement = slateLineMovementSummary(gamePreviews, (away, home) => {
    const lm = lineMovementForMatchup(away, home);
    return lm ? { openingSpread: lm.openingSpread, closingSpread: lm.closingSpread } : undefined;
  });
  const hasExternalQuotes = slateHasExternalQuotes(gamePreviews);
  const honesty = slateLineHonestyNotice(movement.rows, { hasExternalQuotes });

  return (
    <ToolPageLayout
      subtitle="TOOLS"
      sectionLabel="Market context"
      title="Betting intel"
      description="Morning openers, edition closers, and current lines — editorial snapshots, never bet advice."
    >

      <aside className="hi-status-strip" data-testid="betting-status-strip" role="status">
        <p className="text-sm leading-5" style={{ color: "var(--hi-text,#14120B)" }}>
          {compactBettingStatusLine({
            honestyTitle: honesty?.title,
            moved: movement.moved,
            comparable: movement.comparable,
            aligned: slate.aligned,
            slateComparable: slate.comparable,
          })}
        </p>
      </aside>

      <details className="hi-disclosure" data-testid="betting-lines-disclosure">
        <summary>How lines &amp; disclosures work</summary>
        <div className="hi-disclosure-body hi-callout-stack">
          <p className="hi-callout hi-callout-danger text-xs leading-relaxed">
            {bettingDisclaimer()}
          </p>
          <p className="text-sm leading-relaxed" style={{ color: "var(--hi-muted,#686359)" }}>
            Openers freeze at the morning edition; closers sync from the edition board; current lines refresh via The Odds API on midday and post-game runs. Cards below show opener → closer → current, and what those numbers are responding to.
          </p>
          {honesty ? (
            <aside
              data-testid="betting-line-honesty-notice"
              className="hi-callout hi-callout-neutral"
              style={{
                fontFamily: 'var(--hi-font-display, "Source Serif 4", "Iowan Old Style", Palatino, serif)',
              }}
            >
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "#C8102E", marginBottom: "0.5rem" }}>
                {honesty.title}
              </p>
              <p className="text-sm leading-relaxed" style={{ color: "#686359" }}>
                {honesty.body}
              </p>
            </aside>
          ) : null}
          {movement.comparable > 0 ? (
            <div className="hi-callout hi-callout-warn text-sm leading-relaxed">
              <strong>Slate movement:</strong> {movement.moved}/{movement.comparable} matchups moved opener → current (
              {movement.comparable ? Math.round((movement.moved / movement.comparable) * 100) : 0}%).
              {movement.rows.filter((r) => r.moved).length > 0 ? (
                <ul className="text-xs mono-data list-disc">
                  {movement.rows
                    .filter((r) => r.moved)
                    .slice(0, 4)
                    .map((r) => (
                      <li key={r.matchup}>
                        {r.matchup}: {r.opener} → {r.current}
                      </li>
                    ))}
                </ul>
              ) : (
                <span className="block text-xs" style={{ marginTop: "0.25rem" }}>Board held steady overnight — injury or rest news is the main catalyst to watch.</span>
              )}
            </div>
          ) : null}
          {slate.comparable > 0 && slate.pct !== null ? (
            <p className="hi-callout hi-callout-success text-sm leading-relaxed mono-data">
              Slate vs editorial: the posted favorite matches the desk&apos;s straight-up game read on{" "}
              <strong style={{ color: "#047857" }}>
                {slate.aligned}/{slate.comparable}
              </strong>{" "}
              games (<strong>{slate.pct}%</strong>). Where they differ, the cards below spell out the injury, rest, and pace context.
            </p>
          ) : null}
        </div>
      </details>

      {gamePreviews.length === 0 && oddsBooksGames.length === 0 ? (
        <CampDeskEmpty
          title="No live board"
          body={
            liveWireMonthGateClosed()
              ? "No games on the desk, so there is no line on the board. Multi-book quotes stay blank until The Odds API returns books[] for a real slate — Hoops Intel does not invent spreads. The scores wire stays held until ~Oct 1."
              : "No games on the desk, so there is no line on the board. Multi-book quotes stay blank until The Odds API returns books[] — Hoops Intel does not invent spreads."
          }
          pill="NO LINES"
        />
      ) : null}

      {gamePreviews.length === 0 ? (
        <MarketQuoteList
          games={oddsBooksGames}
          headingId="books-board-heading"
          intro="These rows are The Odds API books[] only. Today’s desk has no editorial preview, storyline, or total for them."
        />
      ) : null}

      <div className="space-y-8">
        {gamePreviews.map((g, i) => {
          const lm = lineMovementForMatchup(g.awayTeam, g.homeTeam);
          const opener =
            lm?.openingSpread ||
            ("openingSpread" in g ? (g as { openingSpread?: string }).openingSpread : undefined);
          const closer = g.spread;
          const current = lm?.closingSpread || g.spread;
          const gameHref = `/game/${("gameId" in g && g.gameId) || makeGameId(g.awayTeam, g.homeTeam, pulseEdition.date)}`;
          const ladder = lineLadder(opener, closer, current);
          const moveBadge =
            opener && current && spreadMoved(opener, current) ? formatLineMovementBadge(opener, current) : null;
          const edu = summarizeLineMovementEducation({
            ...g,
            spread: current,
            openingSpread: opener,
          });

          return (
            <article
              key={i}
              data-testid="betting-matchup-card"
              className="rounded-xl p-6"
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.07)",
              }}
            >
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div>
                  <div className="mono-data text-xs mb-2" style={{ color: "var(--hi-accent-text,#146a8c)" }}>
                    {g.tv ? `${g.tv} · ` : ""}
                    {g.time ?? "TBD"}
                  </div>
                  <a href={gameHref} className="group block">
                    <div className="text-xl font-bold text-white flex flex-wrap gap-2 items-baseline group-hover:text-[var(--hi-muted)] transition-colors">
                      <span>{g.awayTeam}</span>
                      <span style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>@</span>
                      <span>{g.homeTeam}</span>
                    </div>
                  </a>
                  <div className="mono-data mt-3 text-lg" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                    {current} · O/U {g.overUnder}
                  </div>
                  {ladder ? (
                    <div className="mt-2 text-[11px] mono-data text-emerald-200/85">
                      {opener ? (
                        <>
                          Opener&nbsp;{opener}
                          {closer && closer !== opener ? (
                            <>
                              {" → "}Closer&nbsp;{closer}
                            </>
                          ) : null}
                          {current && current !== closer && current !== opener ? (
                            <>
                              {" → "}Current&nbsp;{current}
                            </>
                          ) : null}
                        </>
                      ) : (
                        ladder
                      )}
                    </div>
                  ) : null}
                  {moveBadge ? (
                    <div className="mt-1 text-[10px] font-semibold text-amber-300/95" title="Opener → current board">
                      {moveBadge}
                    </div>
                  ) : null}
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
                    Projection
                  </div>
                  <div className="text-lg font-semibold mt-2" style={{ color: "#10B981" }}>
                    {g.prediction}
                  </div>
                </div>
              </div>
              <p className="text-sm leading-relaxed mb-4" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                {g.storyline}
              </p>
              {"marketThesis" in g && typeof (g as { marketThesis?: unknown }).marketThesis === "string" ? (
                <div
                  className="hi-callout mb-4 text-xs leading-relaxed"
                  style={{ background: "rgba(251,191,36,0.06)", border: "1px solid rgba(251,191,36,0.18)" }}
                >
                  <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-400/90 mb-1">What moved the number</div>
                  {(g as { marketThesis: string }).marketThesis}
                </div>
              ) : null}
              {(() => {
                const mb = booksForMatchup(g.awayTeam, g.homeTeam);
                return mb ? <BookConsensusPanel game={mb} /> : <BooksPendingNote />;
              })()}
              <div
                className="hi-callout text-xs leading-relaxed space-y-2"
                style={{ background: "rgba(142,200,240,0.06)", border: "1px solid rgba(142,200,240,0.12)" }}
              >
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--hi-text)]/95 mb-1">How to read the number</div>
                {edu.map((line, j) => (
                  <p key={j} style={{ color: "rgba(226,239,249,0.85)" }}>
                    {line}
                  </p>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <a href={gameHref} className="text-xs font-semibold text-[var(--hi-text)] hover:text-[var(--hi-muted)] min-h-[44px] inline-flex items-center">
                  Game Center →
                </a>
                <a href="/pick-em" className="text-xs font-semibold text-emerald-300 hover:text-emerald-200 min-h-[44px] inline-flex items-center">
                  Pick &apos;Em →
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {gamePreviews.length > 0 ? (
        <MarketQuoteList
          games={bookGamesMissingFromPreviews(gamePreviews)}
          headingId="unmatched-books-heading"
          intro="Odds API books[] with no editorial preview on today’s desk. Spreads below are the returned books only — no invented storyline or total."
        />
      ) : null}

      <section className="mb-12" aria-labelledby="opener-archive-heading">
        <h2 id="opener-archive-heading" className="hi-th mb-3">
          Opener archive
        </h2>
        {lineOpenersArchive.length === 0 ? (
          <p className="text-sm text-white/50">
            No archived openers yet — morning <span className="mono-data">lines:snapshot</span> fills this when the
            slate returns.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/[0.08]">
            <table className="w-full text-xs mono-data">
              <thead>
                <tr className="text-left hi-th border-b" style={{ borderColor: "var(--hi-border-soft, rgba(10,10,10,0.06))" }}>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Matchup</th>
                  <th className="px-4 py-3 font-semibold">Opener</th>
                  <th className="px-4 py-3 font-semibold">Closer</th>
                  <th className="px-4 py-3 font-semibold">Δ</th>
                </tr>
              </thead>
              <tbody>
                {lineOpenersArchive.flatMap((ed) =>
                  ed.games.map((g, i) => {
                    const closer = g.closingSpread;
                    const moved = closer && spreadMoved(g.openingSpread, closer);
                    const badge =
                      closer && moved ? formatLineMovementBadge(g.openingSpread, closer) : closer ? "flat" : "—";
                    return (
                      <tr key={`${ed.editionDate}-${g.awayTeam}-${g.homeTeam}-${i}`} className="border-t border-white/[0.05]">
                        <td className="px-4 py-2.5 text-white/45 whitespace-nowrap">{ed.editionDate}</td>
                        <td className="px-4 py-2.5 text-white/85">
                          {g.awayTeam} @ {g.homeTeam}
                        </td>
                        <td className="px-4 py-2.5 text-white/70">{g.openingSpread || "—"}</td>
                        <td className="px-4 py-2.5 text-white/70">{closer || "—"}</td>
                        <td className="px-4 py-2.5 text-amber-200/90">{badge}</td>
                      </tr>
                    );
                  }),
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </ToolPageLayout>
  );
}
