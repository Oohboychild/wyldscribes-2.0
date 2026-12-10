"use client";

import { useActionState, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { registerAction, type AuthActionState } from "@/lib/auth/actions";
import { registerSchema, type RegisterInput } from "@/lib/validation/auth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { cn } from "@/lib/utils";

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState<AuthActionState, FormData>(
    registerAction,
    null
  );

  const [selectedRole, setSelectedRole] = useState<"reader" | "writer">("reader");

  const {
    register,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: "onSubmit",
    defaultValues: { role: "reader" },
  });

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <Label htmlFor="displayName">Display name</Label>
        <Input
          id="displayName"
          type="text"
          placeholder="How should we call you?"
          autoComplete="name"
          {...register("displayName")}
        />
        {errors.displayName && (
          <p className="text-sm text-danger mt-1.5">{errors.displayName.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          {...register("email")}
        />
        {errors.email && (
          <p className="text-sm text-danger mt-1.5">{errors.email.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          {...register("password")}
        />
        {errors.password && (
          <p className="text-sm text-danger mt-1.5">{errors.password.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="confirmPassword">Confirm password</Label>
        <Input
          id="confirmPassword"
          type="password"
          placeholder="Repeat password"
          autoComplete="new-password"
          {...register("confirmPassword")}
        />
        {errors.confirmPassword && (
          <p className="text-sm text-danger mt-1.5">{errors.confirmPassword.message}</p>
        )}
      </div>

      <div>
        <Label>I want to...</Label>
        <div className="grid grid-cols-2 gap-3">
          <label
            className={cn(
              "flex flex-col items-start gap-1 rounded-[var(--radius-sm)] border p-3 cursor-pointer transition-colors",
              selectedRole === "reader"
                ? "border-accent bg-accent-soft/20"
                : "border-border hover:bg-canvas-subtle"
            )}
          >
            <input
              type="radio"
              value="reader"
              {...register("role")}
              onChange={() => setSelectedRole("reader")}
              className="sr-only"
            />
            <span className="text-sm font-medium text-ink">Read</span>
            <span className="text-xs text-ink-muted">Discover and read articles</span>
          </label>

          <label
            className={cn(
              "flex flex-col items-start gap-1 rounded-[var(--radius-sm)] border p-3 cursor-pointer transition-colors",
              selectedRole === "writer"
                ? "border-accent bg-accent-soft/20"
                : "border-border hover:bg-canvas-subtle"
            )}
          >
            <input
              type="radio"
              value="writer"
              {...register("role")}
              onChange={() => setSelectedRole("writer")}
              className="sr-only"
            />
            <span className="text-sm font-medium text-ink">Write</span>
            <span className="text-xs text-ink-muted">Submit your own stories</span>
          </label>
        </div>
      </div>

      {state?.error && (
        <div className="rounded-md border border-danger/30 bg-danger/5 px-3 py-2">
          <p className="text-sm text-danger">{state.error}</p>
        </div>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending ? "Creating account..." : "Create account"}
      </Button>

      <p className="text-sm text-ink-muted text-center">
        Already have an account?{" "}
        <Link href="/login" className="text-accent hover:text-accent-hover transition-colors">
          Sign in
        </Link>
      </p>
    </form>
  );
}