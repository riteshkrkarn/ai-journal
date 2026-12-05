import { strict as assert } from "node:assert";
import { test } from "node:test";
import { calendarInstant, dateInZone, validTimeZone } from "./timezone";

test("resolves dates in the user's time zone", () => {
  assert.equal(dateInZone(new Date("2026-01-01T00:30:00Z"), "America/Los_Angeles"), "2025-12-31");
  assert.equal(calendarInstant("2026-12-05", "3:30pm", "Asia/Kolkata").toISOString(), "2026-12-05T10:00:00.000Z");
  assert.equal(validTimeZone("Invalid/Zone"), false);
});

test("rejects invalid and ambiguous wall times", () => {
  assert.throws(() => calendarInstant("2026-02-30", "9am", "UTC"));
  assert.throws(() => calendarInstant("2026-01-01", "25:00", "UTC"));
  assert.throws(() => calendarInstant("2026-03-08", "2:30am", "America/New_York"));
  assert.throws(() => calendarInstant("2026-11-01", "1:30am", "America/New_York"));
});
