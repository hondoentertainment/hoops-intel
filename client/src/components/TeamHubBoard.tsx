import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  formatHomeAway,
  formatRestOutlook,
  formatTipDate,
  type TeamRecentResult,
  type TeamUpcomingGame,
} from "../lib/teamSchedule";
import type { FeedStatus } from "../lib/useTeamHubFeeds";
import { getGameCenterById } from "../lib/gameCenter";
import { addFavoriteTeam, getPreferences, removeFavoriteTeam } from "../lib/userPreferences";
import ShareKit from "./ShareKit";
import {
  copyShareText,
  downloadSharePng,
  formatRedditShare,
  formatXShare,
  type ShareKitPayload,
} from "../lib/shareKit";
import TeamLogo from "./TeamLogo";
import PlayerAvatar from "./PlayerAvatar";
import { InjuryChip, StatusPill } from "./enhanced/EnhancedUi";
import { formatStat, type SeasonStatLine } from "../lib/playerSeasonStats";
import type { PlayerAvailability } from "../lib/playerAvailability";

const ink = "var(--hi-text,#14120B)";
const muted = "var(--hi-muted,#686359)";
const line = "var(--hi-control-border,#827C70)";
const hairline = "var(--hi-hairline,#E4E0D6)";
const surface = "var(--hi-surface,#FFFFFF)";
const paper = "var(--hi-bg-page,#F6F4EF)";
const brand = "var(--hi-brand,#C8102E)";
const display = '"Source Serif 4", "Iowan Old Style", Palatino, serif';
const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

const rowStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) auto auto",
  gap: 12,
  alignItems: "center",
  minHeight: 44,
  padding: "10px 0",
  borderBottom: `1px solid ${hairline}`,
  color: ink,
  textDecoration: "none",
};

export const hubActionButton: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: 44,
  minWidth: 44,
  padding: "0 16px",
  border: `1px solid ${line}`,
  borderRadius: 999,
  background: surface,
  color: ink,
  fontSize: 14,
  fontWeight: 650,
  textDecoration: "none",
  whiteSpace: "nowrap",
};

export const hubPrimaryButton: CSSProperties = {
  ...hubActionButton,
  border: 0,
  background: ink,
  color: "#F6F4EF",
};

export function HubTabs({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: readonly { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
  label: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      data-testid="hub-tabs"
      style={{
        display: "flex",
        gap: 4,
        width: "100%",
        borderBottom: `1px solid ${line}`,
        overflowX: "auto",
      }}
    >
      {tabs.map((tab) => {
        const selected = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            className={focusRing}
            onClick={() => onChange(tab.id)}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "flex-end",
              gap: 8,
              minHeight: 44,
              minWidth: 44,
              padding: "12px 16px 0",
              border: 0,
              background: "transparent",
              color: selected ? brand : ink,
              fontSize: 15,
              fontWeight: selected ? 650 : 500,
              whiteSpace: "nowrap",
            }}
          >
            {tab.label}
            <span
              aria-hidden
              style={{
                width: 24,
                height: 3,
                background: selected ? brand : "transparent",
              }}
            />
          </button>
        );
      })}
    </div>
  );
}

export function TeamNextEightStrip({
  abbr,
  upcoming,
  scheduleStatus,
  compact = false,
  onFullSchedule,
}: {
  abbr: string;
  upcoming: readonly TeamUpcomingGame[];
  scheduleStatus: FeedStatus;
  compact?: boolean;
  onFullSchedule?: () => void;
}) {
  const games = upcoming.slice(0, 8);
  return (
    <section
      data-testid="team-next-eight"
      aria-labelledby={`${abbr}-next-eight-heading`}
      style={{ minWidth: 0, padding: compact ? "8px 14px 10px" : "16px 28px 20px" }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <h2
          id={`${abbr}-next-eight-heading`}
          style={{
            margin: 0,
            fontSize: 12,
            lineHeight: "16px",
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: ink,
          }}
        >
          {compact ? "Next 8 games" : "Next 8 games · rest outlook"}
        </h2>
        {onFullSchedule ? (
          <button
            type="button"
            className={focusRing}
            onClick={onFullSchedule}
            style={{
              minHeight: 44,
              border: 0,
              background: "transparent",
              color: compact ? muted : brand,
              fontSize: 13,
              fontWeight: 650,
              padding: "0 4px",
            }}
          >
            {compact ? (games.length > 2 ? "Swipe →" : "Full schedule →") : "Full schedule →"}
          </button>
        ) : compact && games.length > 2 ? (
          <span style={{ fontSize: 12, color: muted }}>Swipe →</span>
        ) : null}
      </div>
      {scheduleStatus === "loading" ? (
        <p style={{ margin: "12px 0 0", fontSize: 14, lineHeight: "20px", color: muted }}>Loading the remaining slate.</p>
      ) : null}
      {scheduleStatus === "error" ? (
        <p style={{ margin: "12px 0 0", fontSize: 14, lineHeight: "20px", color: muted }}>
          The remaining schedule is unavailable right now.
        </p>
      ) : null}
      {scheduleStatus === "ready" && games.length === 0 ? (
        <p style={{ margin: "12px 0 0", fontSize: 14, lineHeight: "20px", color: muted }}>
          No remaining games are on the ESPN slate for {abbr}.
        </p>
      ) : null}
      {scheduleStatus === "ready" && games.length > 0 ? (
        <ol
          data-testid="team-next-eight-scroller"
          className={compact ? "hi-h-scroll" : undefined}
          style={{
            display: compact ? "flex" : "grid",
            gridTemplateColumns: compact ? undefined : "repeat(auto-fill, minmax(118px, 1fr))",
            gap: compact ? 8 : 10,
            listStyle: "none",
            margin: "12px 0 0",
            padding: compact ? "0 0 4px" : 0,
            overflowX: "auto",
            overflowY: "hidden",
            WebkitOverflowScrolling: "touch",
            scrollSnapType: compact ? "x mandatory" : undefined,
            scrollPaddingInline: compact ? 0 : undefined,
            minWidth: 0,
            maxWidth: "100%",
          }}
        >
          {games.map((game) => {
            const href = getGameCenterById(game.id) ? `/game/${game.id}` : null;
            const rest = formatRestOutlook(game.restDays);
            const body = (
              <>
                <span style={{ display: "block", fontWeight: 650, fontSize: 15, lineHeight: "20px", color: ink, overflowWrap: "anywhere" }}>
                  {formatHomeAway(game.home, game.opponent)}
                </span>
                <span style={{ display: "block", marginTop: 4, fontSize: 12, lineHeight: "16px", color: muted, overflowWrap: "anywhere" }}>
                  {formatTipDate(game.date)}
                </span>
                <span
                  style={{
                    display: "block",
                    marginTop: 4,
                    fontSize: 12,
                    lineHeight: "16px",
                    fontWeight: 650,
                    color: game.backToBack || game.restDays === 0 ? brand : muted,
                    overflowWrap: "anywhere",
                  }}
                >
                  {rest}
                </span>
              </>
            );
            const compactSlot = "calc((100% - 8px) / 2)";
            const cardStyle: CSSProperties = {
              display: "block",
              width: "100%",
              minWidth: 0,
              padding: "10px 12px",
              borderRadius: 10,
              border: `1px solid ${hairline}`,
              background: paper,
              color: ink,
              textDecoration: "none",
              boxSizing: "border-box",
            };
            return (
              <li
                key={game.id}
                style={{
                  flex: compact ? `0 0 ${compactSlot}` : undefined,
                  minWidth: compact ? compactSlot : 118,
                  width: compact ? compactSlot : undefined,
                  scrollSnapAlign: compact ? "start" : undefined,
                }}
              >
                {href ? (
                  <a href={href} className={focusRing} style={cardStyle} data-testid="team-next-eight-game">
                    {body}
                  </a>
                ) : (
                  <div style={cardStyle} data-testid="team-next-eight-game">
                    {body}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      ) : null}
    </section>
  );
}

const TEAM_FOLLOW_EVENT = "hoops-intel-team-follow";

function teamIsFollowed(abbr: string): boolean {
  return getPreferences().favoriteTeams.some((team) => team.toUpperCase() === abbr.toUpperCase());
}

function announceTeamFollow() {
  window.dispatchEvent(new Event(TEAM_FOLLOW_EVENT));
}

export function TeamFollowButton({
  abbr,
  compact = false,
}: {
  abbr: string;
  compact?: boolean;
}) {
  const [following, setFollowing] = useState(() => teamIsFollowed(abbr));
  const [note, setNote] = useState("");

  useEffect(() => {
    const sync = () => setFollowing(teamIsFollowed(abbr));
    sync();
    window.addEventListener(TEAM_FOLLOW_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(TEAM_FOLLOW_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [abbr]);

  function onFollow() {
    const code = abbr.toUpperCase();
    const prefs = getPreferences();
    const stored = prefs.favoriteTeams.find((team) => team.toUpperCase() === code);
    if (stored) {
      removeFavoriteTeam(stored);
      setFollowing(false);
      setNote("");
      announceTeamFollow();
      return;
    }
    if (prefs.favoriteTeams.length >= 5) {
      setNote("You already follow five teams.");
      return;
    }
    addFavoriteTeam(code);
    setFollowing(true);
    setNote("");
    announceTeamFollow();
  }

  return (
    <span style={{ display: "inline-flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
      <button
        type="button"
        onClick={onFollow}
        className={focusRing}
        aria-pressed={following}
        aria-label={following ? `Unfollow ${abbr}` : `Follow ${abbr}`}
        style={{
          ...(following
            ? { ...hubActionButton, background: surface, color: ink, boxShadow: `inset 0 0 0 1.5px ${ink}` }
            : hubPrimaryButton),
          flex: compact ? "0 0 auto" : undefined,
        }}
      >
        {following ? "Following" : compact ? "Follow" : "Follow team"}
      </button>
      {note ? (
        <span role="status" style={{ fontSize: 12, color: muted }}>
          {note}
        </span>
      ) : null}
    </span>
  );
}

function TeamHubMoreMenu({
  abbr,
  fullName,
  sharePayload,
  redditLabel,
}: {
  abbr: string;
  fullName: string;
  sharePayload: ShareKitPayload;
  redditLabel: string;
}) {
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [placement, setPlacement] = useState<"up" | "down">("up");
  const [menuMaxHeight, setMenuMaxHeight] = useState<number | undefined>();
  const slug = abbr.toLowerCase();

  useLayoutEffect(() => {
    if (!open) {
      setMenuMaxHeight(undefined);
      return;
    }
    const root = rootRef.current;
    const menu = menuRef.current;
    if (!root || !menu) return;
    const scroller = root.closest(".hi-app-scroll");
    const port = scroller?.getBoundingClientRect() ?? { top: 0, bottom: window.innerHeight };
    const button = root.getBoundingClientRect();
    const gap = 6;
    const needed = menu.scrollHeight;
    const spaceAbove = button.top - port.top - gap;
    const spaceBelow = port.bottom - button.bottom - gap;
    if (spaceBelow >= needed) {
      setPlacement("down");
      setMenuMaxHeight(undefined);
      return;
    }
    if (spaceAbove >= needed) {
      setPlacement("up");
      setMenuMaxHeight(undefined);
      return;
    }
    if (spaceBelow >= spaceAbove) {
      setPlacement("down");
      setMenuMaxHeight(Math.max(44, Math.floor(spaceBelow)));
      return;
    }
    setPlacement("up");
    setMenuMaxHeight(Math.max(44, Math.floor(spaceAbove)));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function runShare(kind: "reddit" | "x" | "png") {
    try {
      if (kind === "reddit") {
        const ok = await copyShareText(formatRedditShare(sharePayload));
        if (!ok) throw new Error("copy");
        setNote("Copied Reddit snapshot");
      } else if (kind === "x") {
        const ok = await copyShareText(formatXShare(sharePayload));
        if (!ok) throw new Error("copy");
        setNote("Copied for X");
      } else {
        await downloadSharePng(sharePayload.ogPath, sharePayload.filename);
        setNote("PNG downloaded");
      }
    } catch {
      setNote(kind === "png" ? "The PNG could not be downloaded." : "The copy did not land on the clipboard.");
    }
  }

  return (
    <div ref={rootRef} className="hi-hub-more" data-testid="team-hub-more">
      <button
        type="button"
        className={focusRing}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        style={hubActionButton}
      >
        More ▾
      </button>
      {open ? (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={`${fullName} utilities`}
          className="hi-hub-more-menu"
          data-placement={placement}
          style={menuMaxHeight ? { maxHeight: menuMaxHeight } : undefined}
        >
          <a
            href={teamCalendarWebcalUrl(abbr)}
            role="menuitem"
            data-testid="team-calendar-subscribe"
            className={`hi-hub-more-item ${focusRing}`}
          >
            Subscribe .ics
          </a>
          <a
            href={teamCalendarHttpsUrl(abbr)}
            download={`${slug}-schedule.ics`}
            role="menuitem"
            data-testid="team-calendar-download"
            className={`hi-hub-more-item ${focusRing}`}
          >
            Download .ics
          </a>
          <a href="/tools/compare" role="menuitem" className={`hi-hub-more-item ${focusRing}`}>
            Season compare
          </a>
          <a
            href={`/team/${slug}/feed.xml`}
            role="menuitem"
            data-testid="team-rss-link"
            className={`hi-hub-more-item ${focusRing}`}
          >
            RSS feed
          </a>
          <button type="button" role="menuitem" className={`hi-hub-more-item ${focusRing}`} onClick={() => void runShare("reddit")}>
            {redditLabel}
          </button>
          <button type="button" role="menuitem" className={`hi-hub-more-item ${focusRing}`} onClick={() => void runShare("x")}>
            Copy for X
          </button>
          <button type="button" role="menuitem" className={`hi-hub-more-item ${focusRing}`} onClick={() => void runShare("png")}>
            Download PNG
          </button>
        </div>
      ) : null}
      {note ? (
        <span role="status" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
          {note}
        </span>
      ) : null}
    </div>
  );
}

export function TeamHubActionBar({
  abbr,
  fullName,
  sharePayload,
  redditLabel = "Copy Reddit team snapshot",
  compact = false,
}: {
  abbr: string;
  fullName: string;
  sharePayload: ShareKitPayload;
  redditLabel?: string;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <div data-testid="team-hub-action-bar" className="hi-hub-action-compact">
        <TeamFollowButton abbr={abbr} compact />
        <span style={{ marginLeft: "auto" }}>
          <TeamHubMoreMenu abbr={abbr} fullName={fullName} sharePayload={sharePayload} redditLabel={redditLabel} />
        </span>
      </div>
    );
  }

  return (
    <div
      data-testid="team-hub-action-bar"
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: 10,
        alignItems: "center",
        padding: "14px 28px",
        minWidth: 0,
      }}
    >
      <TeamFollowButton abbr={abbr} />
      <TeamCalendarLinks abbr={abbr} />
      <ShareKit payload={sharePayload} heading={`Share ${fullName}`} redditLabel={redditLabel} variant="menu" />
      <a href="/tools/compare" className={focusRing} style={hubActionButton}>
        Season compare
      </a>
      <span style={{ flex: 1 }} />
      <TeamRssLink abbr={abbr} fullName={fullName} />
    </div>
  );
}

export function TeamHubHeader({
  abbr,
  fullName,
  conferenceLabel,
  placeLabel,
  updatedLabel,
  sourceLabel,
  record,
  streak,
  last10,
  home,
  away,
  gb,
  sharePayload,
  upcoming,
  scheduleStatus,
  compact = false,
  onFullSchedule,
}: {
  abbr: string;
  fullName: string;
  conferenceLabel: string;
  placeLabel?: string;
  updatedLabel?: string;
  sourceLabel?: string;
  record?: string;
  streak?: string;
  last10?: string;
  home?: string;
  away?: string;
  gb?: string;
  sharePayload: ShareKitPayload;
  upcoming: readonly TeamUpcomingGame[];
  scheduleStatus: FeedStatus;
  compact?: boolean;
  onFullSchedule?: () => void;
}) {
  const stats = [
    ["Record", record || "—", false],
    ["Streak", streak || "—", Boolean(streak?.startsWith("L"))],
    ["Last 10", last10 || "—", false],
    ["Home", home || "—", false],
    ["Away", away || "—", false],
    ["GB", gb || "—", false],
  ] as const;

  return (
    <div
      data-testid="team-hub-header"
      style={{
        background: surface,
        border: `1px solid ${line}`,
        borderRadius: compact ? 14 : 16,
        overflow: "visible",
        minWidth: 0,
        position: "relative",
        zIndex: 2,
      }}
    >
      <div
        style={{
          display: "flex",
          gap: compact ? 14 : 24,
          alignItems: compact ? "flex-start" : "center",
          padding: compact ? "12px 14px" : "24px 28px 20px",
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            width: compact ? 56 : 72,
            height: compact ? 56 : 72,
            flex: `0 0 ${compact ? 56 : 72}px`,
            borderRadius: 6,
            border: `1px solid ${line}`,
            background: "#EFECE4",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <TeamLogo team={abbr} size={compact ? 36 : 48} />
        </div>
        <div style={{ minWidth: 0, flex: "1 1 180px" }}>
          <p
            style={{
              margin: 0,
              fontSize: 12,
              lineHeight: "16px",
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: brand,
            }}
          >
            Team profile
          </p>
          <h1
            style={{
              margin: "4px 0 0",
              fontFamily: display,
              fontSize: compact ? 26 : 40,
              lineHeight: compact ? "30px" : "46px",
              fontWeight: 700,
              color: ink,
              overflowWrap: "break-word",
            }}
          >
            {fullName}
          </h1>
          <p style={{ margin: "4px 0 0", fontSize: compact ? 13 : 14, lineHeight: "20px", color: muted }}>
            {[conferenceLabel, placeLabel, updatedLabel].filter(Boolean).join(" · ")}
          </p>
          {sourceLabel ? (
            <p
              data-testid={compact ? "mobile-team-record-source" : "team-record-source"}
              style={{ margin: "4px 0 0", fontSize: 13, lineHeight: "18px", color: muted }}
            >
              {sourceLabel}
            </p>
          ) : null}
        </div>
        {!compact ? (
          <dl
            data-testid="team-hub-stats"
            style={{ display: "flex", gap: 28, margin: 0, flexWrap: "wrap" }}
          >
            {stats.map(([label, value, losing]) => (
              <div key={label}>
                <dd
                  className="mono-data"
                  data-testid={label === "Record" ? "team-header-record" : undefined}
                  style={{ margin: 0, fontSize: 20, fontWeight: 650, color: losing ? brand : ink }}
                >
                  {value}
                </dd>
                <dt
                  style={{
                    margin: "2px 0 0",
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.08em",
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
      </div>
      {compact ? (
        <dl
          data-testid="mobile-team-splits"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            margin: 0,
            padding: "0 14px 10px",
          }}
        >
          {stats.map(([label, value, losing], index) => (
            <div
              key={label}
              style={{
                padding: "8px 4px",
                minWidth: 0,
                borderTop: index >= 3 ? `1px solid ${hairline}` : undefined,
              }}
            >
              <dd
                className="mono-data"
                data-testid={label === "Home" ? "mobile-team-home" : label === "Away" ? "mobile-team-away" : undefined}
                style={{ margin: 0, fontSize: 18, fontWeight: 700, color: losing ? brand : ink }}
              >
                {value}
              </dd>
              <dt
                style={{
                  margin: "2px 0 0",
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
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
      {compact ? (
        <>
          <div style={{ height: 1, background: hairline }} />
          <TeamNextEightStrip
            abbr={abbr}
            upcoming={upcoming}
            scheduleStatus={scheduleStatus}
            compact={compact}
            onFullSchedule={onFullSchedule}
          />
          <div style={{ height: 1, background: hairline }} />
          <TeamHubActionBar abbr={abbr} fullName={fullName} sharePayload={sharePayload} compact={compact} />
        </>
      ) : (
        <>
          <div style={{ height: 1, background: hairline }} />
          <TeamHubActionBar abbr={abbr} fullName={fullName} sharePayload={sharePayload} compact={compact} />
          <div style={{ height: 1, background: hairline }} />
          <TeamNextEightStrip
            abbr={abbr}
            upcoming={upcoming}
            scheduleStatus={scheduleStatus}
            compact={compact}
            onFullSchedule={onFullSchedule}
          />
        </>
      )}
    </div>
  );
}

export interface TeamHubRecordStrip {
  record: string;
  streak: string;
  last10: string;
  homeRecord: string;
  awayRecord: string;
}

export function TeamHubBoard({
  abbr,
  upcoming,
  recent,
  scheduleStatus,
  resultsStatus,
  compact = false,
  record = null,
  sourceLabel = "",
}: {
  abbr: string;
  upcoming: readonly TeamUpcomingGame[];
  recent: readonly TeamRecentResult[];
  scheduleStatus: FeedStatus;
  resultsStatus: FeedStatus;
  compact?: boolean;
  record?: TeamHubRecordStrip | null;
  sourceLabel?: string;
}) {
  return (
    <div
      data-testid="team-hub-board"
      style={{
        display: "grid",
        gap: compact ? 18 : 22,
        minWidth: 0,
        padding: compact ? 0 : "4px 4px 0",
      }}
    >
      {record ? (
        <section aria-labelledby={`${abbr}-record-heading`} data-testid="team-hub-record">
          <h2
            id={`${abbr}-record-heading`}
            style={{
              margin: 0,
              paddingBottom: 10,
              borderBottom: `1px solid ${ink}`,
              fontFamily: display,
              fontSize: compact ? 22 : 24,
              lineHeight: "28px",
              fontWeight: 650,
              color: ink,
            }}
          >
            Season record
          </h2>
          {sourceLabel ? (
            <p
              data-testid="team-hub-record-source"
              style={{ margin: "10px 0 0", fontSize: 13, lineHeight: "18px", color: muted }}
            >
              {sourceLabel}
            </p>
          ) : null}
          <dl
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
              margin: "12px 0 0",
              borderTop: `1px solid ${hairline}`,
              borderBottom: `1px solid ${hairline}`,
            }}
          >
            {(
              [
                ["Record", record.record],
                ["Streak", record.streak || "—"],
                ["Last 10", record.last10 || "—"],
                ["Home", record.homeRecord || "—"],
                ["Away", record.awayRecord || "—"],
              ] as const
            ).map(([label, value]) => (
              <div key={label} style={{ padding: "10px 2px", textAlign: "center", minWidth: 0 }}>
                <dd
                  className="mono-data"
                  style={{
                    margin: 0,
                    fontSize: compact ? 18 : 20,
                    lineHeight: "24px",
                    fontWeight: 700,
                    color: ink,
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
        </section>
      ) : null}
      <section aria-labelledby={`${abbr}-upcoming-heading`}>
        <h2
          id={`${abbr}-upcoming-heading`}
          style={{
            margin: 0,
            paddingBottom: 10,
            borderBottom: `1px solid ${ink}`,
            fontFamily: display,
            fontSize: compact ? 22 : 24,
            lineHeight: "28px",
            fontWeight: 650,
            color: ink,
          }}
        >
          Upcoming schedule
        </h2>
        {scheduleStatus === "loading" ? (
          <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: "22px", color: muted }}>Loading the remaining slate.</p>
        ) : null}
        {scheduleStatus === "error" ? (
          <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: "22px", color: muted }}>
            The remaining schedule is unavailable right now.
          </p>
        ) : null}
        {scheduleStatus === "ready" && upcoming.length === 0 ? (
          <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: "22px", color: muted }}>
            No remaining games are on the ESPN slate for {abbr}.
          </p>
        ) : null}
        {scheduleStatus === "ready" && upcoming.length > 0 ? (
          <ol style={{ listStyle: "none", margin: "4px 0 0", padding: 0 }}>
            {upcoming.map((game) => {
              const href = getGameCenterById(game.id) ? `/game/${game.id}` : null;
              const body = (
                <>
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: "block", fontWeight: 650, fontSize: 15, lineHeight: "20px" }}>
                      {formatHomeAway(game.home, game.opponent)}
                    </span>
                    <span style={{ display: "block", marginTop: 2, fontSize: 13, lineHeight: "18px", color: muted }}>
                      {formatTipDate(game.date)}
                    </span>
                  </span>
                  <span style={{ fontSize: 13, lineHeight: "18px", color: game.backToBack ? brand : muted, textAlign: "right", whiteSpace: "nowrap" }}>
                    {formatRestOutlook(game.restDays)}
                  </span>
                  <span aria-hidden style={{ color: muted }}>
                    {href ? "›" : ""}
                  </span>
                </>
              );
              return (
                <li key={game.id}>
                  {href ? (
                    <a href={href} className={focusRing} style={rowStyle} data-testid="team-upcoming-game">
                      {body}
                    </a>
                  ) : (
                    <div style={rowStyle} data-testid="team-upcoming-game">
                      {body}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        ) : null}
      </section>

      <section aria-labelledby={`${abbr}-results-heading`}>
        <h2
          id={`${abbr}-results-heading`}
          style={{
            margin: 0,
            paddingBottom: 10,
            borderBottom: `1px solid ${ink}`,
            fontFamily: display,
            fontSize: compact ? 22 : 24,
            lineHeight: "28px",
            fontWeight: 650,
            color: ink,
          }}
        >
          Recent results
        </h2>
        {resultsStatus === "loading" ? (
          <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: "22px", color: muted }}>Loading decided games.</p>
        ) : null}
        {resultsStatus === "error" ? (
          <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: "22px", color: muted }}>
            Recent results are unavailable right now.
          </p>
        ) : null}
        {resultsStatus === "ready" && recent.length === 0 ? (
          <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: "22px", color: muted }}>
            No decided games are on file for {abbr}.
          </p>
        ) : null}
        {resultsStatus === "ready" && recent.length > 0 ? (
          <ol style={{ listStyle: "none", margin: "4px 0 0", padding: 0 }}>
            {recent.map((game) => (
              <li
                key={`${game.date}-${game.opponent}`}
                data-testid="team-recent-result"
                style={rowStyle}
              >
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: "block", fontWeight: 650, fontSize: 15, lineHeight: "20px" }}>
                    {formatHomeAway(game.home, game.opponent)}
                  </span>
                  <span style={{ display: "block", marginTop: 2, fontSize: 13, lineHeight: "18px", color: muted }}>
                    {formatTipDate(game.date)}
                  </span>
                </span>
                <span className="mono-data" style={{ fontSize: 14, color: ink }}>
                  {game.teamScore}-{game.oppScore}
                </span>
                <span
                  style={{
                    minWidth: 28,
                    textAlign: "right",
                    fontWeight: 800,
                    color: game.win ? "var(--hi-success,#1B7A45)" : "var(--hi-danger,#9B2C2C)",
                  }}
                >
                  {game.win ? "W" : "L"}
                </span>
              </li>
            ))}
          </ol>
        ) : null}
      </section>
    </div>
  );
}

export function TeamRssLink({ abbr, fullName }: { abbr: string; fullName: string }) {
  return (
    <a
      href={`/team/${abbr.toLowerCase()}/feed.xml`}
      data-testid="team-rss-link"
      className={focusRing}
      aria-label={`RSS for ${fullName}`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        minHeight: 44,
        color: brand,
        fontSize: 14,
        fontWeight: 650,
        textDecoration: "none",
      }}
    >
      RSS feed
    </a>
  );
}

const calendarActionStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: 44,
  minWidth: 44,
  padding: "0 14px",
  border: `1px solid ${line}`,
  borderRadius: 999,
  background: surface,
  color: ink,
  fontSize: 13,
  fontWeight: 650,
  textDecoration: "none",
  whiteSpace: "nowrap",
};

export function teamCalendarHttpsUrl(abbr: string): string {
  return `https://hoopsintel.net/team/${abbr.toLowerCase()}/schedule.ics`;
}

export function teamCalendarWebcalUrl(abbr: string): string {
  return `webcal://hoopsintel.net/team/${abbr.toLowerCase()}/schedule.ics`;
}

export function TeamCalendarLinks({ abbr, compact = false }: { abbr: string; compact?: boolean }) {
  const slug = abbr.toLowerCase();
  return (
    <div
      data-testid="team-calendar-links"
      style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", flex: compact ? "1 1 auto" : undefined }}
    >
      <a
        href={teamCalendarWebcalUrl(abbr)}
        data-testid="team-calendar-subscribe"
        className={focusRing}
        style={calendarActionStyle}
      >
        Subscribe .ics
      </a>
      <a
        href={teamCalendarHttpsUrl(abbr)}
        download={`${slug}-schedule.ics`}
        data-testid="team-calendar-download"
        className={focusRing}
        style={calendarActionStyle}
      >
        Download .ics
      </a>
    </div>
  );
}

export function TeamFollowLinks({ abbr, fullName }: { abbr: string; fullName: string }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
      <TeamRssLink abbr={abbr} fullName={fullName} />
      <TeamCalendarLinks abbr={abbr} />
    </div>
  );
}

export const teamHubSurface: CSSProperties = {
  background: surface,
  border: `1px solid ${line}`,
  borderRadius: 16,
  padding: 16,
  backgroundColor: paper,
};

export function PlayerHubHeader({
  name,
  slug,
  kicker,
  teamLine,
  teamCode,
  availability,
  season,
  showCompare,
  showTeamHub,
  healthHref,
  sharePayload,
  compact = false,
}: {
  name: string;
  slug: string;
  kicker: string;
  teamLine: string;
  teamCode?: string;
  availability: PlayerAvailability | null;
  season: SeasonStatLine | null;
  showCompare: boolean;
  showTeamHub: boolean;
  healthHref: string;
  sharePayload: ShareKitPayload;
  compact?: boolean;
}) {
  const stats = [
    ["PPG", season?.pts ?? null],
    ["RPG", season?.reb ?? null],
    ["APG", season?.ast ?? null],
  ] as const;

  return (
    <div
      data-testid="player-hub-header"
      style={{
        background: surface,
        border: `1px solid ${line}`,
        borderRadius: compact ? 14 : 16,
        minWidth: 0,
        overflow: "visible",
        position: "relative",
        zIndex: 2,
      }}
    >
      <div
        style={{
          display: "flex",
          gap: compact ? 14 : 24,
          alignItems: compact ? "flex-start" : "center",
          padding: compact ? 16 : "24px 28px 20px",
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            width: compact ? 56 : 72,
            height: compact ? 56 : 72,
            flex: `0 0 ${compact ? 56 : 72}px`,
            borderRadius: 6,
            overflow: "hidden",
            border: `1px solid ${line}`,
            background: "#EFECE4",
          }}
        >
          <PlayerAvatar name={name} team={teamCode} size={compact ? 56 : 72} />
        </div>
        <div style={{ minWidth: 0, flex: "1 1 180px" }}>
          <p
            style={{
              margin: 0,
              fontSize: 12,
              lineHeight: "16px",
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: brand,
            }}
          >
            {kicker}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, marginTop: 4 }}>
            <h1
              style={{
                margin: 0,
                fontFamily: display,
                fontSize: compact ? 26 : 40,
                lineHeight: compact ? "30px" : "46px",
                fontWeight: 700,
                color: ink,
                overflowWrap: "break-word",
              }}
            >
              {name}
            </h1>
            {availability?.kind === "listed" ? (
              <span data-testid={compact ? undefined : "player-injury-badge"}>
                <InjuryChip status={availability.label} />
              </span>
            ) : null}
            {availability?.kind === "clear" ? (
              <span data-testid={compact ? undefined : "player-availability-clear"}>
                <StatusPill tone="success">{availability.label}</StatusPill>
              </span>
            ) : null}
          </div>
          <p style={{ margin: "6px 0 0", fontSize: compact ? 13 : 14, lineHeight: "20px", color: muted }}>
            {teamLine.replace(/(\d{4})-(\d{2})-(\d{2})/g, "$1\u2011$2\u2011$3")}
          </p>
        </div>
        {!compact ? (
          <dl data-testid="player-hub-season-line" style={{ display: "flex", gap: 28, margin: 0 }}>
            {stats.map(([label, value]) => (
              <div key={label}>
                <dd className="mono-data" style={{ margin: 0, fontSize: 20, fontWeight: 650, color: ink }}>
                  {formatStat(value, "average")}
                </dd>
                <dt
                  style={{
                    margin: "2px 0 0",
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: muted,
                  }}
                >
                  {label} · season
                </dt>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
      {compact ? (
        <dl
          data-testid="player-hub-season-line"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            margin: 0,
            padding: "0 16px 12px",
          }}
        >
          {stats.map(([label, value]) => (
            <div key={label} style={{ minWidth: 0, padding: "8px 4px" }}>
              <dd className="mono-data" style={{ margin: 0, fontSize: 18, fontWeight: 700, color: ink }}>
                {formatStat(value, "average")}
              </dd>
              <dt
                style={{
                  margin: "2px 0 0",
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: muted,
                }}
              >
                {label} · season
              </dt>
            </div>
          ))}
        </dl>
      ) : null}
      <div style={{ height: 1, background: hairline }} />
      <div
        data-testid="player-hub-action-bar"
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: compact ? 8 : 10,
          alignItems: "center",
          padding: compact ? 12 : "14px 28px",
        }}
      >
        {showCompare ? (
          <a
            href={`/tools/compare?a=${encodeURIComponent(slug)}`}
            data-testid={compact ? "player-compare-cta-phone" : "player-compare-cta"}
            className={focusRing}
            aria-label={`Compare ${name}`}
            style={{ ...hubPrimaryButton, flex: compact ? "1 1 auto" : undefined }}
          >
            {compact ? "Compare" : `Compare ${name}`}
          </a>
        ) : null}
        <ShareKit payload={sharePayload} heading={`Share ${name}`} redditLabel="Copy Reddit player card" variant="menu" />
        {showTeamHub && teamCode ? (
          <a
            href={`/team/${teamCode.toLowerCase()}`}
            className={focusRing}
            style={{ ...hubActionButton, flex: compact ? "1 1 auto" : undefined }}
          >
            {compact ? `Team · ${teamCode}` : `Team hub · ${teamCode}`}
          </a>
        ) : null}
        <a href={healthHref} className={focusRing} style={{ ...hubActionButton, flex: compact ? "1 1 auto" : undefined }}>
          Player health
        </a>
        {availability && !compact ? (
          <>
            <span style={{ flex: 1 }} />
            <span data-testid="player-availability-as-of" style={{ fontSize: 13, color: muted }}>
              Availability as of {availability.asOf}
              {availability.source === "morning-wire" ? " · Morning wire" : ""}
            </span>
          </>
        ) : null}
      </div>
    </div>
  );
}
