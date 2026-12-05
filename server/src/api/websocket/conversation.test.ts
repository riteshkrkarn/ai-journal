import { strict as assert } from "node:assert";
import { test } from "node:test";
import { Conversation } from "./conversation";

test("keeps context within a connection and rotates at the turn limit", async () => {
  let created = 0;
  const create = async () => {
    const id = ++created;
    const history: string[] = [];
    return { ask: async (message: string) => `${id}:${history.push(message)}` };
  };
  const first = new Conversation(create, 2);
  const second = new Conversation(create, 2);
  assert.equal(await first.ask("hello"), "1:1");
  assert.equal(await first.ask("follow-up"), "1:2");
  assert.equal(await second.ask("private"), "2:1");
  assert.equal(await first.ask("new session"), "3:1");
});

test("starts a fresh session when the local date changes", async () => {
  let day = "2026-01-01", created = 0;
  const conversation = new Conversation(async () => {
    const id = ++created;
    return { ask: async () => String(id) };
  }, 20, () => day);
  assert.equal(await conversation.ask("first"), "1");
  day = "2026-01-02";
  assert.equal(await conversation.ask("next day"), "2");
});

test("failed requests count towards the session limit", async () => {
  let created = 0;
  const conversation = new Conversation(async () => {
    created++;
    return { ask: async () => { throw new Error("unavailable"); } };
  }, 1);
  await assert.rejects(conversation.ask("first"));
  await assert.rejects(conversation.ask("retry"));
  assert.equal(created, 2);
});
