export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { pageContentSchema, pageMetaSchema } from "@/lib/sections";
import PageEditor, { type EditorPage } from "@/components/admin/editor/PageEditor";
import PageTools from "@/components/admin/PageTools";

export default async function EditPage({ params }: { params: { id: string } }) {
  const page = await prisma.landingPage.findUnique({
    where: { id: params.id },
    include: {
      versions: {
        orderBy: { createdAt: "desc" },
        take: 20,
        select: { id: true, createdAt: true },
      },
    },
  });
  if (!page) notFound();

  const content = pageContentSchema.safeParse(page.content);
  const meta = pageMetaSchema.safeParse(page.meta ?? {});

  const editorPage: EditorPage = {
    id: page.id,
    slug: page.slug,
    title: page.title,
    status: page.status,
    donationUrl: page.donationUrl,
    program: page.program,
    audience: page.audience,
    meta: meta.success ? meta.data : { title: "", description: "", ogImage: "" },
    sections: content.success ? content.data.sections : [],
    variantB: (() => {
      const parsed = pageContentSchema.safeParse(page.variantB);
      return parsed.success ? parsed.data : null;
    })(),
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand-blue">{page.title}</h1>
          <p className="text-sm text-slate-500" dir="ltr">
            /lp/{page.slug} · {page.program} · {page.audience === "HAREDI" ? "חרדי" : "כללי"}
          </p>
        </div>
        <PageTools
          pageId={page.id}
          slug={page.slug}
          status={page.status}
          adCopy={page.adCopy as string[] | null}
          versions={page.versions.map((v) => ({
            id: v.id,
            createdAt: v.createdAt.toISOString(),
          }))}
        />
      </div>
      <PageEditor initial={editorPage} />
    </main>
  );
}
