import { requireUser } from "@/lib/auth/guards";
import { Container } from "@/components/ui/Container";

// Force dynamic rendering — this layout reads the session on every request.
// Without this, Next.js 16 can cache the layout and serve stale auth state.
export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUser();

  return (
    <section className="py-12">
      <Container>{children}</Container>
    </section>
  );
}