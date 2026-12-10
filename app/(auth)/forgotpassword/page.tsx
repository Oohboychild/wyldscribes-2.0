"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import {
  forgotPasswordAction,
  type AuthActionState,
} from "@/lib/auth/actions";

export default function ForgotPasswordPage() {
  const [state, formAction, isPending] = useActionState<AuthActionState, FormData>(
    forgotPasswordAction,
    null
  );

  return (
    <section className="py-16 md:py-24">
      <Container size="narrow">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <Link href="/" className="font-display text-2xl font-semibold text-ink hover:text-accent transition-colors">
              WyldScribes
            </Link>
            <h1 className="font-display text-3xl font-medium text-ink mt-6 mb-2">
              Reset password
            </h1>
            <p className="text-ink-muted">
              Enter your email and we&apos;ll send you a reset link
            </p>
          </div>

          {state?.success ? (
            <div className="rounded-md border border-success/30 bg-success/5 px-4 py-3 text-center">
              <p className="text-sm text-success">
                If an account exists with that email, a reset link has been sent.
              </p>
            </div>
          ) : (
            <form action={formAction} className="space-y-5">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  name="email"
                  required
                />
              </div>

              {state?.error && (
                <div className="rounded-md border border-danger/30 bg-danger/5 px-3 py-2">
                  <p className="text-sm text-danger">{state.error}</p>
                </div>
              )}

              <Button type="submit" size="lg" className="w-full" disabled={isPending}>
                {isPending ? "Sending..." : "Send reset link"}
              </Button>
            </form>
          )}

          <p className="text-sm text-ink-muted text-center mt-6">
            <Link href="/login" className="text-accent hover:text-accent-hover transition-colors">
              Back to sign in
            </Link>
          </p>
        </div>
      </Container>
    </section>
  );
}