import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { pageMetaSchema } from "@/lib/sections";
import { lpUrl } from "@/lib/siteOrigin";

export async function getPublishedPage(slug: string) {
  const page = await prisma.landingPage
    .findUnique({ where: { slug } })
    .catch(() => null);
  if (!page || page.status !== "PUBLISHED") return null;
  return page;
}

export async function buildLpMetadata(slug: string): Promise<Metadata> {
  const page = await getPublishedPage(slug);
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
