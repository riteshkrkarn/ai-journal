import { strict as assert } from "node:assert";
import { test } from "node:test";
import { clearAuthentication } from "./authState";

test("a new authentication attempt clears the previous identity and team", () => {
  const connection: { userId?: string; teamId?: string; isAuthenticated?: boolean } = {
    userId: "first-user", teamId: "team", isAuthenticated: true,
  };
  clearAuthentication(connection);
  assert.deepEqual(connection, { isAuthenticated: false });
});
