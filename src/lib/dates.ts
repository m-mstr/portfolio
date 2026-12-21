const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/** Throws on anything but "YYYY-MM", so a content typo fails the build. */
export function formatMonth(value: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  const month = match ? Number(match[2]) : 0;
  if (!match || month < 1 || month > 12) {
    throw new Error(`Expected a "YYYY-MM" date, got "${value}"`);
  }
  return `${MONTHS[month - 1]} ${match[1]}`;
}

export function formatRange(start: string, end: string | null): string {
  const until = end === null ? "present" : formatMonth(end);
  return `${formatMonth(start)} – ${until}`;
}
