import { redirect } from "next/navigation";
import { getCurrentUser } from "./session";

/**
 * Redirects to /login if not authenticated.
 * Returns the user + profile on success.
 */
export async function requireUser() {
  const result = await getCurrentUser();
  if (!result) redirect("/login");
  return result;
}

/**
 * Requires role = 'writer' or 'admin'. Redirects otherwise.
 */
export async function requireWriter() {
  const result = await requireUser();
  if (result.profile.role !== "writer" && result.profile.role !== "admin") {
    redirect("/dashboard");
  }
  return result;
}

/**
 * Requires role = 'admin'. Redirects otherwise.
 */
export async function requireAdmin() {
  const result = await requireUser();
  if (result.profile.role !== "admin") {
    redirect("/dashboard");
  }
  return result;
}