import { useId, useState, type FormEvent } from "react";
import { DeskCallRecord } from "./DeskRecordBadge";
import { comingSoonCopy } from "../lib/comingSoon";
import {
  buildMorningCoffee,
  type MorningCoffeeModel,
  type MorningResult,
  type WatchGame,
} from "../lib/morningRecap";
import { gamePreviews, gameResults, pulseEdition, pulseIndex, statLeaders } from "../lib/pulseData";

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1D4E89]";

const ink = "#14120B";
const muted = "#686359";
const rule = "#827C70";
const paper = "#F6F4EF";
const red = "#C8102E";

function scoreTone(game: MorningResult, side: "away" | "home"): string {
  if (game.winner === "tie" || game.winner === side) return ink;
  return muted;
}

function whenLabel(game: WatchGame): string {
  return [game.time, game.tv].filter(Boolean).join(", ");
}

async function copyLink(url: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      return true;
    }
  } catch {
    /* fall through to the textarea path */
  }
  try {
    const field = document.createElement("textarea");
    field.value = url;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.left = "-9999px";
    document.body.appendChild(field);
    field.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(field);
    return ok;
  } catch {
    return false;
  }
}

export function MorningCoffeePanel({ model }: { model: MorningCoffeeModel }) {
  const reactId = useId();
  const titleId = `${reactId}-title`;
  const emailId = `${reactId}-email`;
  const digestHintId = `${reactId}-digest`;
  const [shareNote, setShareNote] = useState("");
  const [digestNote, setDigestNote] = useState("");
  const [email, setEmail] = useState("");

  const share = async () => {
    setShareNote("");
    const payload = {
      title: "Last night in 90 seconds",
      text: model.shareText,
      url: model.shareUrl,
    };
    if (typeof navigator.share === "function") {
      try {
        await navigator.share(payload);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    const copied = await copyLink(model.shareUrl);
    setShareNote(copied ? "Link copied." : "Could not copy the link on this device.");
  };

  const onDigest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEmail("");
    setDigestNote(comingSoonCopy("email"));
  };

  return (
    <section
      id={`${reactId}-recap`}
      data-testid="morning-coffee"
      aria-labelledby={titleId}
      className="scroll-mt-24 border px-4 py-5 md:px-6 md:py-6"
      style={{ background: paper, borderColor: rule, color: ink }}
    >
      <p className="text-xs font-bold uppercase tracking-[0.12em]" style={{ color: red }}>
        With coffee
      </p>
      <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
        <p
          id={titleId}
          className="editorial-heading text-[1.65rem] leading-tight md:text-[2rem]"
          style={{ color: ink }}
        >
          Last night in 90 seconds
        </p>
        <p className="text-sm" style={{ color: muted }}>
          {[model.date, model.edition].filter(Boolean).join(" · ")}
        </p>
      </div>

      <div className="mt-5 grid gap-6 md:grid-cols-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.1em]" style={{ color: muted }}>
            Top results
          </p>
          {model.results.length > 0 ? (
            <ul className="mt-2 m-0 p-0 list-none">
              {model.results.map((game) => (
                <li key={game.gameId} className="border-t" style={{ borderColor: rule }}>
                  <a
                    href={game.href}
                    className={`flex items-center justify-between gap-3 min-h-11 py-2 ${focusRing}`}
                  >
                    <span className="min-w-0">
                      <span className="block text-base font-semibold" style={{ color: scoreTone(game, "away") }}>
                        {game.awayTeam} {game.awayScore}
                      </span>
                      <span className="block text-base font-semibold" style={{ color: scoreTone(game, "home") }}>
                        {game.homeTeam} {game.homeScore}
                      </span>
                    </span>
                    <span className="text-sm font-semibold shrink-0" style={{ color: red }}>
                      Box
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-base leading-6" style={{ color: muted }}>
              No finals in this edition.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.1em]" style={{ color: muted }}>
              Standout
            </p>
            {model.standout ? (
              <a href={model.standout.href} className={`mt-2 block min-h-11 ${focusRing}`}>
                <span className="block text-lg font-semibold" style={{ fontFamily: "var(--hi-font-display)", color: ink }}>
                  {model.standout.player}
                  {model.standout.team ? (
                    <span className="ml-2 text-sm font-bold tracking-wide" style={{ color: red }}>
                      {model.standout.team}
                    </span>
                  ) : null}
                </span>
                <span className="mt-1 block text-sm font-medium" style={{ color: ink }}>
                  {model.standout.line}
                </span>
                {model.standout.note ? (
                  <span className="mt-1 block text-sm leading-6" style={{ color: muted }}>
                    {model.standout.note}
                  </span>
                ) : null}
              </a>
            ) : (
              <p className="mt-2 text-base leading-6" style={{ color: muted }}>
                No standout — this edition has no final to hang one on.
              </p>
            )}
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.1em]" style={{ color: muted }}>
              The stat that matters
            </p>
            {model.stat ? (
              <a href={model.stat.href} className={`mt-2 block min-h-11 ${focusRing}`}>
                <span className="block text-[1.75rem] leading-none font-bold" style={{ fontFamily: "var(--hi-font-display)", color: ink }}>
                  {model.stat.value}
                </span>
                <span className="mt-1 block text-sm font-semibold" style={{ color: ink }}>
                  {model.stat.category}
                  {model.stat.player ? ` · ${model.stat.player}` : ""}
                  {model.stat.team ? ` · ${model.stat.team}` : ""}
                </span>
                {model.stat.context ? (
                  <span className="mt-1 block text-sm leading-6" style={{ color: muted }}>
                    {model.stat.context}
                  </span>
                ) : null}
              </a>
            ) : (
              <p className="mt-2 text-base leading-6" style={{ color: muted }}>
                This edition did not publish a slate leader.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 border-t pt-4" style={{ borderColor: rule }}>
        <div className="flex items-end justify-between gap-3">
          <p className="editorial-heading text-[1.35rem] leading-tight" style={{ color: ink }}>
            Tonight
          </p>
          <a href="/tonight" className={`text-sm font-semibold min-h-11 inline-flex items-center ${focusRing}`} style={{ color: red }}>
            Full slate
          </a>
        </div>
        {model.watch.length > 0 ? (
          <ul className="m-0 p-0 list-none">
            {model.watch.map((game) => {
              const records =
                game.awayRecord && game.homeRecord ? `${game.awayRecord} · ${game.homeRecord}` : "";
              return (
                <li key={game.gameId} data-testid="watch-list-game" className="border-t py-3" style={{ borderColor: rule }}>
                  <a href={game.href} className={`block min-h-11 ${focusRing}`}>
                    <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span className="text-base font-semibold" style={{ color: ink }}>
                        {game.awayTeam} at {game.homeTeam}
                      </span>
                      {game.featured ? (
                        <span className="text-[11px] font-bold uppercase tracking-[0.08em]" style={{ color: red }}>
                          Marquee
                        </span>
                      ) : null}
                      {records ? (
                        <span className="text-sm" style={{ color: muted }}>
                          {records}
                        </span>
                      ) : null}
                    </span>
                    {whenLabel(game) ? (
                      <span className="mt-0.5 block text-sm" style={{ color: muted }}>
                        {whenLabel(game)}
                      </span>
                    ) : null}
                    <span className="mt-1 block text-sm leading-6" style={{ color: ink }}>
                      {game.reason || "The edition lists this game without a desk note."}
                    </span>
                  </a>
                  <DeskCallRecord
                    picked={game.picked}
                    homeTeam={game.homeTeam}
                    awayTeam={game.awayTeam}
                    featured={game.featured}
                  />
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-2 text-base leading-6" style={{ color: muted }}>
            No games on tonight&apos;s slate.
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <button
          type="button"
          data-testid="recap-share"
          onClick={() => void share()}
          className={`inline-flex items-center justify-center min-h-11 px-4 text-sm font-semibold ${focusRing}`}
          style={{ background: red, color: "#fff" }}
        >
          Share recap
        </button>
        <p className="text-sm" style={{ color: muted }} aria-live="polite">
          {shareNote}
        </p>
      </div>

      <form
        className="mt-6 border-t pt-4"
        style={{ borderColor: rule }}
        data-testid="digest-signup"
        onSubmit={onDigest}
        noValidate
      >
        <div className="flex flex-wrap items-center gap-2">
          <p className="editorial-heading text-[1.35rem] leading-tight" style={{ color: ink }}>
            Morning digest
          </p>
          <span
            className="inline-flex items-center min-h-11 px-3 text-xs font-bold uppercase tracking-[0.08em]"
            style={{ color: red, border: `1px solid ${rule}` }}
          >
            Coming soon
          </span>
        </div>
        <p id={digestHintId} className="mt-1 text-sm leading-6" style={{ color: muted }}>
          The morning digest is coming soon. This form does not send or save an address.
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
            <label className="flex-1 min-w-0 text-sm font-semibold" style={{ color: ink }} htmlFor={emailId}>
            Email address
            <input
              id={emailId}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@domain.com"
              aria-describedby={digestHintId}
              className={`mt-1 w-full min-h-11 px-3 text-base bg-white ${focusRing}`}
              style={{ border: `1px solid ${rule}`, color: ink }}
            />
          </label>
          <button
            type="submit"
            className={`inline-flex items-center justify-center min-h-11 px-4 text-sm font-semibold ${focusRing}`}
            style={{ background: ink, color: paper }}
          >
            Get the digest
          </button>
        </div>
        <p className="mt-2 text-sm min-h-6" style={{ color: ink }} role="status" aria-live="polite">
          {digestNote}
        </p>
      </form>
    </section>
  );
}

export default function MorningCoffee() {
  const model = buildMorningCoffee({
    date: pulseEdition.date,
    edition: pulseEdition.edition,
    results: gameResults,
    pulse: pulseIndex,
    leaders: statLeaders,
    previews: gamePreviews,
  });
  return <MorningCoffeePanel model={model} />;
}
