import { useEffect, useState, type CSSProperties } from "react";
import { compareCandidateBySlug } from "../lib/compareCatalog";
import {
  buildPlayerDeskModel,
  type DeskInjury,
  type DeskPulse,
  type FeedStatus,
  type PlayerDeskModel,
} from "../lib/playerDeskTake";
import { readPlayerForm, type PlayerFormPayload } from "../lib/playerForm";
import { readSeasonStatPayload, type SeasonStatPayload } from "../lib/playerSeasonStats";
import { peekSsrForm, peekSsrSeason } from "../lib/ssrLiveData";
import { DeskChart, deskBorder, deskBrand, deskDisplay, deskFocus, deskInk, deskLine, deskMuted, deskSurface } from "./DeskChart";

export function usePlayerDesk(input: {
  slug: string;
  name: string;
  pulse: DeskPulse | null;
  injury: DeskInjury | null;
}): PlayerDeskModel & { formPayload: PlayerFormPayload | null; seasonPayload: SeasonStatPayload | null } {
  const espnId = input.slug ? (compareCandidateBySlug(input.slug)?.espnId ?? null) : null;
  const seededForm = espnId == null ? null : peekSsrForm(espnId);
  const seededSeason = espnId == null ? null : peekSsrSeason(espnId);
  const [trackedId, setTrackedId] = useState<number | null>(espnId);
  const [formStatus, setFormStatus] = useState<FeedStatus>(
    espnId == null ? "missing" : seededForm?.status === "ready" ? "ready" : seededForm?.status === "error" ? "error" : "loading",
  );
  const [form, setForm] = useState<PlayerFormPayload | null>(seededForm?.payload ?? null);
  const [seasonStatus, setSeasonStatus] = useState<FeedStatus>(
    espnId == null ? "missing" : seededSeason?.status === "ready" ? "ready" : seededSeason?.status === "error" ? "error" : "loading",
  );
  const [season, setSeason] = useState<SeasonStatPayload | null>(seededSeason?.payload ?? null);

  if (trackedId !== espnId) {
    setTrackedId(espnId);
    const nextForm = espnId == null ? null : peekSsrForm(espnId);
    const nextSeason = espnId == null ? null : peekSsrSeason(espnId);
    setFormStatus(espnId == null ? "missing" : nextForm?.status === "ready" ? "ready" : nextForm?.status === "error" ? "error" : "loading");
    setSeasonStatus(
      espnId == null ? "missing" : nextSeason?.status === "ready" ? "ready" : nextSeason?.status === "error" ? "error" : "loading",
    );
    setForm(nextForm?.payload ?? null);
    setSeason(nextSeason?.payload ?? null);
  }

  useEffect(() => {
    if (espnId == null) return;
    let active = true;
    fetch(`/api/player-form?id=${espnId}`, { headers: { Accept: "application/json" } })
      .then(async (res) => {
        const data: unknown = await res.json().catch(() => null);
        if (!res.ok) throw new Error("game log unavailable");
        const parsed = readPlayerForm(data);
        if (!parsed) throw new Error("game log unreadable");
        return parsed;
      })
      .then((payload) => {
        if (!active) return;
        setForm(payload);
        setFormStatus("ready");
      })
      .catch(() => {
        if (!active) return;
        setForm((prev) => prev);
        setFormStatus((prev) => (prev === "ready" ? "ready" : "error"));
      });
    fetch(`/api/player-season?id=${espnId}`, { headers: { Accept: "application/json" } })
      .then(async (res) => {
        const data: unknown = await res.json().catch(() => null);
        if (!res.ok) throw new Error("season line unavailable");
        const parsed = readSeasonStatPayload(data);
        if (!parsed) throw new Error("season line unreadable");
        return parsed;
      })
      .then((payload) => {
        if (!active) return;
        setSeason(payload);
        setSeasonStatus("ready");
      })
      .catch(() => {
        if (!active) return;
        setSeason((prev) => prev);
        setSeasonStatus((prev) => (prev === "ready" ? "ready" : "error"));
      });
    return () => {
      active = false;
    };
  }, [espnId]);

  const formReady = formStatus === "ready" && form?.espnId === espnId;
  const seasonReady = seasonStatus === "ready" && season?.espnId === espnId;

  return {
    ...buildPlayerDeskModel({
      name: input.name,
      pulse: input.pulse,
      injury: input.injury,
      formStatus: espnId == null ? "missing" : formReady ? "ready" : formStatus === "error" ? "error" : "loading",
      games: formReady && form ? form.games : [],
      formSeasonLabel: formReady && form ? form.seasonLabel : null,
      seasonStatus: espnId == null ? "missing" : seasonReady ? "ready" : seasonStatus === "error" ? "error" : "loading",
      season: seasonReady && season ? season.stats : null,
      seasonLabel: seasonReady && season ? season.seasonLabel : null,
    }),
    formPayload: formReady && form ? form : null,
    seasonPayload: seasonReady && season ? season : null,
  };
}

const heading: CSSProperties = {
  margin: 0,
  fontFamily: deskDisplay,
  fontSize: 22,
  lineHeight: "26px",
  fontWeight: 650,
  color: deskInk,
};

export function PlayerDeskView({ model, testId }: { model: PlayerDeskModel; testId: string }) {
  const chartMax = model.chart
    ? Math.max(...model.chart.points.map((point) => point.value), model.chart.average ?? 0, 1)
    : 1;
  const chartAria = model.chart
    ? `${model.chart.unit}, ${model.chart.points.map((point) => `${point.label} ${point.value}`).join(", ")}`
    : "";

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
      {model.rows.length > 0 ? (
        <table style={{ width: "100%", marginTop: 16, borderCollapse: "collapse" }}>
          <caption className="sr-only">Recent form versus the season average</caption>
          <thead>
            <tr>
              {["Stat", model.windowLabel, "Season"].map((label) => (
                <th
                  key={label}
                  scope="col"
                  style={{
                    textAlign: "left",
                    padding: "8px 8px 8px 0",
                    borderBottom: `1px solid ${deskInk}`,
                    fontSize: 12,
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    color: deskMuted,
                  }}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {model.rows.map((row) => (
              <tr key={row.label}>
                <th scope="row" style={{ textAlign: "left", padding: "10px 8px 10px 0", color: deskInk, fontWeight: 650 }}>
                  {row.label}
                </th>
                <td className="mono-data" style={{ padding: "10px 8px 10px 0", color: deskInk }}>
                  {row.recent}
                </td>
                <td className="mono-data" style={{ padding: "10px 8px 10px 0", color: deskInk }}>
                  {row.season}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
      {model.chart && model.chartCaption ? (
        <div style={{ marginTop: 16 }} data-testid={`${testId}-chart`}>
          <h3 style={{ ...heading, fontSize: 18, lineHeight: "22px" }}>
            {model.chart.unit[0]!.toUpperCase()}
            {model.chart.unit.slice(1)}
          </h3>
          <DeskChart
            mode="bar"
            points={model.chart.points}
            reference={model.chart.average}
            max={chartMax}
            aria={chartAria}
          />
          <p style={{ margin: "8px 0 0", fontSize: 13, lineHeight: "18px", color: deskMuted }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span style={{ borderTop: `3px solid ${deskInk}`, display: "inline-block", width: 18 }} />
              Game
            </span>
            {model.chart.average != null ? (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, marginLeft: 12 }}>
                <span style={{ borderTop: `3px dashed ${deskBrand}`, display: "inline-block", width: 18 }} />
                Season average
              </span>
            ) : null}
          </p>
          <p style={{ margin: "6px 0 0", fontSize: 14, lineHeight: "20px", color: deskMuted }}>{model.chartCaption}</p>
        </div>
      ) : null}
      {model.log.length > 0 && model.log.length <= 3 ? (
        <ol style={{ margin: "12px 0 0", padding: 0, listStyle: "none" }}>
          {model.log.map((row) => (
            <li key={row.title} style={{ padding: "8px 0", borderTop: `1px solid ${deskLine}`, fontSize: 14, lineHeight: "20px", color: deskInk }}>
              <span style={{ display: "block", color: deskMuted }}>{row.title}</span>
              {row.detail}
            </li>
          ))}
        </ol>
      ) : null}
      {model.log.length > 3 ? (
        <details style={{ marginTop: 12 }}>
          <summary className={deskFocus} style={{ minHeight: 44, display: "flex", alignItems: "center", fontWeight: 650, color: deskInk, cursor: "pointer" }}>
            Game log · {model.log.length}
          </summary>
          <ol style={{ margin: "4px 0 0", padding: 0, listStyle: "none" }}>
            {model.log.map((row) => (
              <li key={row.title} style={{ padding: "8px 0", borderTop: `1px solid ${deskLine}`, fontSize: 14, lineHeight: "20px", color: deskInk }}>
                <span style={{ display: "block", color: deskMuted }}>{row.title}</span>
                {row.detail}
              </li>
            ))}
          </ol>
        </details>
      ) : null}
      <p style={{ margin: "14px 0 0", fontSize: 13, lineHeight: "18px", color: deskMuted }}>{model.source}</p>
    </section>
  );
}
