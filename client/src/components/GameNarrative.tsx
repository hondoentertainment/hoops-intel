import { useEffect, useId, useState, type CSSProperties } from "react";
import { calendarFromGameId } from "../lib/gameCenter";
import {
  loadGameStory,
  type GameStory,
  type GameStoryRequest,
  type StoryLeadChange,
  type StoryRun,
} from "../lib/gameNarrative";
import { canonicalizeTeamCode } from "../lib/identity";
import ShareKit from "./ShareKit";
import { gameStoryShare } from "../lib/shareKit";

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

const LIVE_POLL_MS = 20_000;

export interface GameNarrativeSubject {
  gameId: string;
  espnGameId?: string;
  status: "final" | "live" | "scheduled" | "preview";
  away: string;
  home: string;
  time?: string;
}

export type NarrativeViewState =
  | { phase: "idle" }
  | { phase: "upcoming"; away: string; home: string; time?: string }
  | { phase: "loading" }
  | { phase: "holding"; message: string }
  | { phase: "ready"; story: GameStory; status: "live" | "final"; refreshNote?: string };

interface FetchState {
  gameKey: string;
  story: GameStory | null;
  holding: string | null;
  loading: boolean;
  refreshNote: string | null;
}

const IDLE_FETCH: FetchState = { gameKey: "", story: null, holding: null, loading: false, refreshNote: null };

export function useGameNarrative(
  subject: GameNarrativeSubject | null,
  load: typeof loadGameStory = loadGameStory,
): NarrativeViewState {
  const gameId = subject?.gameId ?? "";
  const espnGameId = subject?.espnGameId ?? "";
  const status = subject?.status;
  const away = subject?.away ?? "";
  const home = subject?.home ?? "";
  const time = subject?.time;
  const key = `${gameId}|${status ?? ""}|${espnGameId}|${away}|${home}`;
  const [state, setState] = useState<FetchState>(IDLE_FETCH);

  useEffect(() => {
    if (status !== "live" && status !== "final") return;
    if (!away || !home) return;
    const gameStatus = status;
    let cancelled = false;
    let active: AbortController | null = null;

    const run = (first: boolean) => {
      if (first) {
        setState((prev) => {
          if (prev.gameKey === key && prev.story) return prev;
          return { gameKey: key, story: null, holding: null, loading: true, refreshNote: null };
        });
      }
      active?.abort();
      const controller = new AbortController();
      active = controller;
      const slate = calendarFromGameId(gameId);
      const request: GameStoryRequest = {
        espnGameId: espnGameId || undefined,
        away,
        home,
        slateStamp: slate ? slate.iso.replace(/-/g, "") : "",
        status: gameStatus,
      };
      void load(request, controller.signal)
        .then((result) => {
          if (cancelled || controller.signal.aborted || result.kind === "aborted") return;
          setState((prev) => {
            const base = prev.gameKey === key ? prev : IDLE_FETCH;
            if (result.kind === "story") {
              return { gameKey: key, story: result.story, holding: null, loading: false, refreshNote: null };
            }
            if (base.story) {
              return {
                ...base,
                gameKey: key,
                loading: false,
                refreshNote: "The last refresh from ESPN failed. The figures below are the previous read.",
              };
            }
            return { gameKey: key, story: null, holding: result.message, loading: false, refreshNote: null };
          });
        })
        .catch(() => {
          if (cancelled || controller.signal.aborted) return;
          setState((prev) => {
            if (prev.gameKey === key && prev.story) {
              return {
                ...prev,
                loading: false,
                refreshNote: "The last refresh from ESPN failed. The figures below are the previous read.",
              };
            }
            return {
              gameKey: key,
              story: null,
              holding: "ESPN's game summary did not load. Runs and win probability are not estimated.",
              loading: false,
              refreshNote: null,
            };
          });
        });
    };

    run(true);
    if (gameStatus !== "live") {
      return () => {
        cancelled = true;
        active?.abort();
      };
    }
    const timer = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;
      run(false);
    }, LIVE_POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === "hidden") return;
      run(false);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      active?.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [away, espnGameId, gameId, home, key, load, status]);

  if (!subject || !status) return { phase: "idle" };
  if (status === "preview" || status === "scheduled") {
    return {
      phase: "upcoming",
      away: canonicalizeTeamCode(away),
      home: canonicalizeTeamCode(home),
      time,
    };
  }
  const current = state.gameKey === key
    ? state
    : { gameKey: key, story: null, holding: null, loading: true, refreshNote: null };
  if (current.story) {
    return {
      phase: "ready",
      story: current.story,
      status,
      refreshNote: current.refreshNote ?? undefined,
    };
  }
  if (current.holding && !current.loading) return { phase: "holding", message: current.holding };
  return { phase: "loading" };
}

function proseStyle(): CSSProperties {
  return { color: "var(--hi-text, #14120B)", fontFamily: "var(--hi-font-display)" };
}

function mutedStyle(): CSSProperties {
  return { color: "var(--hi-muted, #686359)" };
}

function WinChart({ series }: { series: Array<{ home: number; away: number } | null> }) {
  const w = 360;
  const h = 168;
  const pad = { l: 36, r: 8, t: 16, b: 12 };
  const innerW = w - pad.l - pad.r;
  const innerH = h - pad.t - pad.b;
  const lastIndex = series.length - 1;
  const xAt = (i: number) => pad.l + (lastIndex <= 0 ? innerW / 2 : (i / lastIndex) * innerW);
  const yAt = (pct: number) => pad.t + ((100 - pct) / 100) * innerH;
  const paths: string[] = [];
  const dots: Array<{ x: number; y: number }> = [];
  let current: string[] = [];
  const flush = () => {
    if (current.length === 1) {
      const [x, y] = current[0]!.split(",").map(Number) as [number, number];
      dots.push({ x, y });
    } else if (current.length > 1) {
      paths.push(current.join(" "));
    }
    current = [];
  };
  series.forEach((point, index) => {
    if (!point) {
      flush();
      return;
    }
    current.push(`${xAt(index).toFixed(1)},${yAt(point.home).toFixed(1)}`);
  });
  flush();
  let marker: { x: number; y: number } | null = null;
  for (let i = series.length - 1; i >= 0; i -= 1) {
    const point = series[i];
    if (!point) continue;
    marker = { x: xAt(i), y: yAt(point.home) };
    break;
  }
  const axis = mutedStyle().color;
  return (
    <svg
      data-testid="game-story-win-chart"
      viewBox={`0 0 ${w} ${h}`}
      className="block w-full h-auto max-w-full"
      aria-hidden="true"
    >
      <line x1={pad.l} y1={yAt(50)} x2={w - pad.r} y2={yAt(50)} stroke="var(--hi-control-border, #827C70)" strokeDasharray="3 3" />
      {[100, 50, 0].map((tick) => (
        <text key={tick} x={4} y={yAt(tick) + 4} fill={axis} fontSize={12}>
          {tick}
        </text>
      ))}
      {paths.map((d, index) => (
        <polyline key={index} fill="none" stroke="var(--hi-brand, #C8102E)" strokeWidth={2} points={d} />
      ))}
      {dots.map((dot) => (
        <circle key={`${dot.x}-${dot.y}`} cx={dot.x} cy={dot.y} r={3} fill="var(--hi-brand, #C8102E)" />
      ))}
      {marker ? <circle cx={marker.x} cy={marker.y} r={4} fill="var(--hi-brand, #C8102E)" /> : null}
    </svg>
  );
}

function MarginChart({ series }: { series: number[] }) {
  const w = 360;
  const h = 168;
  const pad = { l: 36, r: 8, t: 16, b: 12 };
  const peak = Math.max(1, ...series.map((value) => Math.abs(value)));
  const innerW = w - pad.l - pad.r;
  const innerH = h - pad.t - pad.b;
  const lastIndex = series.length - 1;
  const xAt = (i: number) => pad.l + (lastIndex <= 0 ? innerW / 2 : (i / lastIndex) * innerW);
  const yAt = (margin: number) => pad.t + ((peak - margin) / (peak * 2)) * innerH;
  const points = series.map((margin, index) => `${xAt(index).toFixed(1)},${yAt(margin).toFixed(1)}`).join(" ");
  return (
    <svg
      data-testid="game-story-margin-chart"
      viewBox={`0 0 ${w} ${h}`}
      className="block w-full h-auto max-w-full"
      aria-hidden="true"
    >
      <line x1={pad.l} y1={yAt(0)} x2={w - pad.r} y2={yAt(0)} stroke="var(--hi-control-border, #827C70)" strokeDasharray="3 3" />
      <text x={4} y={yAt(0) + 4} fill="var(--hi-muted, #686359)" fontSize={12}>Tied</text>
      <polyline fill="none" stroke="var(--hi-brand, #C8102E)" strokeWidth={2} points={points} />
    </svg>
  );
}

function RunBlock({ run }: { run: StoryRun }) {
  const [open, setOpen] = useState(false);
  const shown = open ? run.playTexts : run.playTexts.slice(0, 4);
  return (
    <div data-testid="game-story-run" className="flex flex-col gap-2 border-t pt-3" style={{ borderColor: "var(--hi-hairline, #E4E0D6)" }}>
      <p className="text-[15px] leading-6 break-words" style={proseStyle()}>{run.note}</p>
      {shown.length > 0 ? (
        <ul className="list-disc pl-5 m-0 flex flex-col gap-1">
          {shown.map((text, index) => (
            <li key={`${index}-${text}`} className="text-[15px] leading-6 break-words" style={mutedStyle()}>{text}</li>
          ))}
        </ul>
      ) : (
        <p className="text-[15px] leading-6" style={mutedStyle()}>ESPN did not label the scoring plays in this stretch.</p>
      )}
      {run.playTexts.length > 4 ? (
        <button
          type="button"
          className={`self-start min-h-11 inline-flex items-center text-[15px] font-semibold ${focusRing}`}
          style={{ color: "var(--hi-brand, #C8102E)" }}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Show fewer scoring plays" : `Show all ${run.playTexts.length} scoring plays`}
        </button>
      ) : null}
    </div>
  );
}

function LeadList({ moments }: { moments: StoryLeadChange[] }) {
  const [open, setOpen] = useState(false);
  const collapsed = !open && moments.length > 4;
  const shown = collapsed ? moments.slice(-4) : moments;
  return (
    <div className="flex flex-col gap-2">
      {collapsed ? (
        <p className="text-[13px] leading-[18px] font-medium" style={mutedStyle()}>
          Showing the last 4 of {moments.length}.
        </p>
      ) : null}
      <ul className="list-none m-0 p-0 flex flex-col">
        {shown.map((moment, index) => (
          <li key={`${moment.when}-${index}`} className="border-t py-2" style={{ borderColor: "var(--hi-hairline, #E4E0D6)" }}>
            <p className="text-[15px] leading-6 break-words" style={proseStyle()}>
              {moment.when}. {moment.leader} took the lead at {moment.score}.
            </p>
            <p className="text-[15px] leading-6 break-words" style={mutedStyle()}>
              {moment.text || "ESPN did not label that play."}
            </p>
          </li>
        ))}
      </ul>
      {moments.length > 4 ? (
        <button
          type="button"
          className={`self-start min-h-11 inline-flex items-center text-[15px] font-semibold ${focusRing}`}
          style={{ color: "var(--hi-brand, #C8102E)" }}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Show the latest lead changes" : `Show all ${moments.length} lead changes`}
        </button>
      ) : null}
    </div>
  );
}

function QuarterTable({ story }: { story: GameStory }) {
  if (story.quarters.length === 0) return null;
  const source = story.quarterSource === "plays"
    ? "Quarter scores totaled from the play-by-play"
    : "Quarter scores from ESPN";
  return (
    <div data-testid="game-story-quarters" className="flex flex-col gap-2">
      <table className="w-full border-collapse text-[15px]">
        <caption className="text-left text-[13px] leading-[18px] font-semibold pb-2" style={mutedStyle()}>{source}</caption>
        <thead>
          <tr style={{ color: "var(--hi-text, #14120B)" }}>
            <th scope="col" className="text-left font-semibold py-2 pr-2">Quarter</th>
            <th scope="col" className="text-right font-semibold py-2 px-2">{story.away}</th>
            <th scope="col" className="text-right font-semibold py-2 pl-2">{story.home}</th>
          </tr>
        </thead>
        <tbody>
          {story.quarters.map((quarter) => (
            <tr key={quarter.label} className="border-t" style={{ borderColor: "var(--hi-hairline, #E4E0D6)", color: "var(--hi-text, #14120B)" }}>
              <th scope="row" className="text-left font-semibold py-2 pr-2">{quarter.label}</th>
              <td className="text-right tabular-nums py-2 px-2">{quarter.away}</td>
              <td className="text-right tabular-nums py-2 pl-2">{quarter.home}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {story.quarterMarginNote ? (
        <p className="text-[15px] leading-6 break-words" style={proseStyle()}>{story.quarterMarginNote}</p>
      ) : null}
      {story.quarterCaveat ? (
        <p className="text-[15px] leading-6 break-words" style={mutedStyle()}>{story.quarterCaveat}</p>
      ) : null}
    </div>
  );
}

function ReadyStory({ story, status, gameId }: { story: GameStory; status: "live" | "final"; gameId?: string }) {
  const storyGameId = gameId?.trim() || "";
  const runHeading = story.runs.some((run) => run.kind === "run") ? "Why those runs happened" : "Longest unanswered stretch";
  const subline = status === "live"
    ? `${story.through ? `Through ${story.through}. ` : ""}Figures update from ESPN while this page is open.`
    : story.basis === "plays"
      ? "From ESPN's play-by-play."
      : "From ESPN's quarter scores.";
  return (
    <div data-testid="game-story-body" className="flex flex-col gap-4 min-w-0">
      <p className="text-[15px] leading-6 break-words" style={proseStyle()}>{subline}</p>
      {story.limitation ? (
        <p className="text-[15px] leading-6 break-words" style={proseStyle()}>{story.limitation}</p>
      ) : null}
      {story.winProbability ? (
        <figure className="m-0 flex flex-col gap-2">
          {story.winProbability.chartable ? <WinChart series={story.winProbability.series} /> : null}
          <figcaption className="text-[15px] leading-6 break-words" style={proseStyle()}>{story.winProbability.caption}</figcaption>
        </figure>
      ) : null}
      {story.margin ? (
        <figure className="m-0 flex flex-col gap-2">
          <MarginChart series={story.margin.series} />
          <figcaption className="text-[15px] leading-6 break-words" style={proseStyle()}>{story.margin.caption}</figcaption>
        </figure>
      ) : null}
      {story.swingNote ? <p className="text-[15px] leading-6 break-words" style={proseStyle()}>{story.swingNote}</p> : null}
      {story.winProbability && story.winProbability.checkpoints.length > 0 ? (
        <table className="w-full border-collapse text-[15px]">
          <caption className="text-left text-[13px] leading-[18px] font-semibold pb-2" style={mutedStyle()}>
            ESPN win probability at these moments
          </caption>
          <thead>
            <tr style={{ color: "var(--hi-text, #14120B)" }}>
              <th scope="col" className="text-left font-semibold py-2 pr-2">Moment</th>
              <th scope="col" className="text-right font-semibold py-2 px-2">{story.away}</th>
              <th scope="col" className="text-right font-semibold py-2 pl-2">{story.home}</th>
            </tr>
          </thead>
          <tbody>
            {story.winProbability.checkpoints.map((row) => (
              <tr key={row.when} className="border-t" style={{ borderColor: "var(--hi-hairline, #E4E0D6)", color: "var(--hi-text, #14120B)" }}>
                <th scope="row" className="text-left font-medium py-2 pr-2 break-words">{row.when}</th>
                <td className="text-right tabular-nums py-2 px-2">{row.away}</td>
                <td className="text-right tabular-nums py-2 pl-2">{row.home}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
      {story.unscoredNote ? <p className="text-[15px] leading-6" style={proseStyle()}>{story.unscoredNote}</p> : null}
      {story.leadNote ? <p className="text-[15px] leading-6" style={proseStyle()}>{story.leadNote}</p> : null}
      {story.largestLeadNote ? <p className="text-[15px] leading-6 break-words" style={proseStyle()}>{story.largestLeadNote}</p> : null}
      {story.leadChangeMoments.length > 0 ? (
        <div className="flex flex-col gap-2">
          <h3 className="text-[16px] leading-6 font-semibold" style={proseStyle()}>Lead changes</h3>
          <LeadList moments={story.leadChangeMoments} />
        </div>
      ) : null}
      {story.runs.length > 0 ? (
        <div className="flex flex-col gap-2">
          <h3 className="text-[16px] leading-6 font-semibold" style={proseStyle()}>{runHeading}</h3>
          {story.runs.map((run) => (
            <RunBlock key={`${run.team}-${run.startWhen}-${run.points}`} run={run} />
          ))}
        </div>
      ) : null}
      {story.runsNote ? <p className="text-[15px] leading-6" style={proseStyle()}>{story.runsNote}</p> : null}
      {story.periodNotes.map((note) => (
        <p key={note} className="text-[15px] leading-6 break-words" style={proseStyle()}>{note}</p>
      ))}
      <QuarterTable story={story} />
      <p className="text-[13px] leading-[18px] break-words" style={mutedStyle()}>
        Source: ESPN game summary. Hoops Intel does not calculate a win probability of its own.
      </p>
      {storyGameId ? <ShareKit payload={gameStoryShare(story, storyGameId)} heading="Share how this game turned" /> : null}
    </div>
  );
}

export function GameNarrativeView({ state, gameId }: { state: NarrativeViewState; gameId?: string }) {
  const headingId = useId();
  if (state.phase === "idle") return null;
  const kicker = state.phase === "upcoming"
    ? "Upcoming"
    : state.phase === "ready" && state.status === "live"
      ? "Live"
      : state.phase === "ready"
        ? "Final"
        : "Game story";
  return (
    <section data-testid="game-story" aria-labelledby={headingId} className="flex flex-col gap-2 min-w-0">
      <p className="text-[12px] font-bold uppercase tracking-[0.08em]" style={{ color: "var(--hi-brand, #C8102E)" }}>{kicker}</p>
      <h2 id={headingId} className="text-[18px] leading-6 font-semibold" style={proseStyle()}>How the game turned</h2>
      {state.phase === "ready" && state.refreshNote ? (
        <p role="status" className="text-[13px] leading-[18px]" style={mutedStyle()}>{state.refreshNote}</p>
      ) : null}
      {state.phase === "upcoming" ? (
        <p data-testid="game-story-upcoming" className="text-[15px] leading-6 break-words" style={proseStyle()}>
          {state.time ? `Tip is ${state.time}. ` : "Tip time is not stored on this game. "}
          ESPN&apos;s win probability, the longest unanswered runs, and the lead changes appear here after tip. Nothing is charted before a play is posted.
        </p>
      ) : null}
      {state.phase === "loading" ? (
        <p role="status" className="text-[15px] leading-6" style={proseStyle()}>Reading ESPN&apos;s play-by-play.</p>
      ) : null}
      {state.phase === "holding" ? (
        <p role="status" data-testid="game-story-holding" className="text-[15px] leading-6 break-words" style={proseStyle()}>{state.message}</p>
      ) : null}
      {state.phase === "ready" ? <ReadyStory story={state.story} status={state.status} gameId={gameId} /> : null}
    </section>
  );
}
