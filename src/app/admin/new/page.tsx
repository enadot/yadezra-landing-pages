import NewPageForm from "@/components/admin/NewPageForm";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function NewPage() {
  const templates = await prisma.template.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true },
  });

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-brand-blue">דף נחיתה חדש</h1>
      <NewPageForm templates={templates} />
    </main>
  );
}
