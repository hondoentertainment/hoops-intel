import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "wouter";
import ShareKit from "../components/ShareKit";
import ToolPageLayout from "../components/ToolPageLayout";
import TeamLogo from "../components/TeamLogo";
import { DeskFilterChip, EmptyState } from "../components/enhanced/EnhancedUi";
import { compareCandidateBySlug, searchCompareCandidates, type CompareCandidate } from "../lib/compareCatalog";
import { seasonCompareSeoFromSlugs } from "../lib/compareSeo";
import {
  SEASON_STAT_FIELDS,
  compareBarWidths,
  formatStat,
  readCompareSlugs,
  readSeasonStatPayload,
  writeCompareSearch,
  type SeasonStatPayload,
} from "../lib/playerSeasonStats";
import { toMetaTags } from "../lib/seoConfig";
import { seasonCompareShare } from "../lib/shareKit";
import { useMetaTags } from "../lib/useMetaTags";

const PRESETS = [
  { label: "Wemby vs Jokic", a: "victor-wembanyama", b: "nikola-jokic" },
  { label: "SGA vs Luka", a: "shai-gilgeous-alexander", b: "luka-doncic" },
  { label: "Tatum vs Edwards", a: "jayson-tatum", b: "anthony-edwards" },
];

type LoadState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; payload: SeasonStatPayload };

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

function useSeasonLine(espnId: number | null): LoadState {
  const [state, setState] = useState<LoadState>({ status: "idle" });

  useEffect(() => {
    if (espnId == null) {
      setState({ status: "idle" });
      return;
    }
    let active = true;
    setState({ status: "loading" });
    fetch(`/api/player-season?id=${espnId}`, { headers: { Accept: "application/json" } })
      .then(async (res) => {
        const data: unknown = await res.json().catch(() => null);
        if (!res.ok) throw new Error("season stats unavailable");
        const payload = readSeasonStatPayload(data);
        if (!payload) throw new Error("season stats unreadable");
        return payload;
      })
      .then((payload) => {
        if (active) setState({ status: "ready", payload });
      })
      .catch(() => {
        if (active) setState({ status: "error" });
      });
    return () => {
      active = false;
    };
  }, [espnId]);

  return state;
}

function PlayerPicker({
  label,
  query,
  onQuery,
  selected,
  onSelect,
  onClear,
}: {
  label: string;
  query: string;
  onQuery: (value: string) => void;
  selected: CompareCandidate | null;
  onSelect: (player: CompareCandidate) => void;
  onClear: () => void;
}) {
  const id = label.toLowerCase().replace(/\s+/g, "-");
  const results = useMemo(() => (selected ? [] : searchCompareCandidates(query)), [query, selected]);
  const typed = query.trim().length > 0;

  return (
    <div>
      <label htmlFor={id} className="enhanced-kicker">
        {label}
      </label>
      {selected ? (
        <div className="mt-2 flex items-center justify-between gap-3 enhanced-card px-4 py-3">
          <div className="min-w-0">
            <a href={`/player/${selected.slug}`} className={`block text-lg font-bold truncate ${focusRing}`} style={{ color: "var(--hi-text,#14120B)", fontFamily: "var(--hi-font-display)" }}>
              {selected.name}
            </a>
            <p className="mt-1 flex items-center gap-1.5 text-sm" style={{ color: "var(--hi-text-secondary,#686359)" }}>
              {selected.team ? <TeamLogo team={selected.team} size={16} /> : null}
              <span>{[selected.team, selected.pos].filter(Boolean).join(" · ") || "Roster team not listed"}</span>
            </p>
          </div>
          <button type="button" className={`desk-section-pill shrink-0 ${focusRing}`} onClick={onClear}>
            Change
          </button>
        </div>
      ) : (
        <>
          <input
            id={id}
            className={`desk-field mt-2 text-base outline-none ${focusRing}`}
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Search a roster name"
            autoComplete="off"
            enterKeyHint="search"
          />
          {typed && query.trim().length < 2 ? (
            <p className="mt-2 text-sm" style={{ color: "var(--hi-text-secondary,#686359)" }}>
              Type at least two letters.
            </p>
          ) : null}
          {typed && query.trim().length >= 2 && results.length === 0 ? (
            <p className="mt-2 text-sm" role="status" style={{ color: "var(--hi-text-secondary,#686359)" }}>
              No roster match for that name.
            </p>
          ) : null}
          {results.length > 0 ? (
            <ul className="mt-2 flex flex-col gap-2" role="listbox" aria-label={`${label} matches`}>
              {results.map((player) => (
                <li key={player.slug}>
                  <button
                    type="button"
                    role="option"
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 text-left min-h-11 ${focusRing}`}
                    style={{ borderColor: "var(--hi-control-border,#827C70)", background: "var(--hi-surface,#fff)", color: "var(--hi-text,#14120B)" }}
                    onClick={() => onSelect(player)}
                  >
                    <span className="font-semibold">{player.name}</span>
                    <span className="text-sm" style={{ color: "var(--hi-text-secondary,#686359)" }}>
                      {[player.team, player.pos].filter(Boolean).join(" · ")}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </>
      )}
    </div>
  );
}

function StatBars({ a, b, left, right }: { a: SeasonStatPayload; b: SeasonStatPayload; left: CompareCandidate; right: CompareCandidate }) {
  if (!a.stats || !b.stats) return null;
  const leftStats = a.stats;
  const rightStats = b.stats;
  return (
    <div className="enhanced-card p-4 sm:p-6" data-testid="season-compare-bars">
      <div className="mb-4 flex flex-wrap gap-4 text-sm">
        <span className="inline-flex items-center gap-2 font-semibold" style={{ color: "var(--hi-text,#14120B)" }}>
          <span className="inline-block h-3 w-3 rounded-sm" style={{ background: "var(--hi-brand,#C8102E)" }} aria-hidden />
          {left.name}
        </span>
        <span className="inline-flex items-center gap-2 font-semibold" style={{ color: "var(--hi-text,#14120B)" }}>
          <span className="inline-block h-3 w-3 rounded-sm" style={{ background: "var(--hi-text,#14120B)" }} aria-hidden />
          {right.name}
        </span>
      </div>
      <ul className="flex flex-col gap-4">
        {SEASON_STAT_FIELDS.map((field) => {
          const leftValue = leftStats[field.key];
          const rightValue = rightStats[field.key];
          const widths = compareBarWidths(leftValue, rightValue, field.kind);
          return (
            <li key={field.key}>
              <div className="mb-1 flex items-baseline justify-between gap-3">
                <span className="text-sm font-semibold" style={{ color: "var(--hi-text,#14120B)" }}>
                  {field.label}
                </span>
                <span className="mono-data text-sm" style={{ color: "var(--hi-text-secondary,#686359)" }}>
                  {formatStat(leftValue, field.kind)} · {formatStat(rightValue, field.kind)}
                </span>
              </div>
              <div
                className="grid grid-cols-1 gap-1.5"
                role="img"
                aria-label={`${field.label}: ${left.name} ${formatStat(leftValue, field.kind)}, ${right.name} ${formatStat(rightValue, field.kind)}`}
              >
                <Bar width={widths.aPct} tone="brand" />
                <Bar width={widths.bPct} tone="ink" />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Bar({ width, tone }: { width: number; tone: "brand" | "ink" }) {
  return (
    <div className="h-3 rounded-full" style={{ background: "var(--hi-border-soft,#E4E0D6)" }}>
      <div
        className="h-3 rounded-full"
        style={{
          width: `${width}%`,
          background: tone === "brand" ? "var(--hi-brand,#C8102E)" : "var(--hi-text,#14120B)",
        }}
      />
    </div>
  );
}

function LineStatus({ name, state }: { name: string; state: LoadState }) {
  if (state.status === "loading") {
    return (
      <p className="text-sm" role="status" style={{ color: "var(--hi-text-secondary,#686359)" }}>
        Loading {name}’s regular-season line from ESPN…
      </p>
    );
  }
  if (state.status === "error") {
    return (
      <p className="text-sm" role="status" style={{ color: "var(--hi-text,#14120B)" }}>
        ESPN did not return a season line for {name}.
      </p>
    );
  }
  if (state.status === "ready" && !state.payload.stats) {
    return (
      <p className="text-sm" role="status" style={{ color: "var(--hi-text,#14120B)" }}>
        ESPN has no regular-season averages for {name}.
      </p>
    );
  }
  return null;
}

export default function SeasonCompare() {
  const [params, setParams] = useSearchParams();
  const slugs = readCompareSlugs(params.toString());
  const left = slugs.a ? compareCandidateBySlug(slugs.a) : null;
  const right = slugs.b ? compareCandidateBySlug(slugs.b) : null;
  const [queryA, setQueryA] = useState("");
  const [queryB, setQueryB] = useState("");
  const [copied, setCopied] = useState(false);
  const leftLine = useSeasonLine(left?.espnId ?? null);
  const rightLine = useSeasonLine(right?.espnId ?? null);

  const presets = useMemo(
    () => PRESETS.filter((preset) => compareCandidateBySlug(preset.a) && compareCandidateBySlug(preset.b)),
    [],
  );

  const write = (a: string, b: string) => {
    setCopied(false);
    setParams(new URLSearchParams(writeCompareSearch(a, b).replace(/^\?/, "")));
  };

  const seasonNote = [leftLine, rightLine]
    .map((state) => (state.status === "ready" ? state.payload.seasonLabel : null))
    .find(Boolean);

  const bothReady = leftLine.status === "ready" && rightLine.status === "ready" && left && right;
  const bothLines = bothReady && leftLine.payload.stats && rightLine.payload.stats;
  const seo = seasonCompareSeoFromSlugs(left?.slug ?? "", right?.slug ?? "");
  const meta = toMetaTags(seo);
  useMetaTags({
    title: meta.title,
    description: meta.description,
    ogImage: meta.ogImage,
    ogUrl: meta.ogUrl,
    canonicalUrl: meta.canonicalUrl,
    ogType: meta.ogType,
  });
  const sharePayload =
    left && right && left.slug !== right.slug
      ? seasonCompareShare({
          aName: left.name,
          bName: right.name,
          aSlug: left.slug,
          bSlug: right.slug,
          aStats: leftLine.status === "ready" ? leftLine.payload.stats : null,
          bStats: rightLine.status === "ready" ? rightLine.payload.stats : null,
          seasonLabel: seasonNote,
        })
      : null;

  return (
    <ToolPageLayout
      subtitle="TOOLS"
      sectionLabel="Season stats"
      title="Compare players"
      description="Side-by-side regular-season averages for any two players on the current roster. The numbers are ESPN’s regular-season split. The team label is the last club in the player directory."
      heroMeta={seasonNote ? `${seasonNote} · ESPN regular season` : "ESPN regular season"}
      maxWidth="xl"
      breadcrumbs={[{ label: "Today's desk", href: "/" }, { label: "Tools", href: "/tools" }, { label: "Compare players" }]}
    >
      <div data-testid="season-compare">
        {presets.length > 0 ? (
          <div className="mb-6">
            <p className="enhanced-kicker mb-2">Matchups</p>
            <div className="flex flex-wrap gap-2">
              {presets.map((preset) => (
                <DeskFilterChip
                  key={preset.label}
                  active={slugs.a === preset.a && slugs.b === preset.b}
                  onClick={() => {
                    setQueryA("");
                    setQueryB("");
                    write(preset.a, preset.b);
                  }}
                >
                  {preset.label}
                </DeskFilterChip>
              ))}
            </div>
          </div>
        ) : null}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <PlayerPicker
            label="Player A"
            query={queryA}
            onQuery={setQueryA}
            selected={left}
            onSelect={(player) => {
              setQueryA("");
              write(player.slug, slugs.b);
            }}
            onClear={() => write("", slugs.b)}
          />
          <PlayerPicker
            label="Player B"
            query={queryB}
            onQuery={setQueryB}
            selected={right}
            onSelect={(player) => {
              setQueryB("");
              write(slugs.a, player.slug);
            }}
            onClear={() => write(slugs.a, "")}
          />
        </div>

        {slugs.a && !left ? (
          <p className="mb-4 text-sm" role="status" style={{ color: "var(--hi-text,#14120B)" }}>
            No roster match for “{slugs.a}”.
          </p>
        ) : null}
        {slugs.b && !right ? (
          <p className="mb-4 text-sm" role="status" style={{ color: "var(--hi-text,#14120B)" }}>
            No roster match for “{slugs.b}”.
          </p>
        ) : null}

        {!left || !right ? (
          <EmptyState
            compact
            kicker="Compare"
            title="Pick two players"
            body="Search the roster, or open a matchup. The link updates as you choose, so you can send the same pairing."
          />
        ) : left.slug === right.slug ? (
          <EmptyState compact kicker="Compare" title="Pick two different players" body="Both sides are the same roster entry." />
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className={`desk-section-pill ${focusRing}`}
                onClick={() => {
                  const url = window.location.href;
                  navigator.clipboard?.writeText(url).then(
                    () => setCopied(true),
                    () => setCopied(false),
                  );
                }}
              >
                {copied ? "Link copied" : "Copy link"}
              </button>
              <p className="text-sm" style={{ color: "var(--hi-text-secondary,#686359)" }}>
                {seasonNote ? `${seasonNote} regular season` : "Regular-season split"} · ESPN
              </p>
            </div>
            <LineStatus name={left.name} state={leftLine} />
            <LineStatus name={right.name} state={rightLine} />
            {bothLines ? <StatBars a={leftLine.payload} b={rightLine.payload} left={left} right={right} /> : null}
            {sharePayload ? <ShareKit payload={sharePayload} heading="Share this matchup" /> : null}
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
}
