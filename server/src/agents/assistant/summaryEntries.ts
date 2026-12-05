export function filterSummaryEntries<T extends { date: string; embedding: string }>(
  entries: T[], start: string, end: string, query: number[],
  similarity: (a: number[], b: number[]) => number,
): T[] {
  return entries.filter((entry) => entry.date >= start && entry.date <= end &&
    similarity(query, JSON.parse(entry.embedding) as number[]) >= 0.5);
}
