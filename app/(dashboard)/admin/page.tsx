import { requireAdmin } from "@/lib/auth/guards";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export const metadata = {
  title: "Admin dashboard",
};

export default async function AdminPage() {
  const { profile } = await requireAdmin();

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.15em] text-accent mb-2">
          Administration
        </p>
        <h1 className="font-display text-4xl font-medium text-ink mb-2">
          Admin overview
        </h1>
        <p className="text-ink-muted">
          Signed in as {profile.display_name} (admin).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="font-display text-xl font-medium text-ink mb-2">
            Moderation queue
          </h2>
          <p className="text-sm text-ink-muted mb-4">
            Review submitted articles, approve or request revisions.
          </p>
          <Button size="sm" disabled>
            Coming in Phase 7
          </Button>
        </Card>

        <Card className="p-6">
          <h2 className="font-display text-xl font-medium text-ink mb-2">
            User management
          </h2>
          <p className="text-sm text-ink-muted mb-4">
            Manage readers, writers, and platform roles.
          </p>
          <Button size="sm" disabled>
            Coming in Phase 7
          </Button>
        </Card>

        <Card className="p-6">
          <h2 className="font-display text-xl font-medium text-ink mb-2">
            Category management
          </h2>
          <p className="text-sm text-ink-muted mb-4">
            Create, edit, or deactivate article categories.
          </p>
          <Button size="sm" disabled>
            Coming in Phase 7
          </Button>
        </Card>

        <Card className="p-6">
          <h2 className="font-display text-xl font-medium text-ink mb-2">
            Platform analytics
          </h2>
          <p className="text-sm text-ink-muted mb-4">
            View readership, revenue, and platform growth.
          </p>
          <Button size="sm" disabled>
            Coming in Phase 14
          </Button>
        </Card>
      </div>
    </div>
  );
}