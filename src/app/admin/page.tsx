export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import PagesTable from "@/components/admin/PagesTable";

export default async function AdminDashboard() {
  const pages = await prisma.landingPage.findMany({
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      status: true,
      program: true,
      audience: true,
      updatedAt: true,
    },
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-brand-blue">דפי נחיתה</h1>
      <PagesTable
        pages={pages.map((p) => ({ ...p, updatedAt: p.updatedAt.toISOString() }))}
      />
    </main>
  );
}
