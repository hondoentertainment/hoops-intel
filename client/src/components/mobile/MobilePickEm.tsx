import { useEffect, useState, type ReactNode } from "react";
import { DeskRecordBadge } from "../DeskRecordBadge";
import PickEmWidget, { type GamePreview } from "../PickEm";
import { fetchPickLeaderboard, truncateLeaderboardUserId, type PickLeaderboardRow } from "../../lib/pickLeaderboard";
import { straightUpSide } from "../../lib/deskRecordBadge";
import { phoneDeskPickLine, phoneSlateCount } from "../../lib/mobileDesk";
import type { PickWinLoss } from "../../lib/pickEmEngagement";

const paper = "var(--hi-bg-page,#F6F4EF)";
const ink = "var(--hi-text,#14120B)";
const muted = "var(--hi-muted,#686359)";
const hairline = "var(--hi-hairline,#E4E0D6)";
const display = "var(--hi-font-display)";
const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

function SectionHead({ title, aside }: { title: string; aside?: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        justifyContent: "space-between",
        gap: 12,
        marginTop: 22,
        paddingBottom: 10,
        borderBottom: `1px solid ${ink}`,
      }}
    >
      <h2 style={{ margin: 0, fontFamily: display, fontSize: 22, lineHeight: "26px", fontWeight: 650, color: ink }}>
        {title}
      </h2>
      {aside ? <p style={{ margin: 0, fontSize: 13, lineHeight: "18px", color: muted, textAlign: "right" }}>{aside}</p> : null}
    </div>
  );
}

function SeasonLeaders() {
  const [rows, setRows] = useState<PickLeaderboardRow[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchPickLeaderboard(5)
      .then((next) => {
        if (!cancelled) setRows(next.filter((row) => row.total_settled > 0));
      })
      .catch(() => {
        if (!cancelled) {
          setRows([]);
          setFailed(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section>
      <SectionHead title="Season leaders" />
      {rows === null ? (
        <p role="status" style={{ margin: "12px 0 0", fontSize: 14, color: muted }}>
          Loading season leaders…
        </p>
      ) : rows.length === 0 ? (
        <p
          style={{
            margin: "12px 0 0",
            padding: "16px",
            borderRadius: 14,
            border: `1px solid ${hairline}`,
            background: "var(--hi-surface,#fff)",
            fontSize: 15,
            lineHeight: "22px",
            color: muted,
          }}
        >
          {failed
            ? "Season leaders are unavailable right now."
            : "No settled picks yet — check back after tonight’s games."}
        </p>
      ) : (
        <ol style={{ listStyle: "none", margin: "8px 0 0", padding: 0 }}>
          {rows.map((row, index) => (
            <li
              key={row.user_id}
              style={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                gap: 12,
                minHeight: 44,
                borderBottom: `1px solid ${hairline}`,
                fontSize: 14,
              }}
            >
              <span style={{ color: ink, fontWeight: 650 }}>
                {index + 1}. {truncateLeaderboardUserId(row.user_id)}
              </span>
              <span style={{ color: muted }}>
                {row.accuracy_pct !== null ? `${row.accuracy_pct}%` : "—"} · {row.correct_picks}/{row.total_settled}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default function MobilePickEm({
  games,
  editionDate,
  signedIn,
  onSignIn,
  authEpoch,
  closed,
  closedBody,
  pickStats,
  bracket,
}: {
  games: GamePreview[];
  editionDate: string;
  signedIn: boolean;
  onSignIn: () => void;
  authEpoch: number;
  closed: boolean;
  closedBody: string;
  pickStats: PickWinLoss;
  bracket?: ReactNode;
}) {
  const deskLine = phoneDeskPickLine(games.map((game) => game.prediction));
  const deskCalled = games.some(
    (game) => Boolean(straightUpSide(game.prediction, game.homeTeam, game.awayTeam)) || Boolean(game.featured),
  );
  const record = pickStats.wins + pickStats.losses > 0 ? `${pickStats.wins}–${pickStats.losses}` : "";

  return (
    <div data-testid="mobile-pickem" style={{ background: paper, padding: "8px 16px 24px" }}>
      <header>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <p
            style={{
              margin: 0,
              fontSize: 12,
              lineHeight: "16px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "var(--hi-brand,#C8102E)",
            }}
          >
            Daily Pick ’Em
          </p>
          <span
            style={{
              padding: "4px 8px",
              borderRadius: 999,
              background: "var(--hi-surface-2,#EFEBE2)",
              color: muted,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            For fun
          </span>
        </div>
        <h1
          style={{
            margin: "8px 0 0",
            fontFamily: display,
            fontSize: 32,
            lineHeight: "36px",
            fontWeight: 650,
            letterSpacing: "-0.4px",
            color: ink,
          }}
        >
          {closed ? "Board closed" : "Pick tonight’s winners"}
        </h1>
        <p style={{ margin: "8px 0 0", fontSize: 15, lineHeight: "22px", color: muted }}>
          {closed ? "No games on tonight’s slate." : phoneSlateCount(games.length)}
        </p>
      </header>

      {!signedIn ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginTop: 14,
            padding: "8px 12px",
            borderRadius: 14,
            border: `1px solid ${hairline}`,
            background: "var(--hi-surface,#fff)",
          }}
        >
          <p style={{ margin: 0, flex: 1, minWidth: 0, fontSize: 14, lineHeight: "20px", color: ink }}>
            Picks save on this device. Sign in to keep a season record.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className={focusRing}
            style={{
              flex: "0 0 auto",
              minHeight: 44,
              minWidth: 44,
              padding: "0 4px",
              border: 0,
              background: "transparent",
              color: "var(--hi-brand,#C8102E)",
              fontSize: 15,
              fontWeight: 700,
            }}
          >
            Sign in
          </button>
        </div>
      ) : null}

      {closed ? (
        <div style={{ marginTop: 16 }}>
          <p style={{ margin: 0, fontSize: 15, lineHeight: "22px", color: ink }}>{closedBody}</p>
          {record ? (
            <p style={{ margin: "12px 0 0", fontSize: 14, color: muted }}>Season record {record}</p>
          ) : (
            <p style={{ margin: "12px 0 0", fontSize: 14, color: muted }}>No settled picks yet.</p>
          )}
        </div>
      ) : (
        <div style={{ marginTop: 16 }}>
          <PickEmWidget games={games} editionDate={editionDate} variant="phone" authEpoch={authEpoch}>
            {bracket}
            <section>
              <SectionHead title="You vs. the desk" aside="Settles after games" />
              <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: "22px", color: ink }}>{deskLine}</p>
              {deskCalled ? <DeskRecordBadge /> : null}
            </section>
            <SeasonLeaders />
          </PickEmWidget>
        </div>
      )}
    </div>
  );
}
