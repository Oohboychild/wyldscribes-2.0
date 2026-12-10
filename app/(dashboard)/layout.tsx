import { requireUser } from "@/lib/auth/guards";
import { Container } from "@/components/ui/Container";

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