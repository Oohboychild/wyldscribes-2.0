import Link from "next/link";
import { cn } from "@/lib/utils";

interface CategoryPillProps {
  category: { name: string; slug: string };
  isActive?: boolean;
}

export function CategoryPill({ category, isActive = false }: CategoryPillProps) {
  return (
    <Link
      href={`/explore?category=${category.slug}`}
      className={cn(
        "px-4 py-2 text-sm rounded-full border transition-colors",
        isActive
          ? "bg-accent text-white border-accent"
          : "bg-canvas text-ink-muted border-border hover:text-accent hover:border-accent"
      )}
    >
      {category.name}
    </Link>
  );
}