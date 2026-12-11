import Link from "next/link";
import { Button } from "@/components/ui/Button";

interface ArticlePaywallProps {
  priceKes: number;
  isLoggedIn: boolean;
}

export function ArticlePaywall({ priceKes, isLoggedIn }: ArticlePaywallProps) {
  return (
    <div className="relative mt-8">
      <div className="absolute -top-32 left-0 right-0 h-32 bg-gradient-to-b from-transparent to-canvas pointer-events-none" />

      <div className="relative rounded-[var(--radius-lg)] border border-border bg-canvas-subtle/50 p-8 md:p-10 text-center">
        <p className="text-xs uppercase tracking-[0.15em] text-accent font-medium mb-3">
          Premium article
        </p>
        <h2 className="font-display text-2xl md:text-3xl font-medium text-ink mb-4">
          Continue reading for KES {priceKes.toFixed(0)}
        </h2>
        <p className="text-ink-muted leading-relaxed max-w-md mx-auto mb-6">
          This article is part of our premium collection. Purchase once to read
          the full piece and support the writer.
        </p>

        {isLoggedIn ? (
          <Button size="lg" disabled>
            Purchase (available in Phase 9)
          </Button>
        ) : (
          <div className="space-y-3">
            <Link href="/login">
              <Button size="lg">Sign in to purchase</Button>
            </Link>
            <p className="text-xs text-ink-subtle">
              New here?{" "}
              <Link
                href="/register"
                className="text-accent hover:text-accent-hover"
              >
                Create an account
              </Link>
            </p>
          </div>
        )}

        <p className="text-xs text-ink-subtle mt-6">
          One-time payment · Lifelong access · Secure M-Pesa
        </p>
      </div>
    </div>
  );
}