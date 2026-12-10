import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const categories = [
  { name: "Anxiety & Stress", slug: "anxiety-stress" },
  { name: "Depression", slug: "depression" },
  { name: "Relationships", slug: "relationships" },
  { name: "Self-Discovery", slug: "self-discovery" },
  { name: "Trauma & Healing", slug: "trauma-healing" },
  { name: "Coping Strategies", slug: "coping-strategies" },
  { name: "Personal Stories", slug: "personal-stories" },
  { name: "Workplace Mental Health", slug: "workplace-mental-health" },
];

export default function HomePage() {
  return (
    <>
      {/* ── Hero ─────────────────────────────────────── */}
      <section className="py-24 md:py-32">
        <Container>
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-sm uppercase tracking-[0.15em] text-accent font-medium mb-6">
              A publishing platform for the human experience
            </p>
            <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-medium text-ink leading-[1.05] mb-6">
              Where every story
              <br />
              finds its voice.
            </h1>
            <p className="text-lg md:text-xl text-ink-muted leading-relaxed max-w-2xl mx-auto mb-10">
              Read honest, thoughtful stories about mental health, emotional
              well-being, and the quiet moments that shape who we are.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/explore">
                <Button size="lg">Explore Articles</Button>
              </Link>
              <Link href="/writers">
                <Button size="lg" variant="secondary">
                  Become a Writer
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* ── Categories strip ─────────────────────────── */}
      <section className="py-12 border-y border-border bg-canvas-subtle/30">
        <Container>
          <p className="text-xs uppercase tracking-[0.15em] text-ink-muted mb-6 text-center">
            Explore by topic
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className="px-4 py-2 text-sm rounded-full border border-border bg-canvas text-ink-muted hover:text-accent hover:border-accent transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* ── For Readers / For Writers ──────────────────── */}
      <section className="py-24">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="p-8 md:p-10">
              <p className="text-xs uppercase tracking-[0.15em] text-accent mb-3">
                For Readers
              </p>
              <h2 className="font-display text-2xl md:text-3xl font-medium text-ink mb-4">
                Stories that meet you where you are.
              </h2>
              <p className="text-ink-muted leading-relaxed mb-6">
                Discover thoughtful writing on the things that matter most.
                Read a preview for free, or purchase full access to stories
                that speak to you.
              </p>
              <Link
                href="/explore"
                className="text-sm font-medium text-accent hover:text-accent-hover transition-colors"
              >
                Browse articles →
              </Link>
            </Card>

            <Card className="p-8 md:p-10">
              <p className="text-xs uppercase tracking-[0.15em] text-accent mb-3">
                For Writers
              </p>
              <h2 className="font-display text-2xl md:text-3xl font-medium text-ink mb-4">
                A place for your voice to land.
              </h2>
              <p className="text-ink-muted leading-relaxed mb-6">
                Submit your writing for editorial review. Reach readers who care
                about the same things you do. Share what you have learned along
                the way.
              </p>
              <Link
                href="/writers"
                className="text-sm font-medium text-accent hover:text-accent-hover transition-colors"
              >
                Start writing →
              </Link>
            </Card>
          </div>
        </Container>
      </section>

      {/* ── Final CTA ─────────────────────────────────── */}
      <section className="pb-24 pt-8">
        <Container>
          <div className="rounded-[var(--radius-xl)] bg-ink text-canvas p-12 md:p-16 text-center">
            <h2 className="font-display text-3xl md:text-4xl font-medium mb-4 text-canvas">
              Every story deserves a reader.
            </h2>
            <p className="text-canvas/70 leading-relaxed max-w-xl mx-auto mb-8">
              Whether you are here to read, to write, or simply to feel less alone —
              there is a place for you at WyldScribes.
            </p>
            <Link href="/register">
              <Button size="lg">Join WyldScribes</Button>
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}