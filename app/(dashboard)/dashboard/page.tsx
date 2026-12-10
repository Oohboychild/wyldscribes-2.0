import Link from "next/link";
import { requireUser } from "@/lib/auth/guards";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const { profile } = await requireUser();

  const greeting =
    profile.role === "writer"
      ? "Your writing space"
      : profile.role === "admin"
      ? "Admin overview"
      : "Your reading space";

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="font-display text-4xl font-medium text-ink mb-2">
          {greeting}
        </h1>
        <p className="text-ink-muted">
          Welcome back, {profile.display_name}.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {profile.role !== "admin" && (
          <Card className="p-6">
            <h2 className="font-display text-xl font-medium text-ink mb-2">
              Continue reading
            </h2>
            <p className="text-sm text-ink-muted mb-4">
              Pick up where you left off. Your bookmarks and reading history
              will appear here once you start exploring.
            </p>
            <Link href="/explore">
              <Button size="sm" variant="secondary">Explore articles</Button>
            </Link>
          </Card>
        )}

        {(profile.role === "writer" || profile.role === "admin") && (
          <Card className="p-6">
            <h2 className="font-display text-xl font-medium text-ink mb-2">
              Your submissions
            </h2>
            <p className="text-sm text-ink-muted mb-4">
              Submit a new article, track your drafts, or check feedback from
              our editors.
            </p>
            <Link href="/dashboard/writer">
              <Button size="sm">Writer dashboard</Button>
            </Link>
          </Card>
        )}

        {profile.role === "admin" && (
          <Card className="p-6">
            <h2 className="font-display text-xl font-medium text-ink mb-2">
              Editorial queue
            </h2>
            <p className="text-sm text-ink-muted mb-4">
              Review submissions, approve articles, and manage categories.
            </p>
            <Link href="/admin">
              <Button size="sm">Admin dashboard</Button>
            </Link>
          </Card>
        )}
      </div>
    </div>
  );
}