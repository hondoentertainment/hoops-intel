import { weeklyCadence } from "../lib/weeklyCadence";

export function WeeklyCadence({
  generatedDate,
  liveRecord,
}: {
  generatedDate: string;
  liveRecord?: string | null;
}) {
  const cadence = weeklyCadence(generatedDate);
  if (!cadence) return null;

  return (
    <p
      className="hi-weekly-cadence"
      data-testid="weekly-cadence"
    >
      <span data-testid="weekly-snapshot-label">{cadence.snapshotLabel}</span>
      <span aria-hidden="true"> · </span>
      <span data-testid="weekly-next-update">{cadence.nextUpdateLabel}</span>
      {liveRecord ? (
        <>
          <span aria-hidden="true"> · </span>
          <span data-testid="weekly-live-record" className="hi-weekly-cadence-record">
            Live {liveRecord}
          </span>
        </>
      ) : null}
    </p>
  );
}
