export function injuryStatusKey(status: string): string {
  return status.toLowerCase();
}

export function injuryChipTone(status: string): "danger" | "success" | "warn" {
  const key = injuryStatusKey(status);
  if (key === "out") return "danger";
  if (key === "probable") return "success";
  return "warn";
}

export function injuryStatusLabel(status: string): string {
  if (injuryStatusKey(status) === "day-to-day") return "Day-to-Day";
  if (!status) return status;
  return status
    .split(/[-_\s]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join("-");
}
