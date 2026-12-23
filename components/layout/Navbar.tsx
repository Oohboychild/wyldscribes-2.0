import Link from "next/link";
import { connection } from "next/server";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { getCurrentUser } from "@/lib/auth/session";
import { logoutAction } from "@/lib/auth/actions";

const navLinks = [
  { href: "/explore", label: "Explore" },
  { href: "/categories", label: "Categories" },
  { href: "/writers", label: "For Writers" },
];

export async function Navbar() {
  // Force request-time rendering before the session read.
  // getCurrentUser() calls Supabase which internally reads Date.now().
  // Without connection(), Next.js tries to prerender this and aborts.
  await connection();

  const session = await getCurrentUser();

  return (
    <header className="border-b border-border bg-canvas/80 backdrop-blur-sm sticky top-0 z-50">
      <Container>
        <div className="flex h-16 items-center justify-between">
          <Link
            href="/"
            className="font-display text-xl font-semibold text-ink hover:text-accent transition-colors"
          >
            WyldScribes
          </Link>

          <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-ink-muted hover:text-ink transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {session ? (
              <>
                <Link
                  href="/dashboard"
                  className="hidden sm:inline-block text-sm text-ink-muted hover:text-ink transition-colors"
                >
                  {session.profile.display_name}
                </Link>
                <form action={logoutAction}>
                  <Button size="sm" variant="secondary" type="submit">
                    Log out
                  </Button>
                </form>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden sm:inline-block text-sm text-ink-muted hover:text-ink transition-colors"
                >
                  Log in
                </Link>
                <Link href="/register">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </Container>
    </header>
  );
}
