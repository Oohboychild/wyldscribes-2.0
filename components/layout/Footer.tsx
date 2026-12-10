import Link from "next/link";
import { Container } from "@/components/ui/Container";

const footerLinks = {
  Platform: [
    { href: "/explore", label: "Explore Articles" },
    { href: "/categories", label: "Categories" },
    { href: "/writers", label: "For Writers" },
  ],
  Legal: [
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms & Conditions" },
    { href: "/mental-health-disclaimer", label: "Mental Health Disclaimer" },
  ],
};

// Computed once at module load — avoids Next.js 16 prerender warning.
const currentYear = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="border-t border-border bg-canvas-subtle/40">
      <Container>
        <div className="py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="font-display text-lg font-semibold text-ink mb-2">
              WyldScribes
            </h3>
            <p className="text-sm text-ink-muted leading-relaxed max-w-xs">
              Where every story finds its voice. A premium publishing platform for
              mental health, emotional well-being, and the human experience.
            </p>
          </div>

          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h4 className="text-sm font-medium text-ink mb-3">{heading}</h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-ink-muted hover:text-accent transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-border py-6">
          <p className="text-xs text-ink-muted text-center leading-relaxed">
            If you are in crisis or need immediate support, please contact your local
            emergency services or a crisis helpline in your region. WyldScribes is not
            a substitute for professional mental health care.
          </p>
        </div>

        <div className="border-t border-border py-6 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p className="text-xs text-ink-subtle">
            © {currentYear} WyldScribes. All rights reserved.
          </p>
          <p className="text-xs text-ink-subtle">Where Every Story Finds Its Voice.</p>
        </div>
      </Container>
    </footer>
  );
}