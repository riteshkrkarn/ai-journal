import { test } from "node:test";
import assert from "node:assert/strict";
import { createOAuthState, consumeOAuthState } from "./oauthState";

test("OAuth state is unpredictable, bound to the initiator, and single-use", () => {
  const state = createOAuthState("user-a");
  assert.notEqual(state, "user-a");
  assert.notEqual(state, createOAuthState("user-a"));
  assert.equal(consumeOAuthState("user-a"), null);
  assert.equal(consumeOAuthState(state), "user-a");
  assert.equal(consumeOAuthState(state), null);
});
