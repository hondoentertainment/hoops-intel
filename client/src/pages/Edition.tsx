import { useMemo } from "react";
import { useRoute } from "wouter";
import ToolPageLayout from "../components/ToolPageLayout";
import { EnhancedButton } from "../components/enhanced/EnhancedUi";
import {
  archiveEditionHeadline,
  editionNewsArticleJsonLd,
  editionPageDescription,
  editionPageTitle,
  editionOgImageUrl,
  editionsForDate,
  isEditionDate,
  liveEditionIso,
  neighboringEditionDates,
} from "../lib/editionPermalinks";
import { isoToDisplayDate } from "../lib/dataTrust";
import { slugify } from "../lib/searchUtils";
import { DEFAULT_OG_IMAGE, SITE_ORIGIN } from "../lib/seoConfig";
import { useMetaTags } from "../lib/useMetaTags";
import {
  gameResults,
  narrative,
  pulseIndex,
} from "../lib/pulseData";
import { deskInjuryUpdates } from "../lib/injuryFeed";

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

function NavLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      className={`inline-flex items-center justify-center min-h-11 rounded-full text-sm font-semibold ${focusRing}`}
      style={{
        border: "1px solid var(--hi-control-border, #827C70)",
        color: "var(--hi-text, #14120B)",
        background: "var(--hi-surface, #FFFFFF)",
        padding: "0 16px",
      }}
    >
      {children}
    </a>
  );
}

export default function Edition() {
  const [, params] = useRoute("/edition/:date");
  const iso = params?.date ?? "";
  const valid = isEditionDate(iso);
  const editions = useMemo(() => (valid ? editionsForDate(iso) : []), [iso, valid]);
  const live = liveEditionIso();
  const isLive = Boolean(valid && live === iso);
  const neighbors = valid ? neighboringEditionDates(iso) : { newer: null, older: null };
  const display = isoToDisplayDate(iso) ?? iso;
  const found = editions.length > 0 || isLive;

  const canonicalUrl = valid ? `${SITE_ORIGIN}/edition/${iso}` : `${SITE_ORIGIN}/archive`;
  useMetaTags({
    enabled: true,
    title: found ? editionPageTitle(iso, editions) : "Edition not found | Hoops Intel",
    description: found
      ? editionPageDescription(iso, editions)
      : "That date is not in the Hoops Intel archive. Browse published morning editions.",
    ogImage: found && valid ? editionOgImageUrl(iso) : DEFAULT_OG_IMAGE,
    ogUrl: canonicalUrl,
    canonicalUrl,
    ogType: "article",
    noindex: !found,
    jsonLd: found ? editionNewsArticleJsonLd(iso, editions) : undefined,
  });

  if (!valid || !found) {
    return (
      <ToolPageLayout
        subtitle="EDITION"
        sectionLabel="Archive"
        title="Edition not found"
        description="That date is not in the Hoops Intel archive."
        showRelated={false}
        breadcrumbs={[
          { label: "Today's desk", href: "/" },
          { label: "Archive", href: "/archive" },
          { label: "Edition" },
        ]}
      >
        <EnhancedButton href="/archive">Back to archive</EnhancedButton>
      </ToolPageLayout>
    );
  }

  const primary = editions[0];
  const title = primary ? archiveEditionHeadline(primary) : narrative.headline;

  return (
    <ToolPageLayout
      subtitle="EDITION"
      sectionLabel={display}
      title={title}
      description={primary?.subheadline || narrative.subhead}
      heroMeta={primary?.edition}
      showRelated={false}
      breadcrumbs={[
        { label: "Today's desk", href: "/" },
        { label: "Archive", href: "/archive" },
        { label: display },
      ]}
    >
      <nav aria-label="Edition navigation" className="flex flex-wrap gap-2" style={{ marginBottom: 24 }}>
        <NavLink href="/archive">Back to archive</NavLink>
        {neighbors.older ? <NavLink href={`/edition/${neighbors.older}`}>Older edition</NavLink> : null}
        {neighbors.newer ? <NavLink href={`/edition/${neighbors.newer}`}>Newer edition</NavLink> : null}
        {isLive ? <NavLink href="/">Today's desk</NavLink> : null}
        {isLive ? <NavLink href="/print-edition">Print edition</NavLink> : null}
      </nav>

      <div className="space-y-6">
        {editions.map((edition) => (
          <article
            key={edition.id}
            className="rounded-2xl border"
            style={{ background: "var(--hi-surface, #FFFFFF)", borderColor: "var(--hi-control-border, #827C70)", padding: "20px 16px" }}
          >
            <p className="text-xs mb-2" style={{ color: "var(--hi-muted, #686359)" }}>
              {edition.displayDate || display}
              {edition.gamesCount || edition.gamesPlayed
                ? ` · ${edition.gamesCount ?? edition.gamesPlayed} games`
                : ""}
            </p>
            {editions.length > 1 ? (
              <h2
                className="text-2xl leading-tight"
                style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text, #14120B)", marginBottom: 12 }}
              >
                {archiveEditionHeadline(edition)}
              </h2>
            ) : null}
            {edition.topStory ? (
              <p className="text-base leading-relaxed mb-4" style={{ color: "var(--hi-text, #14120B)" }}>
                {edition.topStory}
              </p>
            ) : null}
            {edition.topPlayer ? (
              <p className="text-sm mb-4">
                <span style={{ color: "var(--hi-muted, #686359)" }}>Top performer: </span>
                <a
                  href={`/player/${slugify(edition.topPlayer)}`}
                  className={`font-semibold inline-flex items-center min-h-11 ${focusRing}`}
                  style={{ color: "var(--hi-accent-text, #1D4E89)" }}
                >
                  {edition.topPlayer}
                </a>
                {edition.topStatLine ? (
                  <span style={{ color: "var(--hi-muted, #686359)", marginLeft: 8 }}>
                    {edition.topStatLine}
                  </span>
                ) : null}
              </p>
            ) : null}
            {edition.tags?.length ? (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {edition.tags.map((tag) => (
                  <span
                    key={tag}
                    className="desk-chip"
                    style={{ background: "rgba(200,16,46,0.08)", color: "var(--hi-brand, #C8102E)" }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
            {edition.players?.length ? (
              <p className="text-sm leading-relaxed" style={{ color: "var(--hi-muted, #686359)" }}>
                Players: {edition.players.join(", ")}
              </p>
            ) : null}
          </article>
        ))}

        {isLive ? (
          <>
            <section
              className="rounded-2xl border"
              style={{ background: "var(--hi-surface, #FFFFFF)", borderColor: "var(--hi-control-border, #827C70)", padding: "20px 16px" }}
            >
              <h2
                className="text-xl mb-3"
                style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text, #14120B)" }}
              >
                Desk narrative
              </h2>
              {(narrative.body ?? []).map((paragraph) => (
                <p key={paragraph.slice(0, 48)} className="text-base leading-relaxed mb-3" style={{ color: "var(--hi-text, #14120B)" }}>
                  {paragraph}
                </p>
              ))}
            </section>

            <section
              className="rounded-2xl border"
              style={{ background: "var(--hi-surface, #FFFFFF)", borderColor: "var(--hi-control-border, #827C70)", padding: "20px 16px" }}
            >
              <h2
                className="text-xl mb-3"
                style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text, #14120B)" }}
              >
                Final scores
              </h2>
              <ul className="space-y-3">
                {gameResults.map((game) => (
                  <li key={game.gameId} className="min-h-11">
                    <a
                      href={`/game/${game.gameId}`}
                      className={`font-semibold inline-flex items-center min-h-11 ${focusRing}`}
                      style={{ color: "var(--hi-text, #14120B)" }}
                    >
                      {game.awayTeam} {game.awayScore} at {game.homeTeam} {game.homeScore}
                    </a>
                    <p className="text-sm" style={{ color: "var(--hi-muted, #686359)" }}>
                      {game.topPerformer}: {game.topLine}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            <section
              className="rounded-2xl border"
              style={{ background: "var(--hi-surface, #FFFFFF)", borderColor: "var(--hi-control-border, #827C70)", padding: "20px 16px" }}
            >
              <h2
                className="text-xl mb-3"
                style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text, #14120B)" }}
              >
                Pulse Index
              </h2>
              <ol className="space-y-3">
                {pulseIndex.map((row) => (
                  <li key={row.player} className="min-h-11">
                    <p className="font-semibold" style={{ color: "var(--hi-text, #14120B)" }}>
                      {row.rank}. {row.player} · {row.team}
                    </p>
                    <p className="text-sm" style={{ color: "var(--hi-muted, #686359)" }}>
                      {row.keyStats} — {row.note}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            <section
              className="rounded-2xl border"
              style={{ background: "var(--hi-surface, #FFFFFF)", borderColor: "var(--hi-control-border, #827C70)", padding: "20px 16px" }}
            >
              <h2
                className="text-xl mb-3"
                style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text, #14120B)" }}
              >
                Injury wire
              </h2>
              <ul className="space-y-2">
                {deskInjuryUpdates.map((row) => (
                  <li key={row.player} className="text-sm min-h-11" style={{ color: "var(--hi-text, #14120B)" }}>
                    {row.player} ({row.team}) — {row.status}: {row.injury}
                  </li>
                ))}
              </ul>
            </section>
          </>
        ) : null}
      </div>
    </ToolPageLayout>
  );
}
