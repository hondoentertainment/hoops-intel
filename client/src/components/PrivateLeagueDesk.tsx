import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { PickWinLoss } from "../lib/pickEmEngagement";
import {
  activeLeague,
  addSlip,
  createLeague,
  decodeInvite,
  encodeInvite,
  encodeSlip,
  formatSeasonRecord,
  inviteCodeFromSearch,
  inviteLink,
  inviteShareText,
  joinLeague,
  leaveLeague,
  loadLeagueBook,
  rankLeagueMembers,
  refreshSelf,
  removeFriend,
  saveLeagueBook,
  seasonAccuracy,
  selectLeague,
  slipShareText,
  updateBookLeague,
  type LeagueBook,
} from "../lib/privateLeague";

const ink = "var(--hi-text,#14120B)";
const muted = "var(--hi-muted,#686359)";
const hairline = "var(--hi-hairline,#E4E0D6)";
const border = "var(--hi-control-border,#827C70)";
const display = "var(--hi-font-display)";
const brand = "var(--hi-brand,#C8102E)";
const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

function copyText(value: string): Promise<void> {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(value);
  return Promise.reject(new Error("clipboard"));
}

export default function PrivateLeagueDesk({
  record,
  asOf,
}: {
  record: PickWinLoss;
  asOf: string;
}) {
  const [book, setBook] = useState<LeagueBook>(() => loadLeagueBook());
  const [leagueName, setLeagueName] = useState("");
  const [youName, setYouName] = useState("");
  const [inviteDraft, setInviteDraft] = useState("");
  const [slipDraft, setSlipDraft] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const season: PickWinLoss = record;
  const league = activeLeague(book);
  const pendingCode = useMemo(() => {
    if (typeof window === "undefined") return null;
    return inviteCodeFromSearch(window.location.search);
  }, []);
  const pendingInvite = pendingCode ? decodeInvite(pendingCode) : null;

  useEffect(() => {
    setBook((prev) => {
      const next = refreshSelf(prev, season, asOf);
      if (next === prev) return prev;
      saveLeagueBook(next);
      return next;
    });
  }, [season.wins, season.losses, season.streak, season.source, asOf]);

  useEffect(() => {
    if (!pendingCode) return;
    const invite = decodeInvite(pendingCode);
    if (!invite) return;
    setInviteDraft(pendingCode);
    setBook((prev) => {
      if (!prev.leagues.some((item) => item.id === invite.id)) return prev;
      const next = selectLeague(prev, invite.id);
      if (next === prev) return prev;
      saveLeagueBook(next);
      return next;
    });
  }, [pendingCode]);

  function commit(next: LeagueBook) {
    saveLeagueBook(next);
    setBook(next);
  }

  function flash(message: string) {
    setError(null);
    setNotice(message);
  }

  function fail(message: string) {
    setNotice(null);
    setError(message);
  }

  function onStart() {
    const result = createLeague(book, { leagueName, youName, record: season, asOf });
    if (result.error || result.book === book) {
      fail(result.error ?? "Could not start that league.");
      return;
    }
    commit(result.book);
    setLeagueName("");
    flash("League saved on this device.");
  }

  function onJoin() {
    const result = joinLeague(book, inviteDraft, youName, season, asOf);
    if (result.error) {
      fail(result.error);
      return;
    }
    commit(result.book);
    flash("League opened on this device. Paste a friend’s slip to add their record.");
  }

  async function onCopyInvite() {
    if (!league) return;
    const code = encodeInvite({ id: league.id, name: league.name });
    const origin = typeof window !== "undefined" ? window.location.origin : "https://hoopsintel.net";
    const text = inviteShareText(league.name, inviteLink(code, origin));
    try {
      await copyText(text);
      flash("Invite copied.");
    } catch {
      fail("Copy failed. Select the invite and copy it yourself.");
    }
  }

  async function onCopySlip() {
    if (!league) return;
    const self = league.members.find((member) => member.self);
    if (!self) return;
    const code = encodeSlip(self);
    try {
      await copyText(slipShareText(self, code));
      flash("Your slip copied. Send it to the league.");
    } catch {
      fail("Copy failed. Select the slip and copy it yourself.");
    }
  }

  function onAddSlip() {
    if (!league) return;
    const result = addSlip(league, slipDraft);
    if (result.error) {
      fail(result.error);
      return;
    }
    commit(updateBookLeague(book, result.league));
    setSlipDraft("");
    flash("Slip added to this device’s board.");
  }

  function onRemove(name: string) {
    if (!league) return;
    commit(updateBookLeague(book, removeFriend(league, name)));
    flash(`${name} removed from this device.`);
  }

  function onLeave() {
    if (!league) return;
    commit(leaveLeague(book, league.id));
    flash("League removed from this device.");
  }

  const ranked = league ? rankLeagueMembers(league.members) : [];
  const friends = league ? league.members.filter((member) => !member.self).length : 0;
  const sourceLine = season.source === "server"
    ? "Your row is the signed-in season record."
    : "Your row is this device’s settled picks.";

  return (
    <section
      id="friends-league"
      data-testid="friends-league"
      aria-labelledby="friends-league-title"
      style={{ marginTop: 28, padding: "0 16px 8px" }}
    >
      <p style={{ margin: 0, fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: brand }}>
        Friends
      </p>
      <h2
        id="friends-league-title"
        style={{ margin: "6px 0 0", fontFamily: display, fontSize: 28, lineHeight: "32px", fontWeight: 650, color: ink }}
      >
        {league ? league.name : "Private league"}
      </h2>
      <p style={{ margin: "8px 0 0", maxWidth: 40 * 16, fontSize: 15, lineHeight: "22px", color: muted }}>
        For fun. Straight-up winners only. This board stays on this device: copy an invite, then paste each friend’s slip.
        Hoops Intel keeps a public season board for signed-in picks. There is no friends-league table, so nothing here syncs.
      </p>

      {book.leagues.length > 1 && (
        <label style={{ display: "block", marginTop: 16, fontSize: 14, color: ink }}>
          League on this device
          <select
            className={focusRing}
            value={book.activeId ?? ""}
            onChange={(event) => commit(selectLeague(book, event.target.value))}
            style={{
              display: "block",
              width: "100%",
              maxWidth: 420,
              marginTop: 6,
              minHeight: 44,
              padding: "0 12px",
              borderRadius: 12,
              border: `1px solid ${border}`,
              background: "var(--hi-surface,#fff)",
              color: ink,
              fontSize: 16,
            }}
          >
            {book.leagues.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </label>
      )}

      {!league ? (
        <>
          <form
            style={{ marginTop: 16, display: "grid", gap: 12, maxWidth: 420 }}
            onSubmit={(event) => {
              event.preventDefault();
              onStart();
            }}
          >
            <label style={{ display: "grid", gap: 6, fontSize: 14, color: ink }}>
              League name
              <input
                className={focusRing}
                value={leagueName}
                onChange={(event) => setLeagueName(event.target.value)}
                maxLength={40}
                style={fieldStyle}
              />
            </label>
            <label style={{ display: "grid", gap: 6, fontSize: 14, color: ink }}>
              Your name
              <input
                className={focusRing}
                value={youName}
                onChange={(event) => setYouName(event.target.value)}
                maxLength={24}
                autoComplete="nickname"
                style={fieldStyle}
              />
            </label>
            <button type="submit" className={focusRing} style={primaryButton}>
              Start league
            </button>
          </form>
          <form
            style={{ marginTop: 16, display: "grid", gap: 12, maxWidth: 420 }}
            onSubmit={(event) => {
              event.preventDefault();
              onJoin();
            }}
          >
            <label style={{ display: "grid", gap: 6, fontSize: 14, color: ink }}>
              {pendingInvite ? `Invite for ${pendingInvite.name}` : "Invite code"}
              <input
                className={focusRing}
                value={inviteDraft}
                onChange={(event) => setInviteDraft(event.target.value)}
                spellCheck={false}
                style={fieldStyle}
              />
            </label>
            <p style={{ margin: 0, fontSize: 13, lineHeight: "18px", color: muted }}>
              Your name above is used when you join.
            </p>
            <button type="submit" className={focusRing} style={secondaryButton}>
              Join with invite
            </button>
          </form>
        </>
      ) : (
        <details
          open={Boolean(pendingInvite && !book.leagues.some((item) => item.id === pendingInvite.id))}
          style={{ marginTop: 16, maxWidth: 420 }}
        >
          <summary className={focusRing} style={{ minHeight: 44, display: "flex", alignItems: "center", color: ink, fontSize: 15, fontWeight: 700, cursor: "pointer" }}>
            Join a different invite
          </summary>
          <form
            style={{ display: "grid", gap: 12, marginTop: 8 }}
            onSubmit={(event) => {
              event.preventDefault();
              onJoin();
            }}
          >
            <label style={{ display: "grid", gap: 6, fontSize: 14, color: ink }}>
              Invite code
              <input
                className={focusRing}
                value={inviteDraft}
                onChange={(event) => setInviteDraft(event.target.value)}
                spellCheck={false}
                style={fieldStyle}
              />
            </label>
            <label style={{ display: "grid", gap: 6, fontSize: 14, color: ink }}>
              Your name on that league
              <input
                className={focusRing}
                value={youName}
                onChange={(event) => setYouName(event.target.value)}
                maxLength={24}
                style={fieldStyle}
              />
            </label>
            <button type="submit" className={focusRing} style={secondaryButton}>
              Join with invite
            </button>
          </form>
        </details>
      )}

      {league ? (
        <div style={{ marginTop: 20 }}>
          <p style={{ margin: 0, fontSize: 14, lineHeight: "20px", color: muted }}>{sourceLine}</p>
          {friends === 0 ? (
            <p
              data-testid="friends-league-empty"
              style={{
                margin: "12px 0 0",
                padding: 16,
                borderRadius: 14,
                border: `1px solid ${hairline}`,
                background: "var(--hi-surface,#fff)",
                fontSize: 15,
                lineHeight: "22px",
                color: ink,
              }}
            >
              Just you so far. Copy the invite, then paste a friend’s slip when they send one. Unsettled rows stay at 0–0.
            </p>
          ) : null}
          <ol style={{ listStyle: "none", margin: "12px 0 0", padding: 0, maxWidth: 640 }}>
            {ranked.map((member, index) => {
              const accuracy = seasonAccuracy(member.wins, member.losses);
              return (
                <li
                  key={`${member.self ? "self" : "friend"}-${member.name}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    minHeight: 44,
                    borderBottom: `1px solid ${hairline}`,
                  }}
                >
                  <span style={{ width: 24, fontFamily: display, fontWeight: 650, color: ink }}>{index + 1}</span>
                  <span style={{ flex: 1, minWidth: 0, color: ink, fontSize: 15 }}>
                    {member.name}
                    {member.self ? <span style={{ color: muted }}> · You</span> : null}
                  </span>
                  <span style={{ color: ink, fontVariantNumeric: "tabular-nums", fontSize: 14 }}>
                    {formatSeasonRecord(member.wins, member.losses)}
                  </span>
                  <span style={{ width: 52, textAlign: "right", color: muted, fontSize: 14 }}>
                    {accuracy === null ? "—" : `${accuracy}%`}
                  </span>
                  {!member.self ? (
                    <button
                      type="button"
                      className={focusRing}
                      aria-label={`Remove ${member.name}`}
                      onClick={() => onRemove(member.name)}
                      style={{ ...textButton, color: brand }}
                    >
                      Remove
                    </button>
                  ) : (
                    <span style={{ width: 44 }} />
                  )}
                </li>
              );
            })}
          </ol>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
            <button type="button" className={focusRing} onClick={onCopyInvite} style={primaryButton}>
              Copy invite
            </button>
            <button type="button" className={focusRing} onClick={onCopySlip} style={secondaryButton}>
              Copy my slip
            </button>
          </div>

          <form
            style={{ marginTop: 16, display: "grid", gap: 8, maxWidth: 640 }}
            onSubmit={(event) => {
              event.preventDefault();
              onAddSlip();
            }}
          >
            <label htmlFor="friend-slip" style={{ fontSize: 14, color: ink }}>
              Friend slip
            </label>
            <textarea
              id="friend-slip"
              className={focusRing}
              value={slipDraft}
              onChange={(event) => setSlipDraft(event.target.value)}
              rows={3}
              spellCheck={false}
              style={{
                ...fieldStyle,
                minHeight: 88,
                padding: 12,
                resize: "vertical",
              }}
            />
            <button type="submit" className={focusRing} style={secondaryButton}>
              Add to board
            </button>
          </form>

          <button type="button" className={focusRing} onClick={onLeave} style={{ ...textButton, marginTop: 8, color: muted }}>
            Remove league from this device
          </button>
        </div>
      ) : null}

      {notice ? (
        <p role="status" style={{ margin: "12px 0 0", fontSize: 14, color: ink }}>{notice}</p>
      ) : null}
      {error ? (
        <p role="alert" style={{ margin: "12px 0 0", fontSize: 14, color: brand }}>{error}</p>
      ) : null}
    </section>
  );
}

const fieldStyle: CSSProperties = {
  minHeight: 44,
  width: "100%",
  padding: "0 12px",
  borderRadius: 12,
  border: "1px solid var(--hi-control-border,#827C70)",
  background: "var(--hi-surface,#fff)",
  color: "var(--hi-text,#14120B)",
  fontSize: 16,
};

const primaryButton: CSSProperties = {
  minHeight: 44,
  padding: "0 16px",
  borderRadius: 999,
  border: "1px solid var(--hi-brand,#C8102E)",
  background: "var(--hi-brand,#C8102E)",
  color: "#fff",
  fontSize: 15,
  fontWeight: 700,
};

const secondaryButton: CSSProperties = {
  minHeight: 44,
  padding: "0 16px",
  borderRadius: 999,
  border: "1px solid var(--hi-control-border,#827C70)",
  background: "var(--hi-surface,#fff)",
  color: "var(--hi-text,#14120B)",
  fontSize: 15,
  fontWeight: 700,
  justifySelf: "start",
};

const textButton: CSSProperties = {
  minHeight: 44,
  minWidth: 44,
  padding: "0 4px",
  border: 0,
  background: "transparent",
  fontSize: 14,
  fontWeight: 700,
};
