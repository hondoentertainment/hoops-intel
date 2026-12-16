import { useMemo } from "react";
import ToolPageLayout from "../components/ToolPageLayout";
import TeamLogo from "../components/TeamLogo";
import { EnhancedButton } from "../components/enhanced/EnhancedUi";
import { useMetaTags } from "../lib/useMetaTags";
import { useLeagueLeaders } from "../lib/useLeagueLeaders";
import { leagueLeadersJsonLd, type LeaderBoard, type LeaderRow } from "../lib/leagueLeaders";
import { playerProfileHref } from "../lib/playersIndex";
import { resolveRouteSeo, toMetaTags } from "../lib/seoConfig";
import { TEAM_NAMES, teamSlug } from "../lib/identity";

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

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
      <span className="w-6 text-sm tabular-nums" style={{ color: "#686359" }}>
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
      <span className="text-sm font-semibold tabular-nums" style={{ color: "#14120B" }}>
        {row.value}
      </span>
    </li>
  );
}

function Board({ board }: { board: LeaderBoard }) {
  return (
    <section className="rounded-xl overflow-hidden" style={{ border: "1px solid #827C70", background: "#FFFFFF" }}>
      <h2 className="px-3 py-3 text-lg" style={{ fontFamily: "var(--hi-font-display)", color: "#14120B" }}>
        {board.label}
      </h2>
      <ol>
        {board.leaders.map((row) => (
          <LeaderLine key={`${board.id}-${row.rank}-${row.name}`} row={row} />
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

  return (
    <ToolPageLayout
      subtitle="SEASON LEADERS"
      title="League leaders"
      sectionLabel="Qualified per game"
      description="Points, rebounds, assists, steals, and blocks per game for players ESPN marks as qualified. The list is that public feed. It is not the morning edition's single-game leaders."
      heroMeta={data ? `${data.seasonLabel} ${data.seasonType} · ESPN` : "ESPN statistics"}
      breadcrumbs={[
        { label: "Today's desk", href: "/" },
        { label: "Standings", href: "/standings" },
        { label: "League leaders" },
      ]}
    >
      <nav aria-label="Related indexes" className="flex flex-wrap gap-x-4 gap-y-1 mb-6">
        <a href="/tools/playoff-picture" className={`text-sm min-h-11 inline-flex items-center underline ${focusRing}`} style={{ color: "#C8102E" }}>
          Playoff picture
        </a>
        <a href="/standings" className={`text-sm min-h-11 inline-flex items-center underline ${focusRing}`} style={{ color: "#C8102E" }}>
          Full standings
        </a>
        <a href="/players" className={`text-sm min-h-11 inline-flex items-center underline ${focusRing}`} style={{ color: "#C8102E" }}>
          Player directory
        </a>
      </nav>

      {data ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {data.categories.map((board) => (
            <Board key={board.id} board={board} />
          ))}
        </div>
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
