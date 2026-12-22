import { useState } from "react";
import type { GameCenterResponse } from "../../lib/gameCenter";
import { gameCenterLineMovement } from "../../lib/gameCenter";
import { playerSlug } from "../../lib/identity";
import {
  editionBoxCoversGame,
  editionChipLabel,
  gameStatusLabel,
  leadersForMatchup,
  lineFacts,
  performerLastName,
  scoreWinner,
  shortSlateDate,
  splitRecap,
  teamNickname,
  type MobileGameLeader,
  type PulseBoardSource,
} from "../../lib/mobileDesk";
import { pulseEdition } from "../../lib/pulseData";
import { GameNarrativeView, type NarrativeViewState } from "../GameNarrative";
import RestContextBadges from "../RestContextBadges";
import type { MatchupRestContext } from "../../lib/restContext";
import type { PlayerHealthPayload } from "../../lib/playerHealth";

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

type GameTab = "recap" | "leaders" | "lines";

function Segmented({
  value,
  onChange,
}: {
  value: GameTab;
  onChange: (id: GameTab) => void;
}) {
  const options: { id: GameTab; label: string }[] = [
    { id: "recap", label: "Recap" },
    { id: "leaders", label: "Leaders" },
    { id: "lines", label: "Pick ’Em & lines" },
  ];
  return (
    <div className="flex p-[3px] rounded-xl" style={{ background: "var(--hi-surface-2,#EFEBE2)" }} role="tablist" aria-label="Game detail">
      {options.map((option) => {
        const selected = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={selected}
            className={`flex-1 min-w-0 min-h-11 rounded-[9px] px-1 text-[13px] font-semibold ${focusRing}`}
            style={{
              background: selected ? "var(--hi-surface,#fff)" : "transparent",
              color: selected ? "var(--hi-text,#141414)" : "var(--hi-ink-secondary,#4A4740)",
              boxShadow: selected ? "0 1px 1px rgba(20,20,20,0.12)" : undefined,
            }}
            onClick={() => onChange(option.id)}
          >
            <span className="block truncate">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function BackBar({ onShare }: { onShare: () => void }) {
  return (
    <div
      className="sticky top-0 z-40 flex items-center justify-between h-[52px] px-1 border-b"
      style={{ background: "var(--hi-bg-page,#F6F4EF)", borderColor: "var(--hi-hairline,#E2DDD1)" }}
    >
      <a href="/scores" className={`inline-flex items-center gap-0.5 min-h-11 pl-1.5 pr-3 text-[15px] font-semibold ${focusRing}`} style={{ color: "var(--hi-text,#141414)" }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M15 6 9 12l6 6" />
        </svg>
        Scores
      </a>
      <button
        type="button"
        onClick={onShare}
        aria-label="Share"
        className={`min-h-11 min-w-11 inline-flex items-center justify-center rounded-full ${focusRing}`}
        style={{ color: "var(--hi-text,#141414)" }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M12 3v12" />
          <path d="m7 8 5-5 5 5" />
          <path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
        </svg>
      </button>
    </div>
  );
}

function SectionRule({ title, aside }: { title: string; aside?: string }) {
  return (
    <div className="flex items-end justify-between gap-3 pb-2 border-b-2" style={{ borderColor: "var(--hi-text,#141414)" }}>
      <h2 className="text-[18px] leading-6 font-semibold" style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#141414)" }}>
        {title}
      </h2>
      {aside ? (
        <p className="text-[13px] leading-[18px] font-medium text-right" style={{ color: "var(--hi-muted,#686359)" }}>
          {aside}
        </p>
      ) : null}
    </div>
  );
}

function SideScore({
  abbr,
  record,
  score,
  won,
  align,
}: {
  abbr: string;
  record?: string;
  score: number | null;
  won: boolean;
  align: "left" | "right";
}) {
  const ink = won ? "var(--hi-text,#141414)" : "var(--hi-muted,#686359)";
  return (
    <a href={`/team/${abbr.toLowerCase()}`} className={`min-w-0 flex-1 flex flex-col ${align === "right" ? "items-end text-right" : "items-start"} ${focusRing}`}>
      <span className="text-[17px] font-bold" style={{ color: ink }}>{abbr}</span>
      <span className="text-[13px] leading-[18px] font-medium break-words" style={{ color: "var(--hi-muted,#686359)" }}>
        {teamNickname(abbr)}
        {record ? ` · ${record}` : ""}
      </span>
      {score != null ? (
        <span className="text-[44px] leading-[50px] font-bold tabular-nums" style={{ fontFamily: "var(--hi-font-display)", color: ink }}>
          {score}
        </span>
      ) : null}
    </a>
  );
}

function LeaderList({ leaders }: { leaders: MobileGameLeader[] }) {
  if (leaders.length === 0) {
    return (
      <p className="pt-3 text-[15px] leading-6" style={{ color: "var(--hi-muted,#686359)" }}>
        Box score posts after the final.
      </p>
    );
  }
  return (
    <ul className="list-none m-0 p-0">
      {leaders.map((leader) => (
        <li key={`${leader.name}-${leader.team}`} className="border-t" style={{ borderColor: "var(--hi-hairline,#E2DDD1)" }} data-testid="mobile-game-leader">
          <a href={leader.href} className={`flex items-center gap-3 min-h-14 py-2 ${focusRing}`}>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold break-words" style={{ color: "var(--hi-text,#141414)" }}>
                {leader.name}
                {leader.team ? (
                  <span className="font-medium text-[13px]" style={{ color: "var(--hi-muted,#686359)" }}> {leader.team}</span>
                ) : null}
              </span>
              {leader.line ? (
                <span className="block text-[13px] leading-[18px] font-medium" style={{ color: "var(--hi-ink-secondary,#4A4740)" }}>
                  {leader.line}
                </span>
              ) : null}
            </span>
            {leader.plusMinus ? (
              <span
                className="shrink-0 h-6 px-2 rounded-full text-[11px] font-bold tracking-[0.06em]"
                style={{
                  background: leader.plusMinus.startsWith("-") ? "var(--hi-brand-soft,#F8E6E8)" : "#E3F1E8",
                  color: leader.plusMinus.startsWith("-") ? "#9B1C1C" : "#1E7B46",
                }}
              >
                {leader.plusMinus}
              </span>
            ) : null}
          </a>
        </li>
      ))}
    </ul>
  );
}

function KeepGoing({ game, topName }: { game: GameCenterResponse; topName?: string }) {
  const winner = scoreWinner(game.away.score, game.home.score);
  const primary = winner === "away" ? game.away.abbr : game.home.abbr;
  const chips = [
    { href: `/team/${primary.toLowerCase()}`, label: `${teamNickname(primary)} page` },
    ...(winner === "none" ? [{ href: `/team/${game.away.abbr.toLowerCase()}`, label: `${teamNickname(game.away.abbr)} page` }] : []),
    ...(topName ? [{ href: `/player/${playerSlug(topName)}`, label: `${performerLastName(topName)} profile` }] : []),
    { href: "/", label: editionChipLabel(pulseEdition.date) },
  ];
  return (
    <section className="pt-6">
      <SectionRule title="Keep going" />
      <div className="flex flex-wrap gap-2.5 pt-3">
        {chips.map((chip) => (
          <a
            key={chip.href + chip.label}
            href={chip.href}
            className={`inline-flex items-center justify-center h-11 px-5 rounded-full border text-[15px] font-semibold ${focusRing}`}
            style={{ borderColor: "var(--hi-control-border,#827C70)", color: "var(--hi-text,#141414)" }}
          >
            {chip.label}
          </a>
        ))}
      </div>
    </section>
  );
}

async function shareGame(title: string) {
  const url = window.location.href;
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({ url, title });
      return;
    } catch {
      /* Dismissed share sheet, or the browser has no share target. */
    }
  }
  try {
    await navigator.clipboard?.writeText(url);
  } catch {
    /* Clipboard can be blocked outside a secure context. The button still did its job. */
  }
}

export function mobileGameLeaders(game: GameCenterResponse, index: readonly PulseBoardSource[]): MobileGameLeader[] {
  return leadersForMatchup(
    [game.away.abbr, game.home.abbr],
    index,
    { name: game.topPerformer, line: game.topLine },
    editionBoxCoversGame(game.gameId, game.status),
  );
}

export default function MobileGame({
  game,
  leaders,
  notice,
  narrative,
  restContext,
  health,
}: {
  game: GameCenterResponse;
  leaders: MobileGameLeader[];
  notice?: string;
  narrative?: NarrativeViewState | null;
  restContext?: MatchupRestContext | null;
  health?: PlayerHealthPayload | null;
}) {
  const [tab, setTab] = useState<GameTab>("recap");
  const [recapOpen, setRecapOpen] = useState(false);
  const winner = scoreWinner(game.away.score, game.home.score);
  const awayWon = winner === "away" || winner === "tie" || winner === "none";
  const homeWon = winner === "home" || winner === "tie" || winner === "none";
  const recapSource = game.recap || game.whyItMatters || "";
  const split = splitRecap(recapSource);
  const previewHeadline = game.status === "preview" && game.subtitle ? game.subtitle : "";
  const headline = previewHeadline || (split.headline && !split.headline.endsWith("…") ? split.headline : game.title);
  const body = previewHeadline ? (recapSource === previewHeadline ? "" : recapSource) : headline === split.headline ? split.body : recapSource;
  const clipped = body.length > 280;
  const shownBody = !clipped || recapOpen ? body : `${body.slice(0, 280).replace(/\s+\S*$/, "").trim()}…`;
  const when = [
    shortSlateDate(game.date),
    game.time,
    game.tv,
    game.venue,
    game.period && game.clock ? `Q${game.period} ${game.clock}` : "",
  ].filter(Boolean);
  const facts = lineFacts(game.betting);
  const movement = gameCenterLineMovement(game.away.abbr, game.home.abbr, game.betting);
  const notes = [...(movement.education ?? game.betting?.lineMovement ?? [])];
  if (game.betting?.angle) notes.push(game.betting.angle);

  return (
    <div data-testid="mobile-game" className="pb-8">
      <BackBar onShare={() => void shareGame(game.title)} />
      <section className="border-b px-4 pt-5 pb-[18px] flex flex-col gap-3" style={{ background: "var(--hi-surface,#fff)", borderColor: "var(--hi-hairline,#E2DDD1)" }} data-testid="mobile-game-score">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="shrink-0 h-6 px-2 rounded-full text-[11px] font-bold uppercase tracking-[0.06em]"
            style={{ background: "var(--hi-text,#141414)", color: "#fff" }}
          >
            {gameStatusLabel(game.status)}
          </span>
          <p className="min-w-0 flex-1 text-[13px] leading-[18px] font-medium break-words" style={{ color: "var(--hi-muted,#686359)" }}>
            {when.join(" · ")}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <SideScore abbr={game.away.abbr} record={game.away.record} score={game.away.score} won={awayWon} align="left" />
          <span className="shrink-0 text-[13px] font-bold" style={{ color: "var(--hi-muted,#686359)" }}>at</span>
          <SideScore abbr={game.home.abbr} record={game.home.record} score={game.home.score} won={homeWon} align="right" />
        </div>
        <RestContextBadges
          context={restContext ?? null}
          health={health}
          away={game.away.abbr}
          home={game.home.abbr}
        />
      </section>

      {notice ? (
        <p className="mx-4 mt-3 text-[13px] leading-[18px] font-medium" role="status" style={{ color: "var(--hi-ink-secondary,#4A4740)" }}>
          {notice}
        </p>
      ) : null}

      <div className="px-4 pt-3.5">
        <Segmented value={tab} onChange={setTab} />
      </div>

      <div className="px-4 pt-5">
        {tab === "recap" ? (
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.08em]" style={{ color: "var(--hi-brand,#C8102E)" }}>
              Why it matters
            </p>
            <h1
              className="mt-2.5 text-[22px] leading-7 font-semibold tracking-[-0.22px] break-words"
              style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#141414)" }}
            >
              {headline}
            </h1>
            {shownBody ? (
              <p className="mt-2.5 text-[17px] leading-[27px] break-words" style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#141414)" }}>
                {shownBody}
              </p>
            ) : null}
            {clipped ? (
              <button
                type="button"
                className={`mt-1 min-h-11 inline-flex items-center text-sm font-semibold ${focusRing}`}
                style={{ color: "var(--hi-brand,#C8102E)" }}
                onClick={() => setRecapOpen((open) => !open)}
              >
                {recapOpen ? "Show less" : "Read full recap"}
              </button>
            ) : null}
            {game.series ? (
              <p className="mt-3 text-[13px] leading-[18px] font-medium" style={{ color: "var(--hi-ink-secondary,#4A4740)" }}>
                {game.series.summary}
              </p>
            ) : null}
            {narrative && narrative.phase !== "idle" ? (
              <div className="pt-6">
                <GameNarrativeView state={narrative} gameId={game.gameId} />
              </div>
            ) : null}
            <section className="pt-6">
              <SectionRule title="Leaders" aside={leaders.length > 0 ? "From the ESPN box" : undefined} />
              <LeaderList leaders={leaders.slice(0, 4)} />
            </section>
            <KeepGoing game={game} topName={game.topPerformer || leaders[0]?.name} />
          </div>
        ) : null}

        {tab === "leaders" ? (
          <div>
            <SectionRule title="Leaders" aside={leaders.length > 0 ? "From the ESPN box" : undefined} />
            <LeaderList leaders={leaders} />
            <section className="pt-6" data-testid="mobile-game-injuries">
              <SectionRule title="Injury report" aside={game.injurySourceLabel} />
              {game.injuries.length > 0 ? (
                <ul className="list-none m-0 p-0">
                  {game.injuries.map((injury) => (
                    <li key={`${injury.player}-${injury.team}`} className="border-t py-2.5" style={{ borderColor: "var(--hi-hairline,#E2DDD1)" }}>
                      <a href={`/player/${playerSlug(injury.player)}`} className={`block min-h-11 ${focusRing}`}>
                        <span className="block text-[15px] font-semibold" style={{ color: "var(--hi-text,#141414)" }}>
                          {injury.player} <span className="font-medium text-[13px]" style={{ color: "var(--hi-muted,#686359)" }}>{injury.team}</span>
                        </span>
                        <span className="block text-[13px] leading-[18px] font-medium" style={{ color: "var(--hi-ink-secondary,#4A4740)" }}>
                          {injury.status} · {injury.injury}
                        </span>
                        {injury.note && injury.note !== injury.injury ? (
                          <span className="block text-[13px] leading-[18px]" style={{ color: "var(--hi-muted,#686359)" }}>{injury.note}</span>
                        ) : null}
                        {injury.returnDate ? (
                          <span className="block text-[13px] leading-[18px]" style={{ color: "var(--hi-muted,#686359)" }}>
                            Expected return {injury.returnDate}
                          </span>
                        ) : null}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[14px] leading-5" style={{ color: "var(--hi-muted,#686359)" }}>
                  {game.injurySourceLabel?.startsWith("Live ESPN")
                    ? "Live ESPN availability does not list anyone for this matchup."
                    : "Today's injury wire does not list anyone for this matchup."}
                </p>
              )}
              <a href={game.injuryHealthHref || "/player-health"} className={`inline-flex items-center min-h-11 text-[14px] font-semibold ${focusRing}`} style={{ color: "#C8102E" }}>
                Player health
              </a>
            </section>
            <KeepGoing game={game} topName={game.topPerformer || leaders[0]?.name} />
          </div>
        ) : null}

        {tab === "lines" ? (
          <div>
            <SectionRule title="Pick ’Em & lines" />
            {facts.length > 0 ? (
              <dl className="pt-3 grid grid-cols-2 gap-2.5">
                {facts.map((fact) => (
                  <div key={fact.label} className="rounded-xl border p-3 min-h-16" style={{ borderColor: "var(--hi-hairline,#E2DDD1)", background: "var(--hi-surface,#fff)" }}>
                    <dt className="text-[12px] font-bold uppercase tracking-[0.06em]" style={{ color: "var(--hi-muted,#686359)" }}>{fact.label}</dt>
                    <dd className="mt-1 text-[18px] font-bold break-words" style={{ color: "var(--hi-text,#141414)" }}>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="pt-3 text-[15px] leading-6" style={{ color: "var(--hi-muted,#686359)" }}>
                No line is stored on this game.
              </p>
            )}
            {movement.moveBadge ? (
              <p className="pt-3 text-[13px] leading-[18px] font-semibold" style={{ color: "var(--hi-ink-secondary,#4A4740)" }}>
                {movement.moveBadge}
              </p>
            ) : null}
            {notes.map((note) => (
              <p key={note} className="pt-2 text-[15px] leading-6 break-words" style={{ color: "var(--hi-ink-secondary,#4A4740)" }}>
                {note}
              </p>
            ))}
            <a href="/pick-em" className={`mt-2 inline-flex items-center min-h-11 text-sm font-semibold ${focusRing}`} style={{ color: "var(--hi-brand,#C8102E)" }}>
              Make your pick
            </a>
            <KeepGoing game={game} topName={game.topPerformer || leaders[0]?.name} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function MobileGameMissing() {
  return (
    <div data-testid="mobile-game" className="pb-8">
      <BackBar onShare={() => undefined} />
      <div className="px-4 pt-5">
        <p className="text-[12px] font-bold uppercase tracking-[0.08em]" style={{ color: "var(--hi-brand,#C8102E)" }}>
          Game not found
        </p>
        <h1
          className="mt-2 text-[30px] leading-[35px] font-bold tracking-[-0.45px]"
          style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#141414)" }}
        >
          No Game Center match for this ID
        </h1>
        <p className="mt-2 text-[15px] leading-6" style={{ color: "var(--hi-muted,#686359)" }}>
          That game is not on today’s edition or the cached slate.
        </p>
        <a
          href="/scores"
          className={`mt-4 inline-flex items-center justify-center h-12 px-5 rounded-full text-[15px] font-semibold ${focusRing}`}
          style={{ background: "var(--hi-cta,#14120B)", color: "var(--hi-cta-ink,#fff)" }}
        >
          Back to scores
        </a>
      </div>
    </div>
  );
}

export function MobileGameLoading() {
  return (
    <div data-testid="mobile-game" className="pb-8" aria-busy="true">
      <BackBar onShare={() => undefined} />
      <p className="px-4 pt-5 text-[15px]" role="status" style={{ color: "var(--hi-muted,#686359)" }}>
        Loading matchup
      </p>
    </div>
  );
}
