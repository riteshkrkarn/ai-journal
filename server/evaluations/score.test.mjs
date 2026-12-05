import { strict as assert } from "node:assert";
import { test } from "node:test";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

test("scores complete observations and rejects failed or missing cases", () => {
  const directory = mkdtempSync(join(tmpdir(), "journal-eval-"));
  try {
    const cases = JSON.parse(readFileSync(new URL("./personal-assistant.json", import.meta.url), "utf8"));
    const observations = Object.fromEntries(cases.map((item) => [item.id, item.criteria.map(() => true)]));
    const file = join(directory, "observations.json");
    const script = fileURLToPath(new URL("./score.mjs", import.meta.url));
    writeFileSync(file, JSON.stringify(observations));
    assert.ok(execFileSync(process.execPath, [script, file], { encoding: "utf8" }).includes(`${cases.length}/${cases.length} cases passed`));
    observations[cases[0].id][0] = false;
    delete observations[cases[1].id];
    writeFileSync(file, JSON.stringify(observations));
    const result = spawnSync(process.execPath, [script, file], { encoding: "utf8" });
    assert.equal(result.status, 1);
    assert.match(result.stdout, /MISSING OR INVALID/);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});
