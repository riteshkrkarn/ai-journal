import { randomBytes } from "crypto";

const TTL_MS = 10 * 60 * 1000;
const states = new Map<string, { userId: string; expiresAt: number }>();

export function createOAuthState(userId: string): string {
  const now = Date.now();
  for (const [key, value] of states) {
    if (value.expiresAt <= now) states.delete(key);
  }
  const state = randomBytes(32).toString("base64url");
  states.set(state, { userId, expiresAt: now + TTL_MS });
  return state;
}

export function consumeOAuthState(state: string): string | null {
  const record = states.get(state);
  states.delete(state);
  return record && record.expiresAt > Date.now() ? record.userId : null;
}
