export const MAX_CHAT_LENGTH = 12000;

export function validateChatMessage(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.trim()) return "Message content is required.";
  if (value.length > MAX_CHAT_LENGTH) return `Message must be at most ${MAX_CHAT_LENGTH} characters.`;
  return undefined;
}

type Team = { id: string; name: string };
const normalize = (value: string) => value.normalize("NFKC").toLocaleLowerCase("en-US").replace(/\s+/g, " ").trim();

/** Conservative current-turn check, not a general natural-language authorization system. */
export function permitsSharedWrite(message: string, teamId: string, teams: Team[], kind: "entry" | "goal", content: string[]): boolean {
  const text = normalize(message);
  const separator = text.indexOf(":");
  if (separator < 0) return false;
  const command = text.slice(0, separator);
  const suppliedContent = text.slice(separator + 1);
  const team = teams.find((item) => item.id === teamId);
  if (!team || !team.name.trim()) return false;
  const teamName = normalize(team.name);
  const mentions = teams.filter((candidate) => {
    const name = normalize(candidate.name);
    if (!name) return false;
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(?:^|[^\\p{L}\\p{N}])${escaped}(?=$|[^\\p{L}\\p{N}])`, "u").test(command);
  });
  if (mentions.length !== 1 || mentions[0]?.id !== teamId || normalize(mentions[0].name) !== teamName) return false;
  const intent = kind === "goal"
    ? /^(?:please\s+)?(?:create|set|add)\b[\s\S]*\b(?:team|shared)\b[\s\S]*\bgoal\b/i
    : /^(?:please\s+)?(?:share|post|save|add)\b[\s\S]*\b(?:team|shared)\b/i;
  if (/\b(?:not|never|don't|do not)\b/i.test(command)) return false;
  return intent.test(command) && content.every((part) => {
    const value = normalize(part);
    return value.length >= 3 && suppliedContent.includes(value);
  });
}
