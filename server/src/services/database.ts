import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";

dotenv.config();

// Initialize Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY! // Use secret key for full access
);

/**
 * Save a journal entry with embedding
 * @param userId - User's unique ID
 * @param date - Entry date in YYYY-MM-DD format
 * @param content - Journal entry content
 * @param embedding - 768-dimensional vector
 */
export async function saveEntry(
  userId: string,
  date: string,
  content: string,
  embedding: number[]
): Promise<void> {
  const { error } = await supabase.from("entries").insert({
    user_id: userId,
    date,
    content,
    embedding: JSON.stringify(embedding), // Store as JSON for now
  });

  if (error) {
    throw new Error(`Failed to save entry: ${error.message}`);
  }
}

/**
 * Fetch entry for a specific date and user
 * @param userId - User's unique ID
 * @param date - Entry date in YYYY-MM-DD format
 * @returns Entry content or undefined if not found
 */
export async function fetchEntryByDate(
  userId: string,
  date: string
): Promise<Array<{ content: string }>> {
  const { data, error } = await supabase
    .from("entries")
    .select("content")
    .eq("user_id", userId)
    .is("team_id", null)
    .eq("date", date);

  if (error) {
    throw new Error(`Failed to fetch entry: ${error.message}`);
  }

  return (data as Array<{ content: string }>) || [];
}

/**
 * Get all entries for a user
 * @param userId - User's unique ID
 * @returns Array of all entries with embeddings
 */
export async function getAllEntries(userId: string): Promise<
  Array<{
    id: string;
    date: string;
    content: string;
    embedding: string;
  }>
> {
  const entries: Array<{ id: string; date: string; content: string; embedding: string }> = [];
  const pageSize = 500;
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase
      .from("entries")
      .select("id, date, content, embedding")
      .eq("user_id", userId)
      .is("team_id", null)
      .order("date", { ascending: false })
      .order("id", { ascending: false })
      .range(offset, offset + pageSize - 1);
    if (error) throw new Error(`Failed to get entries: ${error.message}`);
    entries.push(...(data || []));
    if (!data || data.length < pageSize) return entries;
  }
}

/**
 * Calculate cosine similarity between two vectors
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  const dotProduct = a.reduce((sum, val, i) => sum + val * (b[i] ?? 0), 0);
  const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  return dotProduct / (magnitudeA * magnitudeB);
}

/**
 * Search entries by semantic similarity
 * @param userId - User's unique ID
 * @param queryEmbedding - Query vector (768 dimensions)
 * @param topK - Number of results to return
 * @returns Top K most similar entries with similarity scores
 */
export async function searchEntries(
  userId: string,
  queryEmbedding: number[],
  topK: number = 3
): Promise<
  Array<{
    date: string;
    content: string;
    similarity: number;
  }>
> {
  // Get all entries for this user
  const entries = await getAllEntries(userId);

  if (entries.length === 0) {
    return [];
  }

  // Calculate similarity for each entry
  const results = entries
    .map((entry) => {
      const embedding = JSON.parse(entry.embedding) as number[];
      const similarity = cosineSimilarity(queryEmbedding, embedding);
      return {
        date: entry.date,
        content: entry.content,
        similarity,
      };
    })
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK);

  return results;
}

/**
 * Get entries within a date range for summaries
 * @param userId - User's unique ID
 * @param startDate - Start date (YYYY-MM-DD)
 * @param endDate - End date (YYYY-MM-DD)
 * @returns Array of entries in date range
 */
export async function getEntriesInRange(
  userId: string,
  startDate: string,
  endDate: string
): Promise<
  Array<{
    date: string;
    content: string;
    embedding: string;
  }>
> {
  const { data, error } = await supabase
    .from("entries")
    .select("date, content, embedding")
    .eq("user_id", userId)
    .is("team_id", null)
    .gte("date", startDate)
    .lte("date", endDate)
    .order("date", { ascending: true });

  if (error) {
    throw new Error(`Failed to get entries in range: ${error.message}`);
  }

  return data || [];
}

/**
 * Save team entry
 */
export async function saveTeamEntry(
  userId: string,
  teamId: string,
  date: string,
  content: string,
  embedding: number[]
): Promise<void> {
  const { error } = await supabase.from("entries").insert({
    user_id: userId,
    team_id: teamId,
    date,
    content,
    embedding: JSON.stringify(embedding),
  });

  if (error) {
    throw new Error(`Failed to save team entry: ${error.message}`);
  }
}

/**
 * Get team entries
 */
export async function getTeamEntries(teamId: string) {
  const { data, error } = await supabase
    .from("entries")
    .select("id, date, content, embedding")
    .eq("team_id", teamId)
    .order("date", { ascending: false });

  if (error) {
    throw new Error(`Failed to get team entries: ${error.message}`);
  }

  return data || [];
}

/**
 * Search team entries
 */
export async function searchTeamEntries(
  teamId: string,
  queryEmbedding: number[],
  topK: number = 3
) {
  const entries = await getTeamEntries(teamId);

  if (entries.length === 0) {
    return [];
  }

  const results = entries
    .map((entry) => {
      const embedding = JSON.parse(entry.embedding) as number[];
      const similarity = cosineSimilarity(queryEmbedding, embedding);
      return {
        date: entry.date,
        content: entry.content,
        similarity,
      };
    })
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK);

  return results;
}
