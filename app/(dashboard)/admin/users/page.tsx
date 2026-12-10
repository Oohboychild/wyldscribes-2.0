import { requireAdmin } from "@/lib/auth/guards";
import { getAllUsers } from "@/lib/admin/queries";
import { Card } from "@/components/ui/Card";
import { UserRoleSelect } from "@/components/admin/UserRoleSelect";

export const metadata = {
  title: "Users",
};

export default async function UsersPage() {
  const { user: currentUser } = await requireAdmin();
  const users = await getAllUsers();

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.15em] text-accent mb-2">
          Administration
        </p>
        <h1 className="font-display text-3xl font-medium text-ink">
          Users
        </h1>
        <p className="text-ink-muted mt-1">{users.length} total</p>
      </div>

      <div className="space-y-2">
        {users.map((user) => (
          <Card key={user.id} className="p-4">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-ink truncate">
                  {user.display_name}
                  {user.is_verified_professional && (
                    <span className="ml-2 text-xs text-success">✓ Verified</span>
                  )}
                </p>
                <p className="text-xs text-ink-subtle">
                  Joined{" "}
                  {new Date(user.created_at).toLocaleDateString("en-KE", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
              <UserRoleSelect
                userId={user.id}
                currentRole={user.role}
                isSelf={user.id === currentUser.id}
              />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}