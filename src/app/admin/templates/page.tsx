export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import TemplatesList from "@/components/admin/TemplatesList";

export default async function TemplatesPage() {
  const templates = await prisma.template.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, program: true, audience: true, createdAt: true },
  });

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold text-brand-blue">תבניות</h1>
      <p className="mb-6 text-sm text-slate-500">
        תבנית נשמרת מתוך דף קיים (בכפתור &quot;שמירה כתבנית&quot; בעורך) ומשמשת ליצירת דפים חדשים.
      </p>
      <TemplatesList
        templates={templates.map((t) => ({ ...t, createdAt: t.createdAt.toISOString() }))}
      />
    </main>
  );
}
