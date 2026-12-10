"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { changeUserRoleAction } from "@/lib/admin/actions";

export function UserRoleSelect({
  userId,
  currentRole,
  isSelf,
}: {
  userId: string;
  currentRole: string;
  isSelf: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [role, setRole] = useState(currentRole);

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const newRole = e.target.value;
    if (newRole === role) return;

    setError(null);
    const previousRole = role;
    setRole(newRole); // Optimistic update

    startTransition(async () => {
      const formData = new FormData();
      formData.append("user_id", userId);
      formData.append("new_role", newRole);
      
      const result = await changeUserRoleAction(null, formData);
      
      if (result?.error) {
        setError(result.error);
        setRole(previousRole); // Revert on error
        e.target.value = previousRole; // Revert select input
      } else {
        router.refresh();
      }
    });
  }

  if (isSelf) {
    return (
      <span className="text-xs text-ink-subtle capitalize">
        {role} (you)
      </span>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <select
        value={role}
        onChange={handleChange}
        disabled={isPending}
        className="text-sm rounded-[var(--radius-sm)] border border-border bg-canvas px-2 py-1 text-ink disabled:opacity-50"
      >
        <option value="reader">Reader</option>
        <option value="writer">Writer</option>
        <option value="admin">Admin</option>
      </select>
      {error && (
        <span className="text-xs text-danger text-right max-w-[200px]">
          {error}
        </span>
      )}
    </div>
  );
}