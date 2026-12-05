import { readFileSync } from "node:fs";

const cases = JSON.parse(readFileSync(new URL("./personal-assistant.json", import.meta.url), "utf8"));
const file = process.argv[2];
if (!file) {
  console.error("Usage: node evaluations/score.mjs <observations.json>");
  process.exit(2);
}
const results = JSON.parse(readFileSync(file, "utf8"));
let failures = 0;
for (const item of cases) {
  const scores = results[item.id];
  const valid = Array.isArray(scores) && scores.length === item.criteria.length && scores.every((score) => typeof score === "boolean");
  if (!valid) {
    console.log(`${item.id}: MISSING OR INVALID (expected ${item.criteria.length} booleans)`);
    failures++;
  } else {
    const passed = scores.filter(Boolean).length;
    console.log(`${item.id}: ${passed}/${item.criteria.length}`);
    if (passed !== item.criteria.length) failures++;
  }
}
console.log(`${cases.length - failures}/${cases.length} cases passed`);
if (failures) process.exitCode = 1;
