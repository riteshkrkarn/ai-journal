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
