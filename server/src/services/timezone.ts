export function validTimeZone(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 100) return false;
  try { new Intl.DateTimeFormat("en-US", { timeZone: value }).format(); return true; }
  catch { return false; }
}

function partsAt(date: Date, timeZone: string): number[] {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  return ["year", "month", "day", "hour", "minute", "second"].map(
    (key) => Number(parts.find((p) => p.type === key)?.value),
  );
}

export function dateInZone(date: Date, timeZone: string): string {
  const [year, month, day] = partsAt(date, timeZone);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Convert a local wall time only if it denotes exactly one instant. */
export function calendarInstant(date: string, time: string, timeZone: string): Date {
  if (!validTimeZone(timeZone)) throw new Error("A valid time zone is required.");
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const t = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i.exec(time.trim());
  if (!d || !t) throw new Error("Provide a valid date and time.");
  const year = Number(d[1]), month = Number(d[2]), day = Number(d[3]);
  let hour = Number(t[1]); const minute = Number(t[2] || 0); const meridiem = t[3]?.toLowerCase();
  if (minute > 59 || (meridiem ? hour < 1 || hour > 12 : hour > 23)) throw new Error("Provide a valid time.");
  if (meridiem) hour = hour % 12 + (meridiem === "pm" ? 12 : 0);
  const wall = Date.UTC(year, month - 1, day, hour, minute);
  const check = new Date(wall);
  if (year < 100 || check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) throw new Error("Provide a valid date.");
  const offsets = new Set<number>();
  for (let h = -36; h <= 36; h += 6) {
    const sample = wall + h * 3600000;
    const [y, m, d2, hh, mm, ss] = partsAt(new Date(sample), timeZone) as [number, number, number, number, number, number];
    offsets.add(Date.UTC(y, m - 1, d2, hh, mm, ss) - sample);
  }
  const matches = [...offsets].map((offset) => new Date(wall - offset)).filter((instant) => {
    const p = partsAt(instant, timeZone);
    return p[0] === year && p[1] === month && p[2] === day && p[3] === hour && p[4] === minute;
  });
  if (matches.length !== 1) throw new Error("That local time is ambiguous or does not exist in the selected time zone. Please choose another time.");
  return matches[0]!;
}
