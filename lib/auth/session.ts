import { createClient } from "@/lib/supabase/server";

/**
 * Returns the current authenticated user (from Supabase Auth) with their profile.
 * Returns null if not logged in.
 */
export async function getCurrentUser() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) return null;

  return { user, profile };
}