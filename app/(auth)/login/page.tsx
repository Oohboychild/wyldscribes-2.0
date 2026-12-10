import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <section className="py-16 md:py-24">
      <Container size="narrow">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <Link href="/" className="font-display text-2xl font-semibold text-ink hover:text-accent transition-colors">
              WyldScribes
            </Link>
            <h1 className="font-display text-3xl font-medium text-ink mt-6 mb-2">
              Welcome back
            </h1>
            <p className="text-ink-muted">Sign in to continue reading and writing</p>
          </div>
          <LoginForm />
        </div>
      </Container>
    </section>
  );
}