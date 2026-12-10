import Link from "next/link";
import { Container } from "@/components/ui/Container";

export const metadata = {
  title: "Check your email",
};

export default function RegisterConfirmPage() {
  return (
    <section className="py-16 md:py-24">
      <Container size="narrow">
        <div className="max-w-md mx-auto text-center">
          <h1 className="font-display text-3xl font-medium text-ink mb-4">
            Check your email
          </h1>
          <p className="text-ink-muted leading-relaxed mb-8">
            We&apos;ve sent you a confirmation link. Click it to verify your
            email and activate your account.
          </p>
          <Link
            href="/login"
            className="text-sm font-medium text-accent hover:text-accent-hover transition-colors"
          >
            Back to sign in →
          </Link>
        </div>
      </Container>
    </section>
  );
}