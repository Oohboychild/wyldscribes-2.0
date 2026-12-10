import { requireAdmin } from "@/lib/auth/guards";
import { getAllCategories } from "@/lib/admin/queries";
import { Card } from "@/components/ui/Card";
import { CategoryRow } from "@/components/admin/CategoryRow";

export const metadata = {
  title: "Categories",
};

export default async function CategoriesPage() {
  await requireAdmin();
  const categories = await getAllCategories();

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.15em] text-accent mb-2">
          Administration
        </p>
        <h1 className="font-display text-3xl font-medium text-ink">
          Categories
        </h1>
        <p className="text-ink-muted mt-1">
          {categories.length} total, {categories.filter((c) => c.is_active).length} active
        </p>
      </div>

      <div className="space-y-2">
        {categories.map((cat) => (
          <CategoryRow
            key={cat.id}
            id={cat.id}
            name={cat.name}
            slug={cat.slug}
            isActive={cat.is_active}
            sortOrder={cat.sort_order}
          />
        ))}
      </div>
    </div>
  );
}