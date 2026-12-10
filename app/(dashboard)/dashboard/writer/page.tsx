import Link from "next/link";
import { requireWriter } from "@/lib/auth/guards";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export const metadata = {
  title: "Writer dashboard",
};

export default async function WriterDashboardPage() {
  const { profile } = await requireWriter();

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.15em] text-accent mb-2">
          Writer dashboard
        </p>
        <h1 className="font-display text-4xl font-medium text-ink mb-2">
          Welcome, {profile.display_name}.
        </h1>
        <p className="text-ink-muted">
          This is where you&apos;ll submit articles, track submissions, and
          see feedback from our editors.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="font-display text-xl font-medium text-ink mb-2">
            Submit a new article
          </h2>
          <p className="text-sm text-ink-muted mb-4">
            Start a new draft. Upload your .docx, choose a category, and
            submit for editorial review.
          </p>
          <Button size="sm" disabled>
            New submission (Phase 5)
          </Button>
        </Card>

        <Card className="p-6">
          <h2 className="font-display text-xl font-medium text-ink mb-2">
            My submissions
          </h2>
          <p className="text-sm text-ink-muted mb-4">
            Track drafts, pending reviews, and published articles.
          </p>
          <Button size="sm" variant="secondary" disabled>
            View submissions (Phase 5)
          </Button>
        </Card>
      </div>

      <div className="mt-8 p-4 rounded-md bg-canvas-subtle border border-border">
        <p className="text-sm text-ink-muted">
          <strong className="text-ink">Note:</strong> The full writer dashboard
          — with .docx upload, draft management, and submission tracking — is
          built in <strong>Phase 5</strong>. For now, this page confirms you
          have writer access.
        </p>
      </div>

      <p className="mt-8 text-sm text-ink-muted">
        <Link href="/dashboard" className="text-accent hover:text-accent-hover transition-colors">
          ← Back to dashboard
        </Link>
      </p>
    </div>
  );
}