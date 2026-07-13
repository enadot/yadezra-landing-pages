export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { pageContentSchema } from "@/lib/sections";
import SectionRenderer from "@/components/sections/SectionRenderer";

export const metadata = { robots: { index: false } };

export default async function PreviewPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { device?: string };
}) {
  const page = await prisma.landingPage.findUnique({ where: { id: params.id } });
  if (!page) notFound();

  const parsed = pageContentSchema.safeParse(page.content);
  if (!parsed.success) {
    return <p className="p-8 text-red-600">תוכן הדף אינו תקין: {parsed.error.message}</p>;
  }

  const mobile = searchParams.device === "mobile";
  const content = (
    <SectionRenderer
      content={parsed.data}
      pageSlug={page.slug}
      donationUrl={page.donationUrl}
    />
  );

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="sticky top-0 z-20 flex items-center justify-between bg-slate-900 px-4 py-2 text-sm text-white">
        <span>
          תצוגה מקדימה · {page.title} ({page.status === "PUBLISHED" ? "מפורסם" : "טיוטה"})
        </span>
        <span className="flex gap-3">
          <Link href={`/admin/preview/${page.id}`} className={!mobile ? "font-bold text-brand-orange" : ""}>
            🖥️ דסקטופ
          </Link>
          <Link href={`/admin/preview/${page.id}?device=mobile`} className={mobile ? "font-bold text-brand-orange" : ""}>
            📱 מובייל
          </Link>
          <Link href={`/admin/pages/${page.id}`} className="underline">
            חזרה לעריכה
          </Link>
        </span>
      </div>
      {mobile ? (
        <div className="flex justify-center py-6">
          <div className="h-[750px] w-[390px] overflow-y-auto rounded-[2rem] border-8 border-slate-800 bg-white shadow-2xl">
            <main>{content}</main>
          </div>
        </div>
      ) : (
        <main className="bg-white">{content}</main>
      )}
    </div>
  );
}
