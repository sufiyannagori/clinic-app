/** Parse "10:00 AM" style time to 24h "10:00". */
export function parseDisplayTimeTo24h(display: string): string | null {
  const match = display.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;

  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  const modifier = match[3].toUpperCase();

  if (modifier === "PM" && hours !== 12) hours += 12;
  if (modifier === "AM" && hours === 12) hours = 0;

  return `${hours.toString().padStart(2, "0")}:${minutes}`;
}

/** Format 24h "14:00" to "02:00 PM". */
export function format24hToDisplay(time24: string): string {
  const [h, m] = time24.split(":");
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  const formattedHour = hour % 12 || 12;
  return `${formattedHour.toString().padStart(2, "0")}:${m} ${ampm}`;
}

export function formatScheduleRange(timeFrom: string, timeTo: string): string {
  return `${format24hToDisplay(timeFrom)} - ${format24hToDisplay(timeTo)}`;
}

export function parseScheduleRange(
  range: string
): { from: string; to: string } | null {
  const [from, to] = range.split(" - ").map((s) => s.trim());
  if (!from || !to) return null;

  const from24 = parseDisplayTimeTo24h(from);
  const to24 = parseDisplayTimeTo24h(to);
  if (!from24 || !to24) return null;

  return { from: from24, to: to24 };
}

export function timeToMinutes(time24: string): number {
  const [h, m] = time24.split(":").map(Number);
  return h * 60 + m;
}
