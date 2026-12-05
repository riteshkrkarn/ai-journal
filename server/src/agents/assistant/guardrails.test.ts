import { strict as assert } from "node:assert";
import { test } from "node:test";
import { permitsSharedWrite, validateChatMessage, MAX_CHAT_LENGTH } from "./guardrails";

const teams = [{ id: "a", name: "Atlas" }, { id: "b", name: "Orion" }];
test("requires a current explicit request, matching team, and literal shared content", () => {
  assert.equal(permitsSharedWrite("Share to team Atlas: We shipped today", "a", teams, "entry", ["We shipped today"]), true);
  assert.equal(permitsSharedWrite("Share my old journal with team Atlas", "a", teams, "entry", ["private entry"]), false);
  assert.equal(permitsSharedWrite("Share to team Atlas: We shipped today", "b", teams, "entry", ["We shipped today"]), false);
  assert.equal(permitsSharedWrite("Don't share to team Atlas: We shipped today", "a", teams, "entry", ["We shipped today"]), false);
  assert.equal(permitsSharedWrite("Create a team goal for Atlas: Launch launch", "a", teams, "goal", ["Launch", "launch"]), true);
  assert.equal(permitsSharedWrite("Create a team goal for Atlas: Launch", "a", teams, "goal", ["Launch", "invented description"]), false);
  assert.equal(permitsSharedWrite("Share to team Atlas: hello", "a", [...teams, { id: "c", name: "Atlas" }], "entry", ["hello"]), false);
  assert.equal(permitsSharedWrite("Share to team Atlas and Orion: hello", "a", teams, "entry", ["hello"]), false);
  assert.equal(permitsSharedWrite("Share to team Atlas: hello", "a", teams, "entry", ["private hello"]), false);
});
test("rejects empty and oversized chat input", () => {
  assert.ok(validateChatMessage(" "));
  assert.ok(validateChatMessage("a".repeat(MAX_CHAT_LENGTH + 1)));
  assert.equal(validateChatMessage("a".repeat(MAX_CHAT_LENGTH)), undefined);
});
