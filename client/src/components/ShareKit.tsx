import { useEffect, useId, useState, type CSSProperties } from "react";
import {
  copyShareText,
  downloadSharePng,
  formatRedditShare,
  formatXShare,
  type ShareKitPayload,
} from "../lib/shareKit";

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

type ShareAction = "reddit" | "x" | "png";

const ACTION_LABEL: Record<ShareAction, string> = {
  reddit: "Copy Reddit table",
  x: "Copy for X",
  png: "Download PNG",
};

const ACTION_DONE: Record<ShareAction, string> = {
  reddit: "Copied!",
  x: "Copied!",
  png: "Downloaded!",
};

const kitStyle: CSSProperties = {
  background: "#F6F4EF",
  border: "1px solid #827C70",
  borderRadius: 16,
  marginTop: 16,
  marginBottom: 24,
  padding: "16px 20px",
  minWidth: 0,
  maxWidth: "100%",
};

export default function ShareKit({
  payload,
  heading = "Share this board",
  redditLabel = ACTION_LABEL.reddit,
}: {
  payload: ShareKitPayload;
  heading?: string;
  redditLabel?: string;
}) {
  const headingId = useId();
  const [done, setDone] = useState<ShareAction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<ShareAction | null>(null);

  useEffect(() => {
    if (!done && !error) return;
    const timer = window.setTimeout(() => {
      setDone(null);
      setError(null);
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [done, error]);

  const run = async (action: ShareAction) => {
    setBusy(action);
    setError(null);
    try {
      if (action === "reddit") {
        const ok = await copyShareText(formatRedditShare(payload));
        if (!ok) throw new Error("Copy failed.");
      } else if (action === "x") {
        const ok = await copyShareText(formatXShare(payload));
        if (!ok) throw new Error("Copy failed.");
      } else {
        await downloadSharePng(payload.ogPath, payload.filename);
      }
      setDone(action);
    } catch {
      setDone(null);
      setError(action === "png" ? "The PNG could not be downloaded." : "The copy did not land on the clipboard.");
    } finally {
      setBusy(null);
    }
  };

  const labels: Record<ShareAction, string> = { ...ACTION_LABEL, reddit: redditLabel };
  const live = error ?? (done ? `${ACTION_DONE[done]} ${labels[done]}` : "");

  return (
    <section data-testid="share-kit" aria-labelledby={headingId} className="min-w-0 max-w-full" style={kitStyle}>
      <h2
        id={headingId}
        className="break-words"
        style={{
          margin: 0,
          fontFamily: '"Source Serif 4", "Iowan Old Style", Palatino, serif',
          color: "#14120B",
          fontSize: 18,
          lineHeight: "24px",
        }}
      >
        {heading}
      </h2>
      <p className="break-words" style={{ margin: "6px 0 12px", color: "#686359", fontSize: 14, lineHeight: "20px" }}>
        Copy a Reddit table or an X-ready list, or download the desk graphic. Every share points back to hoopsintel.net.
      </p>
      <div className="flex min-w-0 flex-col sm:flex-row sm:flex-wrap" style={{ gap: 8 }}>
        {(Object.keys(ACTION_LABEL) as ShareAction[]).map((action) => {
          const active = done === action;
          return (
            <button
              key={action}
              type="button"
              onClick={() => void run(action)}
              disabled={busy !== null}
              className={`inline-flex min-w-0 flex-1 items-center justify-center sm:flex-none ${focusRing}`}
              style={{
                minHeight: 44,
                padding: "10px 16px",
                borderRadius: 999,
                border: `1px solid ${action === "png" ? "#C8102E" : "#827C70"}`,
                background: action === "png" ? "#C8102E" : "#FFFFFF",
                color: action === "png" ? "#F6F4EF" : "#14120B",
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              <span className="truncate">{active ? ACTION_DONE[action] : labels[action]}</span>
            </button>
          );
        })}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {live}
      </p>
      {error ? (
        <p className="break-words" style={{ margin: "8px 0 0", color: "#686359", fontSize: 14, lineHeight: "20px" }}>
          {error}
        </p>
      ) : null}
    </section>
  );
}
