import { useState, type CSSProperties, type ReactNode } from "react";
import ErrorBlock from "../ErrorBlock";
import { TeamFollowLinks, TeamHubBoard } from "../TeamHubBoard";
import type { TeamRecentResult, TeamUpcomingGame } from "../../lib/teamSchedule";
import type { FeedStatus } from "../../lib/useTeamHubFeeds";
import { slugify } from "../../lib/searchUtils";
import { addFavoriteTeam, getPreferences, removeFavoriteTeam } from "../../lib/userPreferences";
import {
  phoneArchiveItems,
  phoneConferencePlace,
  phoneConferenceRace,
  phoneGameHref,
  phoneRecord,
  phoneSplitOrDash,
  phoneTeamResult,
  type PhoneStandingSlice,
  type PhoneTeamGameInput,
} from "../../lib/mobileDesk";

const paper = "var(--hi-bg-page,#F6F4EF)";
const ink = "var(--hi-text,#14120B)";
const muted = "var(--hi-muted,#686359)";
const line = "var(--hi-control-border,#827C70)";
const hairline = "var(--hi-hairline,#E4E0D6)";
const surface = "var(--hi-surface,#FFFFFF)";
const success = "var(--hi-success,#1B7A45)";
const danger = "var(--hi-danger,#9B2C2C)";
const display = "var(--hi-font-display)";
const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

type TabId = "overview" | "schedule" | "editions";

export interface MobileTeamPlayoff {
  summary: string;
  opponentName: string;
  opponentHref: string;
  seriesHref: string;
  nextLabel: string;
}

export interface MobileTeamInjury {
  player: string;
  status: string;
  injury: string;
  note?: string;
  timeline?: string;
  returnDate?: string;
}

export interface MobileTeamPulsePlayer {
  rank: number;
  player: string;
  keyStats?: string;
}

function streakColor(streak: string): string {
  if (streak.startsWith("W")) return success;
  if (streak.startsWith("L")) return danger;
  return muted;
}

function SectionHead({ title, aside }: { title: string; aside?: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        justifyContent: "space-between",
        gap: 12,
        paddingBottom: 10,
        borderBottom: `1px solid ${ink}`,
      }}
    >
      <h2 style={{ margin: 0, fontFamily: display, fontSize: 22, lineHeight: "26px", fontWeight: 650, color: ink }}>
        {title}
      </h2>
      {aside ? (
        <p style={{ margin: 0, fontSize: 13, lineHeight: "18px", color: muted, textAlign: "right" }}>{aside}</p>
      ) : null}
    </div>
  );
}

export default function MobileTeam({
  abbr,
  fullName,
  standing,
  conference,
  recentGames,
  previews,
  editions,
  injuries,
  injurySourceLabel,
  injuryHealthHref,
  pulsePlayers,
  playoff,
  unavailable,
  updatedLabel,
  recordSourceLabel = "",
  desk,
  upcoming = [],
  recent = [],
  scheduleStatus = "loading",
  resultsStatus = "loading",
  share,
}: {
  abbr: string;
  fullName: string;
  standing: PhoneStandingSlice | null;
  conference: readonly PhoneStandingSlice[];
  recentGames: readonly PhoneTeamGameInput[];
  previews: readonly PhoneTeamGameInput[];
  editions: readonly { id: string; displayDate?: string; headline?: string }[];
  injuries: readonly MobileTeamInjury[];
  injurySourceLabel?: string;
  injuryHealthHref?: string;
  pulsePlayers: readonly MobileTeamPulsePlayer[];
  playoff: MobileTeamPlayoff | null;
  unavailable: boolean;
  updatedLabel: string;
  recordSourceLabel?: string;
  desk?: ReactNode;
  upcoming?: readonly TeamUpcomingGame[];
  recent?: readonly TeamRecentResult[];
  scheduleStatus?: FeedStatus;
  resultsStatus?: FeedStatus;
  share?: ReactNode;
}) {
  const [tab, setTab] = useState<TabId>("overview");
  const [following, setFollowing] = useState(() =>
    getPreferences().favoriteTeams.some((team) => team.toUpperCase() === abbr.toUpperCase()),
  );
  const [followNote, setFollowNote] = useState("");
  const [shareNote, setShareNote] = useState("");
  const results = recentGames
    .map((game) => phoneTeamResult(abbr, game))
    .filter((game): game is NonNullable<typeof game> => Boolean(game));
  const lead = results[0] ?? null;
  const tonight = previews.filter((game) => game.awayTeam === abbr || game.homeTeam === abbr);
  const race = standing ? phoneConferenceRace(conference, abbr) : [];
  const archive = phoneArchiveItems(editions);
  const raceTitle = standing?.conf === "east" ? "East race" : "West race";
  const shareUrl = `https://hoopsintel.net/team/${abbr.toLowerCase()}`;

  async function onShare() {
    const payload = { title: fullName, text: `${fullName} on Hoops Intel`, url: shareUrl };
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(payload);
        return;
      } catch {
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareNote("Link copied");
    } catch {
      setShareNote(shareUrl);
    }
  }

  function onFollow() {
    const code = abbr.toUpperCase();
    const prefs = getPreferences();
    const stored = prefs.favoriteTeams.find((team) => team.toUpperCase() === code);
    if (stored) {
      removeFavoriteTeam(stored);
      setFollowing(false);
      setFollowNote("");
      return;
    }
    if (prefs.favoriteTeams.length >= 5) {
      setFollowNote("You already follow five teams.");
      return;
    }
    addFavoriteTeam(code);
    setFollowing(true);
    setFollowNote("");
  }

  const tabs: { id: TabId; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "schedule", label: "Schedule" },
    { id: "editions", label: `Editions · ${archive.length}` },
  ];

  return (
    <div data-testid="mobile-team" style={{ background: paper, paddingBottom: 24 }}>
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          minHeight: 52,
          padding: "0 4px",
          background: paper,
          borderBottom: `1px solid ${hairline}`,
        }}
      >
        <a
          href="/standings"
          className={focusRing}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 2,
            minHeight: 44,
            padding: "0 10px",
            color: ink,
            fontSize: 15,
            fontWeight: 650,
            textDecoration: "none",
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M15 6 9 12l6 6" />
          </svg>
          Standings
        </a>
        <button
          type="button"
          onClick={() => void onShare()}
          className={focusRing}
          aria-label={`Share ${fullName}`}
          style={{
            minWidth: 44,
            minHeight: 44,
            border: 0,
            background: "transparent",
            color: ink,
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M12 3v12" />
            <path d="m7 8 5-5 5 5" />
            <path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
          </svg>
        </button>
      </div>

      <header style={{ padding: "20px 16px 0" }}>
        {unavailable ? (
          <div style={{ marginBottom: 12 }}>
            <ErrorBlock
              message="Live team intelligence unavailable. Showing cached edition data."
              fallbackHref={`/team/${abbr.toLowerCase()}`}
              fallbackLabel="Reload team page"
            />
          </div>
        ) : null}
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          <div
            aria-hidden
            style={{
              width: 64,
              height: 64,
              flex: "0 0 64px",
              borderRadius: 14,
              background: ink,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: display,
              fontWeight: 700,
              fontSize: 18,
              letterSpacing: "0.04em",
            }}
          >
            {abbr}
          </div>
          <div style={{ minWidth: 0 }}>
            <p
              style={{
                margin: 0,
                fontSize: 12,
                lineHeight: "16px",
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: muted,
              }}
            >
              Team profile
            </p>
            <h1
              style={{
                margin: "2px 0 0",
                fontFamily: display,
                fontSize: 30,
                lineHeight: "34px",
                fontWeight: 650,
                letterSpacing: "-0.4px",
                color: ink,
              }}
            >
              {fullName}
            </h1>
            {standing ? (
              <p style={{ margin: "2px 0 0", fontSize: 15, lineHeight: "20px", color: muted }}>
                {phoneConferencePlace(standing)}
              </p>
            ) : (
              <p style={{ margin: "2px 0 0", fontSize: 15, lineHeight: "20px", color: muted }}>
                Conference place is not on this edition.
              </p>
            )}
            {updatedLabel ? (
              <p style={{ margin: "2px 0 0", fontSize: 13, lineHeight: "18px", color: muted }}>{updatedLabel}</p>
            ) : null}
            {recordSourceLabel ? (
              <p
                data-testid="mobile-team-record-source"
                style={{ margin: "2px 0 0", fontSize: 13, lineHeight: "18px", color: muted }}
              >
                {recordSourceLabel}
              </p>
            ) : null}
          </div>
        </div>

        {standing ? (
          <dl
            data-testid="mobile-team-splits"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
              margin: "16px 0 0",
              borderTop: `1px solid ${hairline}`,
              borderBottom: `1px solid ${hairline}`,
            }}
          >
            {(
              [
                ["Record", phoneRecord(standing)],
                ["Streak", standing.streak || "—"],
                ["Last 10", standing.last10 || "—"],
                ["Home", phoneSplitOrDash(standing.home)],
                ["Away", phoneSplitOrDash(standing.away)],
              ] as const
            ).map(([label, value]) => (
              <div key={label} style={{ padding: "10px 2px", textAlign: "center", minWidth: 0 }}>
                <dd
                  data-testid={label === "Home" ? "mobile-team-home" : label === "Away" ? "mobile-team-away" : undefined}
                  style={{
                    margin: 0,
                    fontFamily: display,
                    fontSize: 20,
                    lineHeight: "24px",
                    fontWeight: 700,
                    color: label === "Streak" ? streakColor(value) : ink,
                  }}
                >
                  {value}
                </dd>
                <dt
                  style={{
                    margin: "2px 0 0",
                    fontSize: 11,
                    lineHeight: "14px",
                    fontWeight: 700,
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    color: muted,
                  }}
                >
                  {label}
                </dt>
              </div>
            ))}
          </dl>
        ) : null}

        <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
          <button
            type="button"
            onClick={onFollow}
            className={focusRing}
            aria-pressed={following}
            style={{
              flex: 1,
              minHeight: 44,
              border: 0,
              borderRadius: 999,
              background: following ? surface : ink,
              color: following ? ink : "#fff",
              boxShadow: following ? `inset 0 0 0 1.5px ${ink}` : undefined,
              fontSize: 15,
              fontWeight: 650,
            }}
          >
            {following ? "Following" : "Follow team"}
          </button>
          <button
            type="button"
            onClick={() => void onShare()}
            className={focusRing}
            style={{
              flex: 1,
              minHeight: 44,
              borderRadius: 999,
              border: `1.5px solid ${line}`,
              background: surface,
              color: ink,
              fontSize: 15,
              fontWeight: 650,
            }}
          >
            Share
          </button>
        </div>
        {followNote ? (
          <p role="status" style={{ margin: "8px 0 0", fontSize: 13, color: muted }}>
            {followNote}
          </p>
        ) : null}
        {shareNote ? (
          <p role="status" style={{ margin: "8px 0 0", fontSize: 13, color: muted, overflowWrap: "anywhere" }}>
            {shareNote}
          </p>
        ) : null}
        <div style={{ marginTop: 8 }}>
          <TeamFollowLinks abbr={abbr} fullName={fullName} />
        </div>
        {share}
      </header>

      <div
        role="tablist"
        aria-label="Team sections"
        style={{
          display: "flex",
          gap: 4,
          margin: "16px 16px 0",
          padding: 3,
          borderRadius: 12,
          background: "var(--hi-surface-2,#EFEBE2)",
        }}
      >
        {tabs.map((item) => {
          const selected = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              className={focusRing}
              style={{
                flex: 1,
                minHeight: 44,
                minWidth: 0,
                border: 0,
                borderRadius: 9,
                padding: "0 6px",
                background: selected ? surface : "transparent",
                color: selected ? ink : "var(--hi-ink-secondary,#4A4740)",
                fontSize: 13,
                fontWeight: 650,
                boxShadow: selected ? "0 1px 1px rgba(20,20,20,0.12)" : undefined,
              }}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === "overview" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 22, padding: "22px 16px 0" }}>
          {desk}
          {playoff ? (
            <section>
              <SectionHead title="Playoffs" />
              <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: "22px", color: ink }}>
                vs {playoff.opponentName} — {playoff.summary}
              </p>
              {playoff.nextLabel ? (
                <p style={{ margin: "6px 0 0", fontSize: 13, lineHeight: "18px", color: muted }}>{playoff.nextLabel}</p>
              ) : null}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
                <a href={playoff.opponentHref} className={focusRing} style={textLink}>
                  {playoff.opponentName} team intel
                </a>
                <a href={playoff.seriesHref} className={focusRing} style={textLink}>
                  Series on the playoff board
                </a>
              </div>
            </section>
          ) : null}

          {lead ? (
            <section>
              <SectionHead title="Last night" aside={lead.when} />
              <ResultCard result={lead.result} scoreLine={lead.scoreLine} leader={lead.leader} recap={lead.recap} href={lead.href} />
            </section>
          ) : tonight[0] ? (
            <section>
              <SectionHead title="Tonight" aside={[tonight[0].time, tonight[0].tv].filter(Boolean).join(" · ")} />
              <PreviewCard game={tonight[0]} />
            </section>
          ) : (
            <section>
              <SectionHead title="Last night" />
              <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: "22px", color: muted }}>
                No game for {abbr} on this edition.
              </p>
            </section>
          )}

          {race.length > 0 ? (
            <section>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
                <h2 style={{ margin: 0, fontFamily: display, fontSize: 22, lineHeight: "26px", fontWeight: 650, color: ink }}>
                  {raceTitle}
                </h2>
                <a href="/standings" className={focusRing} style={{ ...textLink, color: "var(--hi-brand,#C8102E)" }}>
                  Standings
                </a>
              </div>
              <div style={{ marginTop: 8, borderTop: `1px solid ${ink}` }} data-testid="mobile-team-race">
                <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
                  <colgroup>
                    <col style={{ width: 28 }} />
                    <col />
                    <col style={{ width: 48 }} />
                    <col style={{ width: 46 }} />
                    <col style={{ width: 36 }} />
                    <col style={{ width: 40 }} />
                  </colgroup>
                  <caption className="sr-only">{raceTitle}</caption>
                  <thead className="sr-only">
                    <tr>
                      <th scope="col">Seed</th>
                      <th scope="col">Team</th>
                      <th scope="col">W-L</th>
                      <th scope="col">Pct</th>
                      <th scope="col">GB</th>
                      <th scope="col">Streak</th>
                    </tr>
                  </thead>
                  <tbody>
                    {race.map((row) => (
                      <tr key={row.abbr} style={{ borderBottom: `1px solid ${hairline}` }}>
                        <td style={raceCell}>{row.rank}</td>
                        <td style={{ ...raceCell, textAlign: "left" }}>
                          <a
                            href={row.href}
                            className={focusRing}
                            style={{ display: "block", minHeight: 44, padding: "8px 0", color: ink, textDecoration: "none" }}
                          >
                            <span style={{ display: "block", fontWeight: row.current ? 700 : 650, fontSize: 14 }}>{row.abbr}</span>
                            <span style={{ display: "block", fontSize: 12, lineHeight: "16px", color: muted }}>
                              {row.name}
                            </span>
                          </a>
                        </td>
                        <td style={{ ...raceCell, fontWeight: row.current ? 700 : 500 }}>{row.record}</td>
                        <td style={raceCell}>{row.pct}</td>
                        <td style={raceCell}>{row.gb}</td>
                        <td style={{ ...raceCell, color: streakColor(row.streak), fontWeight: 700 }}>{row.streak}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          <section>
            <SectionHead title="From the archive" aside={archive.length ? `${archive.length} editions` : undefined} />
            {archive.length === 0 ? (
              <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: "22px", color: muted }}>
                No archive editions name this team.
              </p>
            ) : (
              <ul style={{ listStyle: "none", margin: "4px 0 0", padding: 0 }}>
                {archive.slice(0, 2).map((item) => (
                  <li key={item.id} style={{ borderBottom: `1px solid ${hairline}` }}>
                    <a href={item.href} className={focusRing} style={archiveLink}>
                      <span style={{ display: "block", fontSize: 12, fontWeight: 700, letterSpacing: "0.04em", color: muted }}>
                        {item.when}
                      </span>
                      <span style={{ display: "block", marginTop: 4, fontFamily: display, fontSize: 18, lineHeight: "24px", fontWeight: 650, color: ink }}>
                        {item.title}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : null}

      {tab === "schedule" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 22, padding: "22px 16px 0" }}>
          <TeamHubBoard
            abbr={abbr}
            upcoming={upcoming}
            recent={recent}
            scheduleStatus={scheduleStatus}
            resultsStatus={resultsStatus}
            compact
            record={
              standing
                ? {
                    record: phoneRecord(standing),
                    streak: standing.streak,
                    last10: standing.last10,
                    homeRecord: phoneSplitOrDash(standing.home),
                    awayRecord: phoneSplitOrDash(standing.away),
                  }
                : null
            }
            sourceLabel={recordSourceLabel}
          />
          <section>
            <SectionHead title="Tonight" />
            {tonight.length === 0 ? (
              <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: "22px", color: muted }}>
                Nothing on tonight’s slate for {abbr}.
              </p>
            ) : (
              tonight.map((game) => <PreviewCard key={phoneGameHref(game)} game={game} />)
            )}
          </section>
          <section data-testid="mobile-team-injuries">
            <SectionHead title="Injury report" />
            {injurySourceLabel ? (
              <p style={{ margin: "8px 0 0", fontSize: 13, lineHeight: "18px", color: muted }}>{injurySourceLabel}</p>
            ) : null}
            {injuries.length > 0 ? (
              <ul style={{ listStyle: "none", margin: "8px 0 0", padding: 0 }}>
                {injuries.map((injury) => (
                  <li key={`${injury.player}-${injury.injury}`} style={{ borderBottom: `1px solid ${hairline}` }}>
                    <a href={`/player/${slugify(injury.player)}`} className={focusRing} style={archiveLink}>
                      <span style={{ fontWeight: 700, color: ink }}>{injury.player}</span>
                      <span style={{ marginLeft: 8, fontSize: 12, fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase", color: muted }}>
                        {injury.status}
                      </span>
                      <span style={{ display: "block", marginTop: 4, fontSize: 14, lineHeight: "20px", color: muted }}>{injury.injury}</span>
                      {injury.note && injury.note !== injury.injury ? (
                        <span style={{ display: "block", marginTop: 4, fontSize: 13, lineHeight: "18px", color: muted }}>{injury.note}</span>
                      ) : null}
                      {injury.returnDate ? (
                        <span style={{ display: "block", marginTop: 4, fontSize: 13, lineHeight: "18px", color: muted }}>
                          Expected return {injury.returnDate}
                        </span>
                      ) : injury.timeline ? (
                        <span style={{ display: "block", marginTop: 4, fontSize: 13, lineHeight: "18px", color: muted }}>{injury.timeline}</span>
                      ) : null}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ margin: "8px 0 0", fontSize: 15, lineHeight: "22px", color: muted }}>
                {injurySourceLabel === "Live ESPN"
                  ? `Live ESPN availability does not list anyone for the ${fullName}.`
                  : `Today's injury wire does not list anyone for the ${fullName}.`}
              </p>
            )}
            <a href={injuryHealthHref || "/player-health"} className={focusRing} style={{ ...textLink, marginTop: 8 }}>
              Player health
            </a>
          </section>
          {pulsePlayers.length > 0 ? (
            <section>
              <SectionHead title="Pulse Index" />
              <ul style={{ listStyle: "none", margin: "8px 0 0", padding: 0 }}>
                {pulsePlayers.map((player) => (
                  <li key={player.rank} style={{ borderBottom: `1px solid ${hairline}` }}>
                    <a href={`/player/${slugify(player.player)}`} className={focusRing} style={archiveLink}>
                      <span style={{ fontFamily: display, fontWeight: 700, color: ink }}>#{player.rank}</span>
                      <span style={{ marginLeft: 8, fontWeight: 650, color: ink }}>{player.player}</span>
                      {player.keyStats ? (
                        <span style={{ display: "block", marginTop: 4, fontSize: 13, lineHeight: "18px", color: muted }}>
                          {player.keyStats}
                        </span>
                      ) : null}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : null}

      {tab === "editions" ? (
        <div style={{ padding: "22px 16px 0" }}>
          <SectionHead title="From the archive" aside={archive.length ? `${archive.length} editions` : undefined} />
          {archive.length === 0 ? (
            <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: "22px", color: muted }}>
              No archive editions name this team.
            </p>
          ) : (
            <ul style={{ listStyle: "none", margin: "4px 0 0", padding: 0 }}>
              {archive.map((item) => (
                <li key={item.id} style={{ borderBottom: `1px solid ${hairline}` }}>
                  <a href={item.href} className={focusRing} style={archiveLink}>
                    <span style={{ display: "block", fontSize: 12, fontWeight: 700, letterSpacing: "0.04em", color: muted }}>
                      {item.when}
                    </span>
                    <span style={{ display: "block", marginTop: 4, fontFamily: display, fontSize: 18, lineHeight: "24px", fontWeight: 650, color: ink }}>
                      {item.title}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}

const textLink: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: 44,
  color: ink,
  fontSize: 14,
  fontWeight: 650,
  textDecoration: "none",
};

const archiveLink: CSSProperties = {
  display: "block",
  padding: "12px 0",
  color: ink,
  textDecoration: "none",
};

const raceCell: CSSProperties = {
  padding: "0 2px",
  fontSize: 13,
  lineHeight: "18px",
  textAlign: "right",
  color: ink,
  verticalAlign: "middle",
};

function ResultCard({
  result,
  scoreLine,
  leader,
  recap,
  href,
}: {
  result: "W" | "L" | "T";
  scoreLine: string;
  leader: string;
  recap: string;
  href: string;
}) {
  const mark = result === "T" ? "T" : result;
  const markColor = result === "L" ? danger : success;
  return (
    <a
      href={href}
      data-testid="team-game-link"
      className={focusRing}
      style={{
        display: "block",
        marginTop: 12,
        padding: 16,
        borderRadius: 16,
        background: surface,
        border: `1px solid ${hairline}`,
        color: ink,
        textDecoration: "none",
      }}
    >
      <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span
          aria-hidden
          style={{
            width: 22,
            height: 22,
            borderRadius: 999,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            background: result === "L" ? "var(--hi-brand-soft,#F8E6E8)" : "#E5F4EC",
            color: markColor,
            fontSize: 11,
            fontWeight: 800,
          }}
        >
          {mark}
        </span>
        <span style={{ fontFamily: display, fontSize: 18, lineHeight: "24px", fontWeight: 700 }}>{scoreLine}</span>
        <span style={{ marginLeft: "auto", color: muted }} aria-hidden>
          ›
        </span>
      </span>
      {leader ? (
        <span style={{ display: "block", marginTop: 8, fontSize: 14, lineHeight: "20px", color: muted }}>{leader}</span>
      ) : null}
      {recap ? (
        <span style={{ display: "block", marginTop: 6, fontSize: 15, lineHeight: "22px", color: ink }}>{recap}</span>
      ) : null}
      <span className="sr-only"> game center</span>
    </a>
  );
}

function PreviewCard({ game }: { game: PhoneTeamGameInput }) {
  const blurb = (game.storyline || game.keyMatchup || "").replace(/\s+/g, " ").trim();
  return (
    <a
      href={phoneGameHref(game)}
      data-testid="team-game-link"
      className={focusRing}
      style={{
        display: "block",
        marginTop: 12,
        padding: 16,
        borderRadius: 16,
        background: surface,
        border: `1px solid ${hairline}`,
        color: ink,
        textDecoration: "none",
      }}
    >
      <span style={{ display: "block", fontFamily: display, fontSize: 18, lineHeight: "24px", fontWeight: 700 }}>
        {game.awayTeam} @ {game.homeTeam}
      </span>
      <span style={{ display: "block", marginTop: 6, fontSize: 14, lineHeight: "20px", color: muted }}>
        {[game.time, game.tv].filter(Boolean).join(" · ")}
      </span>
      {blurb ? (
        <span
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 4,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            marginTop: 8,
            fontSize: 15,
            lineHeight: "22px",
            color: ink,
          }}
        >
          {blurb}
        </span>
      ) : null}
      <span className="sr-only"> game center</span>
    </a>
  );
}
