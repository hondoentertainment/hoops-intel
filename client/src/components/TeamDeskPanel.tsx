import { useEffect, useMemo, useState } from "react";
import { formatShare, simulatePlayoffPicture, teamsFromStandings } from "../lib/playoffPicture";
import { fetchSeasonSchedule, type SeasonSchedule } from "../lib/seasonSchedule";
import { scheduleDifficulty } from "../lib/scheduleDifficulty";
import {
  buildTeamDeskModel,
  type EditionRecord,
  type FeedStatus,
  type TeamDeskModel,
} from "../lib/teamDesk";
import { peekSsrSchedule, peekSsrStandings, peekSsrTeamResults } from "../lib/ssrLiveData";
import { readTeamResults, type TeamResultsPayload } from "../lib/teamResults";
import { useStandings } from "../lib/useStandings";
import { DeskChart, deskBorder, deskBrand, deskDisplay, deskFocus, deskInk, deskLine, deskMuted, deskSurface } from "./DeskChart";

export function useTeamDesk(input: {
  abbr: string;
  name: string;
  edition: EditionRecord | null;
  injuries: { player: string; status: string; injury: string }[];
  injurySource?: "live" | "morning-wire";
}): TeamDeskModel {
  const abbr = input.abbr;
  const name = input.name;
  const standings = useStandings();
  const seededArc = abbr ? peekSsrTeamResults(abbr) : null;
  const seededSlate = peekSsrSchedule();
  const seededStandingsStamp = peekSsrStandings().data?.fetchedAt ?? 0;
  const [tracked, setTracked] = useState(abbr);
  const [arcStatus, setArcStatus] = useState<FeedStatus>(
    !abbr ? "error" : seededArc?.status === "ready" ? "ready" : seededArc?.status === "error" ? "error" : "loading",
  );
  const [arc, setArc] = useState<TeamResultsPayload | null>(seededArc?.payload ?? null);
  const [slateStatus, setSlateStatus] = useState<FeedStatus | "incomplete">(
    !abbr ? "error" : seededSlate.status === "ready" ? "ready" : seededSlate.status === "error" ? "error" : "loading",
  );
  const [slate, setSlate] = useState<SeasonSchedule | null>(seededSlate.payload);
  const [slateStamp, setSlateStamp] = useState(
    seededSlate.status === "ready" && seededStandingsStamp ? seededStandingsStamp : 0,
  );
  const standingsStamp = standings.data?.fetchedAt ?? 0;

  if (tracked !== abbr) {
    setTracked(abbr);
    const nextArc = abbr ? peekSsrTeamResults(abbr) : null;
    const nextSlate = peekSsrSchedule();
    const canSeedSlate =
      nextSlate.status === "ready" && seededStandingsStamp !== 0 && standingsStamp === seededStandingsStamp;
    setArc(nextArc?.payload ?? null);
    setArcStatus(!abbr ? "error" : nextArc?.status === "ready" ? "ready" : nextArc?.status === "error" ? "error" : "loading");
    setSlate(canSeedSlate ? nextSlate.payload : null);
    setSlateStatus(
      !abbr ? "error" : canSeedSlate ? "ready" : nextSlate.status === "error" ? "error" : "loading",
    );
    setSlateStamp(canSeedSlate ? seededStandingsStamp : 0);
  }

  if (slateStamp !== standingsStamp) {
    setSlateStamp(standingsStamp);
    setSlate(null);
    if (standingsStamp) setSlateStatus(abbr ? "loading" : "error");
  }

  useEffect(() => {
    if (!abbr || !name) return;
    let active = true;
    fetch(`/api/team-results?team=${encodeURIComponent(abbr)}`, { headers: { Accept: "application/json" } })
      .then(async (res) => {
        const data: unknown = await res.json().catch(() => null);
        if (!res.ok) throw new Error("schedule unavailable");
        const parsed = readTeamResults(data);
        if (!parsed || parsed.team !== abbr) throw new Error("schedule unreadable");
        return parsed;
      })
      .then((payload) => {
        if (!active) return;
        setArc(payload);
        setArcStatus("ready");
      })
      .catch(() => {
        if (!active) return;
        setArc((prev) => prev);
        setArcStatus((prev) => (prev === "ready" ? "ready" : "error"));
      });
    return () => {
      active = false;
    };
  }, [abbr, name]);

  useEffect(() => {
    if (!abbr || !name) return;
    if (!standingsStamp) {
      if (!standings.loading) setSlateStatus("error");
      return;
    }
    let active = true;
    // Drop the previous slate before the new one arrives. A fresh standings
    // table already includes games that finished while this tab was hidden.
    // Keep the baked slate only while the board is still the build-time table.
    const keepSeededSlate =
      peekSsrSchedule().status === "ready" &&
      seededStandingsStamp !== 0 &&
      standingsStamp === seededStandingsStamp;
    if (!keepSeededSlate) {
      setSlate(null);
      setSlateStatus("loading");
    }
    fetchSeasonSchedule()
      .then((schedule) => {
        if (!active) return;
        setSlate(schedule);
        setSlateStatus(schedule.complete ? "ready" : "incomplete");
      })
      .catch(() => {
        if (!active) return;
        setSlate(null);
        setSlateStatus("error");
      });
    return () => {
      active = false;
    };
  }, [abbr, name, standingsStamp, standings.loading]);

  const boardStatus: FeedStatus = !abbr ? "error" : standings.loading ? "loading" : standings.data ? "ready" : "error";
  const arcReady = arcStatus === "ready" && arc?.team === abbr;
  const slateReady = slateStatus === "ready" && slate?.complete === true;

  const picture = useMemo(() => {
    if (!slateReady || boardStatus !== "ready" || !standings.data || !slate) return null;
    const teams = teamsFromStandings(standings.data);
    const result = teams ? simulatePlayoffPicture({ teams, games: slate.games, pins: {} }) : null;
    return result ? ([...result.east, ...result.west].find((item) => item.team === abbr) ?? null) : null;
  }, [abbr, boardStatus, slate, slateReady, standings.data]);

  const difficulty = useMemo(() => {
    if (!slateReady || boardStatus !== "ready" || !standings.data || !slate) return null;
    return scheduleDifficulty({
      team: abbr,
      name,
      games: slate.games,
      board: [...standings.data.east, ...standings.data.west],
    });
  }, [abbr, boardStatus, name, slate, slateReady, standings.data]);

  return buildTeamDeskModel({
    name,
    abbr,
    edition: input.edition,
    arcStatus: !abbr ? "error" : arcReady ? "ready" : arcStatus === "error" ? "error" : "loading",
    arcGames: arcReady && arc ? arc.games : [],
    arcSeasonLabel: arcReady && arc ? arc.seasonLabel : null,
    slateStatus: !abbr ? "error" : slateReady ? "ready" : slateStatus,
    boardStatus,
    difficulty,
    picture,
    picturePending: false,
    injuries: input.injuries,
    injurySource: input.injurySource,
  });
}

const heading = {
  margin: 0,
  fontFamily: deskDisplay,
  fontSize: 22,
  lineHeight: "26px",
  fontWeight: 650,
  color: deskInk,
} as const;

function Subhead({ id, children }: { id: string; children: string }) {
  return (
    <h3 id={id} style={{ ...heading, fontSize: 18, lineHeight: "22px", marginTop: 18 }}>
      {children}
    </h3>
  );
}

export function TeamDeskView({ model, testId }: { model: TeamDeskModel; testId: string }) {
  const last = model.arc && model.arc.length > 0 ? model.arc[model.arc.length - 1] : null;
  return (
    <section
      data-testid={testId}
      aria-labelledby={`${testId}-title`}
      style={{
        padding: 16,
        border: `1px solid ${deskBorder}`,
        borderRadius: 12,
        background: deskSurface,
        boxShadow: `inset 0 4px 0 ${deskBrand}`,
      }}
    >
      <h2 id={`${testId}-title`} style={heading}>
        Desk take
      </h2>
      {model.paragraphs.map((paragraph) => (
        <p key={paragraph} style={{ margin: "12px 0 0", fontSize: 16, lineHeight: "24px", color: deskInk }}>
          {paragraph}
        </p>
      ))}

      {model.arc && model.arcSummary ? (
        <div data-testid={`${testId}-arc`}>
          <Subhead id={`${testId}-arc-title`}>Season arc</Subhead>
          <DeskChart
            mode="line"
            points={model.arc.map((point) => ({ axis: point.axis, label: point.label, value: point.value }))}
            reference={null}
            max={1}
            aria={model.arcSummary}
          />
          <p style={{ margin: "8px 0 0", fontSize: 14, lineHeight: "20px", color: deskMuted }}>
            {model.arcSummary}
            {last ? ` Latest mark ${last.wins}-${last.losses}.` : ""}
          </p>
        </div>
      ) : null}
      {model.arcGames.length > 0 ? (
        <details style={{ marginTop: 8 }}>
          <summary className={deskFocus} style={{ minHeight: 44, display: "flex", alignItems: "center", fontWeight: 650, color: deskInk, cursor: "pointer" }}>
            Game by game · {model.arcGames.length}
          </summary>
          <ol style={{ margin: "4px 0 0", padding: 0, listStyle: "none" }}>
            {[...model.arcGames].reverse().map((game) => (
              <li key={game.label} style={{ padding: "8px 0", borderTop: `1px solid ${deskLine}`, fontSize: 14, lineHeight: "20px", color: deskInk }}>
                {game.label}
              </li>
            ))}
          </ol>
        </details>
      ) : null}

      {model.difficulty ? (
        <div data-testid={`${testId}-slate`}>
          <Subhead id={`${testId}-slate-title`}>Remaining slate</Subhead>
          <p style={{ margin: "10px 0 0", fontSize: 16, lineHeight: "24px", color: deskInk }}>{model.difficulty.sentence}</p>
          {model.difficulty.next.length > 0 ? (
            <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none" }}>
              {model.difficulty.next.map((row) => (
                <li key={`${row.date}-${row.where}`} style={{ display: "flex", justifyContent: "space-between", gap: 12, minHeight: 44, alignItems: "center", borderTop: `1px solid ${deskLine}`, fontSize: 14, color: deskInk }}>
                  <span>
                    {row.when} · {row.where}
                  </span>
                  <span className="mono-data" style={{ color: deskMuted }}>
                    {row.record} · {row.zone}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          {model.difficulty.more > 0 ? (
            <p style={{ margin: "8px 0 0", fontSize: 13, lineHeight: "18px", color: deskMuted }}>
              {model.difficulty.more} more game{model.difficulty.more === 1 ? "" : "s"} on the slate.
            </p>
          ) : null}
        </div>
      ) : null}

      {model.picture ? (
        <div data-testid={`${testId}-picture`}>
          <Subhead id={`${testId}-picture-title`}>Playoff picture</Subhead>
          <p style={{ margin: "10px 0 0", fontSize: 16, lineHeight: "24px", color: deskInk }}>{model.picture.sentence}</p>
          <div
            style={{ display: "flex", height: 12, marginTop: 12, overflow: "hidden", borderRadius: 999, background: deskLine }}
            role="img"
            aria-label={`Top six ${formatShare(model.picture.playoff)}, play-in ${formatShare(model.picture.playIn)}, out ${formatShare(model.picture.out)}`}
          >
            <div style={{ width: `${model.picture.playoff * 100}%`, background: deskBrand }} />
            <div style={{ width: `${model.picture.playIn * 100}%`, background: deskMuted }} />
            <div style={{ width: `${model.picture.out * 100}%`, background: deskLine }} />
          </div>
          <a href={model.picture.href} className={deskFocus} style={{ display: "inline-flex", alignItems: "center", minHeight: 44, marginTop: 4, color: deskInk, fontWeight: 650 }}>
            Open the full picture
          </a>
        </div>
      ) : null}

      <div data-testid={`${testId}-injuries`}>
        <Subhead id={`${testId}-injury-title`}>Injury wire</Subhead>
        <p style={{ margin: "10px 0 0", fontSize: 16, lineHeight: "24px", color: deskInk }}>{model.injuries.sentence}</p>
        {model.injuries.rows.length > 0 ? (
          <ul style={{ margin: "4px 0 0", padding: 0, listStyle: "none" }}>
            {model.injuries.rows.map((row) => (
              <li key={`${row.player}-${row.injury}`} style={{ borderTop: `1px solid ${deskLine}` }}>
                <a href={row.href} className={deskFocus} style={{ display: "flex", flexDirection: "column", justifyContent: "center", minHeight: 44, padding: "8px 0", color: deskInk, textDecoration: "underline", textUnderlineOffset: 3 }}>
                  <span style={{ fontWeight: 700 }}>
                    {row.player}
                    {row.status ? <span style={{ marginLeft: 8, color: deskMuted, fontWeight: 650, fontSize: 12, letterSpacing: "0.04em", textTransform: "uppercase" }}>{row.status}</span> : null}
                  </span>
                  {row.injury ? <span style={{ color: deskMuted, fontSize: 14 }}>{row.injury}</span> : null}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <p style={{ margin: "14px 0 0", fontSize: 13, lineHeight: "18px", color: deskMuted }}>{model.source}</p>
    </section>
  );
}
