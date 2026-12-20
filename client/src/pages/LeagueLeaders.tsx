import { useEffect, useMemo, useState } from "react";
import ToolPageLayout from "../components/ToolPageLayout";
import EmbedThisLink from "../components/EmbedThisLink";
import TeamLogo from "../components/TeamLogo";
import ShareButton from "../components/ShareButton";
import ShareKit from "../components/ShareKit";
import { EnhancedButton } from "../components/enhanced/EnhancedUi";
import { leagueLeadersShare } from "../lib/shareKit";
import { useMetaTags } from "../lib/useMetaTags";
import { useLeagueLeaders } from "../lib/useLeagueLeaders";
import {
  LEADER_PREVIEW,
  LEADER_QUERIES,
  leagueLeadersJsonLd,
  type LeaderBoard,
  type LeaderQuery,
  type LeaderRow,
} from "../lib/leagueLeaders";
import { playerProfileHref } from "../lib/playersIndex";
import { resolveRouteSeo, toMetaTags } from "../lib/seoConfig";
import { TEAM_NAMES, teamSlug } from "../lib/identity";
import { scrollToHash } from "../lib/spaNavigation";

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

const CATEGORY_IDS = new Set<string>(LEADER_QUERIES.map((query) => query.id));

const CHIP_LABEL: Record<LeaderQuery["id"], string> = {
  points: "Points",
  rebounds: "Rebounds",
  assists: "Assists",
  steals: "Steals",
  blocks: "Blocks",
};

function categoryFromHash(hash = typeof window === "undefined" ? "" : window.location.hash): LeaderQuery["id"] | "" {
  const id = decodeURIComponent(hash.replace(/^#/, "")).trim();
  return CATEGORY_IDS.has(id) ? (id as LeaderQuery["id"]) : "";
}

function pageShareUrl(category: string): string {
  const origin = typeof window === "undefined" ? "https://hoopsintel.net" : window.location.origin;
  const url = new URL("/league-leaders", origin);
  if (category) url.hash = category;
  return url.toString();
}

async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const el = document.createElement("textarea");
    el.value = value;
    el.setAttribute("readonly", "");
    el.style.position = "fixed";
    el.style.left = "-9999px";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(el);
    return ok;
  }
}

function LeaderLine({ row }: { row: LeaderRow }) {
  const href = playerProfileHref(row.name);
  const teamHref = row.team && TEAM_NAMES[row.team] ? `/team/${teamSlug(row.team)}` : null;
  const name = href ? (
    <a href={href} className={`font-semibold underline ${focusRing}`} style={{ color: "#14120B" }}>
      {row.name}
    </a>
  ) : (
    <span className="font-semibold" style={{ color: "#14120B" }}>
      {row.name}
    </span>
  );
  return (
    <li className="flex items-center gap-3 min-h-11 px-3 py-2" style={{ borderTop: "1px solid #E4E0D6" }}>
      <span className="w-8 shrink-0 text-sm tabular-nums" style={{ color: "#686359" }}>
        {row.rank}
      </span>
      {row.team ? <TeamLogo team={row.team} size={28} /> : null}
      <span className="min-w-0 flex-1 text-sm">
        {name}
        {teamHref ? (
          <a href={teamHref} className={`block text-xs ${focusRing}`} style={{ color: "#686359" }}>
            {row.team}
            {row.games !== "—" ? ` · ${row.games} GP` : ""}
          </a>
        ) : (
          <span className="block text-xs" style={{ color: "#686359" }}>
            {row.team || "Team not on the feed"}
            {row.games !== "—" ? ` · ${row.games} GP` : ""}
          </span>
        )}
      </span>
      <span className="shrink-0 text-sm font-semibold tabular-nums" style={{ color: "#14120B" }}>
        {row.value}
      </span>
    </li>
  );
}

function Board({ board, expanded }: { board: LeaderBoard; expanded: boolean }) {
  const visible = expanded ? board.leaders : board.leaders.slice(0, LEADER_PREVIEW);
  const headingId = `${board.id}-heading`;
  return (
    <section
      id={board.id}
      data-anchor={board.id}
      aria-labelledby={headingId}
      className="rounded-xl overflow-hidden"
      style={{ border: "1px solid #827C70", background: "#FFFFFF", scrollMarginTop: "var(--hi-header-offset)" }}
    >
      <h2
        id={headingId}
        className="px-3 py-3 text-lg"
        style={{ fontFamily: "var(--hi-font-display)", color: "#14120B" }}
      >
        {board.label}
      </h2>
      <ol>
        {visible.map((row) => (
          <LeaderLine key={`${board.id}-${row.name}-${row.team}`} row={row} />
        ))}
      </ol>
    </section>
  );
}

export default function LeagueLeaders() {
  const { data, loading, error, refresh } = useLeagueLeaders();
  const seo = resolveRouteSeo("/league-leaders");
  const meta = seo ? toMetaTags(seo) : null;
  const jsonLd = useMemo(() => (data ? leagueLeadersJsonLd(data) : seo?.jsonLd), [data, seo]);
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState<LeaderQuery["id"] | "">(() => categoryFromHash());
  const [copied, setCopied] = useState(false);
  const shareUrl = pageShareUrl(selected);
  const canExpand = Boolean(data?.categories.some((board) => board.leaders.length > LEADER_PREVIEW));

  useMetaTags({
    enabled: Boolean(meta),
    title: meta?.title,
    description: meta?.description,
    ogImage: meta?.ogImage,
    ogUrl: meta?.ogUrl,
    canonicalUrl: meta?.canonicalUrl,
    ogType: meta?.ogType,
    noindex: meta?.noindex,
    jsonLd,
  });

  useEffect(() => {
    const syncHash = () => setSelected(categoryFromHash());
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("popstate", syncHash);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("popstate", syncHash);
    };
  }, []);

  useEffect(() => {
    if (!data || !selected) return;
    scrollToHash(`#${selected}`);
  }, [data, selected]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const shareText = selected
    ? `NBA ${CHIP_LABEL[selected].toLowerCase()} leaders on Hoops Intel`
    : "NBA league leaders on Hoops Intel";

  return (
    <ToolPageLayout
      subtitle="SEASON LEADERS"
      title="League leaders"
      sectionLabel="Qualified per game"
      description="Points, rebounds, assists, steals, and blocks per game for players ESPN marks as qualified. Each board lists the top 25. The list is that public feed. It is not the morning edition's single-game leaders."
      heroMeta={data ? `${data.seasonLabel} ${data.seasonType} · ESPN` : "ESPN statistics"}
      breadcrumbs={[
        { label: "Today's desk", href: "/" },
        { label: "Standings", href: "/standings" },
        { label: "League leaders" },
      ]}
    >
      <nav aria-label="Related indexes" className="flex flex-wrap gap-x-4 gap-y-1 mb-4">
        <a href="/tools/playoff-picture" className={`text-sm min-h-11 inline-flex items-center underline ${focusRing}`} style={{ color: "#C8102E" }}>
          Playoff picture
        </a>
        <a href="/standings" className={`text-sm min-h-11 inline-flex items-center underline ${focusRing}`} style={{ color: "#C8102E" }}>
          Full standings
        </a>
        <a href="/players" className={`text-sm min-h-11 inline-flex items-center underline ${focusRing}`} style={{ color: "#C8102E" }}>
          Player directory
        </a>
        <a href="/awards" className={`text-sm min-h-11 inline-flex items-center underline ${focusRing}`} style={{ color: "#C8102E" }}>
          Award races
        </a>
        <a href="/tools/compare" className={`text-sm min-h-11 inline-flex items-center underline ${focusRing}`} style={{ color: "#C8102E" }}>
          Season compare
        </a>
        <EmbedThisLink widget="league-leaders" />
      </nav>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <ShareButton url={shareUrl} tweetText={`${shareText} ${shareUrl}`} size="md" className="min-h-11 inline-flex items-center" />
        <button
          type="button"
          onClick={() => {
            void copyText(shareUrl).then((ok) => setCopied(ok));
          }}
          className={`min-h-11 px-3 rounded text-sm font-semibold ${focusRing}`}
          style={{ border: "1px solid #827C70", background: "#FFFFFF", color: "#14120B" }}
        >
          {copied ? "Link copied" : "Copy link"}
        </button>
        <span className="sr-only" role="status" aria-live="polite">
          {copied ? "League leaders link copied" : ""}
        </span>
      </div>

      {data ? (
        <ShareKit
          payload={leagueLeadersShare({
            categories: data.categories,
            seasonLabel: data.seasonLabel,
            selected,
          })}
          heading="Share these leaders"
        />
      ) : null}

      {data ? (
        <>
          <div className="flex flex-col gap-3 mb-4 sm:flex-row sm:items-center sm:justify-between">
            <nav
              aria-label="Jump to category"
              className="flex gap-2 overflow-x-auto overscroll-x-contain pb-1 -mx-1 px-1"
            >
              {data.categories.map((board) => {
                const active = selected === board.id;
                return (
                  <a
                    key={board.id}
                    href={`#${board.id}`}
                    aria-current={active ? "location" : undefined}
                    className={`shrink-0 min-h-11 px-3 inline-flex items-center rounded-full text-sm font-semibold ${focusRing}`}
                    style={{
                      border: `1px solid ${active ? "#C8102E" : "#827C70"}`,
                      background: active ? "#C8102E" : "#FFFFFF",
                      color: active ? "#F6F4EF" : "#14120B",
                    }}
                    onClick={() => setSelected(board.id)}
                  >
                    {CHIP_LABEL[board.id]}
                  </a>
                );
              })}
            </nav>
            {canExpand ? (
              <button
                type="button"
                aria-pressed={expanded}
                onClick={() => setExpanded((value) => !value)}
                className={`min-h-11 px-3 rounded text-sm font-semibold shrink-0 ${focusRing}`}
                style={{ border: "1px solid #827C70", background: "#FFFFFF", color: "#14120B" }}
              >
                {expanded ? "Show top 10" : "Show top 25"}
              </button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {data.categories.map((board) => (
              <Board key={board.id} board={board} expanded={expanded} />
            ))}
          </div>
        </>
      ) : (
        <div className="rounded-xl px-4 py-5" role="status" style={{ border: "1px solid #827C70", background: "#FFFFFF" }}>
          <p className="text-sm" style={{ color: "#14120B" }}>
            {loading
              ? "Loading qualified leaders from ESPN."
              : "ESPN did not return a qualified leader list, so there are no rates on this page."}
          </p>
          {error ? (
            <p className="text-xs mt-2" style={{ color: "#686359" }}>
              {error}
            </p>
          ) : null}
          {loading ? null : (
            <EnhancedButton onClick={() => void refresh()} className="mt-3">
              Try ESPN again
            </EnhancedButton>
          )}
        </div>
      )}
    </ToolPageLayout>
  );
}
