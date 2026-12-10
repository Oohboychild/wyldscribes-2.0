import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata = {
  title: "Create account",
};

export default function RegisterPage() {
  return (
    <section className="py-16 md:py-24">
      <Container size="narrow">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <Link href="/" className="font-display text-2xl font-semibold text-ink hover:text-accent transition-colors">
              WyldScribes
            </Link>
            <h1 className="font-display text-3xl font-medium text-ink mt-6 mb-2">
              Create your account
            </h1>
            <p className="text-ink-muted">A place for readers and writers alike</p>
          </div>
          <RegisterForm />
        </div>
      </Container>
    </section>
  );
}