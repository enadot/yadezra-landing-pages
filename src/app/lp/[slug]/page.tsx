import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { pageContentSchema, pageMetaSchema, type Section } from "@/lib/sections";
import { lpUrl } from "@/lib/siteOrigin";
import SectionRenderer from "@/components/sections/SectionRenderer";
import { buildJsonLd } from "@/lib/jsonld";

// ISR: pages are statically generated and revalidated on publish
export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  if (!process.env.DATABASE_URL) return [];
  try {
    const pages = await prisma.landingPage.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true },
    });
    return pages.map((p) => ({ slug: p.slug }));
  } catch {
    // DB unreachable at build time — pages will be generated on demand
    return [];
  }
}

async function getPublishedPage(slug: string) {
  const page = await prisma.landingPage.findUnique({ where: { slug } });
  if (!page || page.status !== "PUBLISHED") return null;
  return page;
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const page = await getPublishedPage(params.slug).catch(() => null);
  if (!page) return { robots: { index: false } };

  const meta = pageMetaSchema.safeParse(page.meta);
  const title = meta.success && meta.data.title ? meta.data.title : page.title;
  const description = meta.success ? meta.data.description : "";
  const ogImage = meta.success ? meta.data.ogImage : "";
  const canonical = lpUrl(page.slug);

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      locale: "he_IL",
      type: "website",
      siteName: "יד עזרא ושולמית",
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
  };
}

export default async function LandingPage({
  params,
}: {
  params: { slug: string };
}) {
  const page = await getPublishedPage(params.slug).catch(() => null);
  if (!page) notFound();

  const parsed = pageContentSchema.safeParse(page.content);
  if (!parsed.success) notFound();

  const jsonLd = buildJsonLd({
    slug: page.slug,
    title: page.title,
    donationUrl: page.donationUrl,
    sections: parsed.data.sections as Section[],
  });

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SectionRenderer
        content={parsed.data}
        pageSlug={page.slug}
        donationUrl={page.donationUrl}
      />
    </main>
  );
}
