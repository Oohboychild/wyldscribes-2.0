"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { toggleCategoryActiveAction } from "@/lib/admin/actions";

export function CategoryRow({
  id,
  name,
  slug,
  isActive,
  sortOrder,
}: {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  sortOrder: number;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleToggle() {
    setError(null);
    startTransition(async () => {
      const result = await toggleCategoryActiveAction(id, !isActive);
      if (result?.error) setError(result.error);
      else router.refresh();
    });
  }

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-0.5">
            <h3 className="font-display text-base font-medium text-ink truncate">
              {name}
            </h3>
            {!isActive && (
              <span className="text-xs uppercase tracking-[0.1em] text-ink-subtle">
                Inactive
              </span>
            )}
          </div>
          <p className="text-xs text-ink-muted">
            {slug} · order {sortOrder}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {error && <span className="text-xs text-danger">{error}</span>}
          <Button
            onClick={handleToggle}
            disabled={isPending}
            variant={isActive ? "secondary" : "primary"}
            size="sm"
          >
            {isPending ? "..." : isActive ? "Deactivate" : "Reactivate"}
          </Button>
        </div>
      </div>
    </Card>
  );
}