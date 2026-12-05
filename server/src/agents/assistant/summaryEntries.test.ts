import { strict as assert } from "node:assert";
import { test } from "node:test";
import { filterSummaryEntries } from "./summaryEntries";

test("topic summaries include only matching entries within the requested dates", () => {
  const entries = [
    { date: "2026-01-01", embedding: "[1]" },
    { date: "2026-02-01", embedding: "[1]" },
    { date: "2026-02-02", embedding: "[0]" },
  ];
  const result = filterSummaryEntries(entries, "2026-02-01", "2026-02-28", [1], (_a, b) => b[0]!);
  assert.deepEqual(result, [entries[1]]);
});
