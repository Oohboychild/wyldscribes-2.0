import Link from "next/link";
import { requireAdmin } from "@/lib/auth/guards";
import { getAdminStats, getSubmissionQueue } from "@/lib/admin/queries";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export const metadata = {
  title: "Admin dashboard",
};

// Force dynamic rendering — this page reads the session and DB on every request.
export const instant = false;

export default async function AdminDashboardPage() {
  await requireAdmin();
  const [stats, queue] = await Promise.all([
    getAdminStats(),
    getSubmissionQueue(),
  ]);

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.15em] text-accent mb-2">
          Administration
        </p>
        <h1 className="font-display text-4xl font-medium text-ink">
          Editorial overview
        </h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <Card className="p-4">
          <p className="text-xs uppercase tracking-[0.15em] text-ink-muted mb-1">
            Awaiting review
          </p>
          <p className="font-display text-3xl font-medium text-ink">
            {stats.articles.submitted + stats.articles.under_review}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs uppercase tracking-[0.15em] text-ink-muted mb-1">
            Published
          </p>
          <p className="font-display text-3xl font-medium text-ink">
            {stats.articles.published}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs uppercase tracking-[0.15em] text-ink-muted mb-1">
            Total users
          </p>
          <p className="font-display text-3xl font-medium text-ink">
            {stats.users.total}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs uppercase tracking-[0.15em] text-ink-muted mb-1">
            Active categories
          </p>
          <p className="font-display text-3xl font-medium text-ink">
            {stats.categories.active}
          </p>
        </Card>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        <Link href="/admin/submissions">
          <Card hoverable className="p-5 h-full">
            <h3 className="font-display text-lg font-medium text-ink mb-1">
              Submission queue
            </h3>
            <p className="text-sm text-ink-muted">
              {stats.articles.submitted + stats.articles.under_review} article
              {stats.articles.submitted + stats.articles.under_review === 1
                ? ""
                : "s"}{" "}
              awaiting review
            </p>
          </Card>
        </Link>
        <Link href="/admin/categories">
          <Card hoverable className="p-5 h-full">
            <h3 className="font-display text-lg font-medium text-ink mb-1">
              Categories
            </h3>
            <p className="text-sm text-ink-muted">
              {stats.categories.total} total, {stats.categories.active} active
            </p>
          </Card>
        </Link>
        <Link href="/admin/users">
          <Card hoverable className="p-5 h-full">
            <h3 className="font-display text-lg font-medium text-ink mb-1">
              Users
            </h3>
            <p className="text-sm text-ink-muted">
              {stats.users.writer} writer
              {stats.users.writer === 1 ? "" : "s"}, {stats.users.admin} admin
              {stats.users.admin === 1 ? "" : "s"}
            </p>
          </Card>
        </Link>
      </div>

      {/* Recent submissions */}
      {queue.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-medium text-ink">
              Recent submissions
            </h2>
            <Link href="/admin/submissions">
              <Button variant="ghost" size="sm">
                View all →
              </Button>
            </Link>
          </div>
          <div className="space-y-2">
            {queue.slice(0, 3).map((article) => (
              <Link key={article.id} href={`/admin/submissions/${article.id}`}>
                <Card hoverable className="p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-medium text-ink truncate">
                        {article.title}
                      </h3>
                      <p className="text-xs text-ink-muted">
                        by{" "}
                        {Array.isArray(article.profiles)
                          ? article.profiles[0]?.display_name
                          : (article.profiles as { display_name: string } | null)
                              ?.display_name}
                        {" · "}
                        {article.word_count} words
                      </p>
                    </div>
                    <span className="text-xs text-ink-subtle shrink-0">
                      {article.status.replace("_", " ")}
                    </span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}