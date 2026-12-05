import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";

dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!
);

/**
 * Create a new goal
 */
export async function createGoal(
  userId: string,
  title: string,
  description: string,
  deadline: string
): Promise<{ id: string; title: string }> {
  const { data, error } = await supabase
    .from("goals")
    .insert({
      user_id: userId,
      title,
      description,
      deadline,
      completed: false,
    })
    .select("id, title")
    .single();

  if (error) {
    throw new Error(`Failed to create goal: ${error.message}`);
  }

  return data;
}

/**
 * Get all goals for a user (personal goals only, excludes team goals)
 */
export async function getAllGoals(userId: string): Promise<
  Array<{
    id: string;
    title: string;
    description: string;
    deadline: string;
    completed: boolean;
    created_at: string;
  }>
> {
  const goals: Array<{ id: string; title: string; description: string; deadline: string; completed: boolean; created_at: string }> = [];
  const pageSize = 500;
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase
      .from("goals")
      .select("id, title, description, deadline, completed, created_at")
      .eq("user_id", userId)
      .is("team_id", null)
      .order("deadline", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + pageSize - 1);
    if (error) throw new Error(`Failed to get goals: ${error.message}`);
    goals.push(...(data || []));
    if (!data || data.length < pageSize) return goals;
  }
}

/**
 * Get a single goal by ID
 */
export async function getGoalById(
  userId: string,
  goalId: string
): Promise<{
  id: string;
  title: string;
  description: string;
  deadline: string;
  completed: boolean;
} | null> {
  const { data, error } = await supabase
    .from("goals")
    .select("id, title, description, deadline, completed")
    .eq("user_id", userId)
    .eq("id", goalId)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      return null;
    }
    throw new Error(`Failed to get goal: ${error.message}`);
  }

  return data;
}

/**
 * Update goal completion status
 */
export async function updateGoalStatus(
  userId: string,
  goalId: string,
  completed: boolean
): Promise<void> {
  const { data, error } = await supabase
    .from("goals")
    .update({ completed })
    .eq("user_id", userId)
    .is("team_id", null)
    .eq("id", goalId)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to update goal: ${error.message}`);
  }
  if (!data) throw new Error("Goal not found.");
}

/**
 * Delete a goal
 */
export async function deleteGoal(
  userId: string,
  goalId: string
): Promise<void> {
  const { error } = await supabase
    .from("goals")
    .delete()
    .eq("user_id", userId)
    .eq("id", goalId);

  if (error) {
    throw new Error(`Failed to delete goal: ${error.message}`);
  }
}

/**
 * Create team goal
 */
export async function createTeamGoal(
  userId: string,
  teamId: string,
  title: string,
  description: string,
  deadline: string
) {
  const { data, error } = await supabase
    .from("goals")
    .insert({
      user_id: userId,
      team_id: teamId,
      title,
      description,
      deadline,
      completed: false,
    })
    .select("id, title")
    .single();

  if (error) {
    throw new Error(`Failed to create team goal: ${error.message}`);
  }

  return data;
}

/**
 * Get all team goals
 */
export async function getTeamGoals(teamId: string) {
  const { data, error } = await supabase
    .from("goals")
    .select("id, title, description, deadline, completed, created_at")
    .eq("team_id", teamId)
    .order("deadline", { ascending: true });

  if (error) {
    throw new Error(`Failed to get team goals: ${error.message}`);
  }

  return data || [];
}

/**
 * Update team goal completion status
 */
export async function updateTeamGoalCompleted(
  teamId: string,
  goalId: string,
  completed: boolean
) {
  const { data, error } = await supabase
    .from("goals")
    .update({ completed })
    .eq("team_id", teamId)
    .eq("id", goalId)
    .select("id, title, completed")
    .single();

  if (error) {
    throw new Error(`Failed to update goal: ${error.message}`);
  }

  return data;
}
