import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export const metadata = {
  title: "For Writers",
  description:
    "Share your story with readers who care. Submit writing about mental health, emotional well-being, and the human experience.",
};

export const instant = false;

export default function ForWritersPage() {
  return (
    <>
      <section className="py-20 md:py-28">
        <Container>
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-sm uppercase tracking-[0.15em] text-accent font-medium mb-6">
              For Writers
            </p>
            <h1 className="font-display text-5xl md:text-6xl font-medium text-ink leading-[1.05] mb-6">
              A place for your
              <br />
              voice to land.
            </h1>
            <p className="text-lg md:text-xl text-ink-muted leading-relaxed max-w-2xl mx-auto mb-10">
              Write about mental health, emotional well-being, or the quiet
              moments that shape who we are. Your words deserve readers.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/register">
                <Button size="lg">Create an account</Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="secondary">
                  I already have one
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-16 border-y border-border bg-canvas-subtle/30">
        <Container>
          <div className="max-w-3xl mx-auto">
            <h2 className="font-display text-3xl font-medium text-ink text-center mb-12">
              How it works
            </h2>
            <div className="space-y-8">
              {[
                {
                  step: "01",
                  title: "Create a writer account",
                  description:
                    "Register in under a minute. Choose the writer option during signup.",
                },
                {
                  step: "02",
                  title: "Draft your article",
                  description:
                    "Fill in title, description, and choose a category. Write your piece in Microsoft Word (.docx).",
                },
                {
                  step: "03",
                  title: "Submit for editorial review",
                  description:
                    "Upload your .docx file. Our editors review every submission for quality and appropriateness.",
                },
                {
                  step: "04",
                  title: "Get published",
                  description:
                    "Once approved, your article goes live. Readers can preview it, and purchase full access.",
                },
              ].map((item) => (
                <div key={item.step} className="flex gap-6 items-start">
                  <span className="font-display text-3xl text-accent font-medium shrink-0">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-medium text-ink mb-1">
                      {item.title}
                    </h3>
                    <p className="text-ink-muted leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container>
          <div className="max-w-3xl mx-auto">
            <h2 className="font-display text-3xl font-medium text-ink mb-6">
              What we publish
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="font-display text-lg font-medium text-ink mb-3">
                  We welcome
                </h3>
                <ul className="text-sm text-ink-muted space-y-2">
                  <li>✓ Personal stories and lived experience</li>
                  <li>✓ Reflections on mental health and healing</li>
                  <li>✓ Coping strategies and personal practices</li>
                  <li>✓ Emotional well-being and self-discovery</li>
                  <li>✓ Relationships and human connection</li>
                </ul>
              </Card>
              <Card className="p-6">
                <h3 className="font-display text-lg font-medium text-ink mb-3">
                  We do not publish
                </h3>
                <ul className="text-sm text-ink-muted space-y-2">
                  <li>× Medical advice or diagnostic claims</li>
                  <li>× Content that encourages self-harm</li>
                  <li>× Unverified medical misinformation</li>
                  <li>× Promotion of harmful practices</li>
                  <li>× Content that stigmatizes mental illness</li>
                </ul>
              </Card>
            </div>
            <p className="text-xs text-ink-subtle text-center mt-8 max-w-xl mx-auto leading-relaxed">
              WyldScribes is a publishing platform, not a medical service. All
              content is reviewed for safety and accuracy before publication.
              Writers are not automatically labeled as mental health professionals.
            </p>
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container>
          <div className="rounded-[var(--radius-xl)] bg-ink text-canvas p-12 md:p-16 text-center">
            <h2 className="font-display text-3xl md:text-4xl font-medium mb-4 text-canvas">
              Your story matters.
            </h2>
            <p className="text-canvas/70 leading-relaxed max-w-xl mx-auto mb-8">
              Whatever you have lived through, someone out there needs to read it.
              Share it with us.
            </p>
            <Link href="/register">
              <Button size="lg">Start writing</Button>
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}