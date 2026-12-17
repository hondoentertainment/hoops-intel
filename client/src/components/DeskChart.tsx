const ink = "var(--hi-text,#14120B)";
const muted = "var(--hi-muted,#686359)";
const brand = "var(--hi-brand,#C8102E)";

export const deskInk = ink;
export const deskMuted = muted;
export const deskBrand = brand;
export const deskBorder = "var(--hi-control-border,#827C70)";
export const deskSurface = "var(--hi-surface,#FFFFFF)";
export const deskLine = "var(--hi-hairline,#E4E0D6)";
export const deskDisplay = "var(--hi-font-display)";
export const deskFocus =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

export interface DeskChartPoint {
  axis: string;
  label: string;
  value: number;
}

export function DeskChart({
  mode,
  points,
  reference,
  max,
  aria,
}: {
  mode: "bar" | "line";
  points: DeskChartPoint[];
  reference: number | null;
  max: number;
  aria: string;
}) {
  const width = 360;
  const height = mode === "bar" ? 168 : 150;
  const pad = { left: 36, right: 8, top: 14, bottom: mode === "bar" ? 32 : 22 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const ceiling = max > 0 ? max : 1;
  const yOf = (value: number) => pad.top + innerH - (Math.max(0, value) / ceiling) * innerH;
  const step = points.length <= 1 ? innerW : innerW / (points.length - 1);
  const barSlot = points.length > 0 ? innerW / points.length : innerW;

  const linePoints = points
    .map((point, index) => `${pad.left + index * step},${yOf(point.value)}`)
    .join(" ");

  const labeled = labelIndexes(points.length);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={aria}
      preserveAspectRatio="xMidYMid meet"
      style={{ display: "block", width: "100%", maxWidth: mode === "line" ? 720 : 520, height: "auto" }}
    >
      <line x1={pad.left} y1={pad.top + innerH} x2={width - pad.right} y2={pad.top + innerH} stroke={deskLine} />
      <text x={0} y={pad.top + 4} fill={muted} fontSize={10}>
        {formatTick(ceiling, mode === "line")}
      </text>
      <text x={0} y={pad.top + innerH} fill={muted} fontSize={10}>
        {formatTick(0, mode === "line")}
      </text>
      {reference != null ? (
        <line
          x1={pad.left}
          x2={width - pad.right}
          y1={yOf(reference)}
          y2={yOf(reference)}
          stroke={brand}
          strokeDasharray="4 3"
          strokeWidth={2}
        />
      ) : null}
      {mode === "bar"
        ? points.map((point, index) => {
            const barW = Math.max(4, barSlot * 0.62);
            const x = pad.left + index * barSlot + (barSlot - barW) / 2;
            const y = yOf(point.value);
            const h = Math.max(1, pad.top + innerH - y);
            return (
              <g key={`${point.label}-${index}`}>
                <title>{`${point.label}: ${formatTick(point.value)}`}</title>
                <rect x={x} y={y} width={barW} height={h} fill={ink} rx={2} />
                <text x={x + barW / 2} y={height - 8} textAnchor="middle" fill={muted} fontSize={10}>
                  {point.axis}
                </text>
              </g>
            );
          })
        : null}
      {mode === "line" && points.length > 0 ? (
        <g>
          <polyline fill="none" stroke={ink} strokeWidth={2} points={linePoints} />
          {points.map((point, index) =>
            labeled.includes(index) ? (
              <text
                key={`${point.label}-axis`}
                x={pad.left + index * step}
                y={height - 6}
                textAnchor={index === 0 ? "start" : index === points.length - 1 ? "end" : "middle"}
                fill={muted}
                fontSize={10}
              >
                {point.axis}
              </text>
            ) : null,
          )}
          <circle
            cx={pad.left + (points.length - 1) * step}
            cy={yOf(points[points.length - 1]!.value)}
            r={3.5}
            fill={brand}
          >
            <title>{points[points.length - 1]!.label}</title>
          </circle>
        </g>
      ) : null}
    </svg>
  );
}

function labelIndexes(count: number): number[] {
  if (count <= 0) return [];
  if (count === 1) return [0];
  const slots = count > 16 ? 3 : count > 8 ? 2 : Math.max(0, count - 2);
  const wanted = [0, count - 1];
  for (let i = 1; i <= slots; i += 1) wanted.push(Math.round(((count - 1) * i) / (slots + 1)));
  const unique = [...new Set(wanted)].sort((a, b) => a - b);
  const minGap = Math.max(2, Math.round(count * 0.14));
  const kept: number[] = [];
  for (const index of unique) {
    const prev = kept[kept.length - 1];
    const gap = prev == null ? Infinity : index - prev;
    if (index === count - 1 && prev != null && prev !== 0 && gap < minGap) {
      kept.pop();
      kept.push(index);
      continue;
    }
    if (gap < minGap && index !== count - 1) continue;
    kept.push(index);
  }
  return kept;
}

function formatTick(value: number, unitScale = false): string {
  if (unitScale || (value > 0 && value <= 1)) {
    const fixed = value.toFixed(3);
    return fixed.startsWith("0") ? fixed.slice(1) : fixed;
  }
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(1);
}
