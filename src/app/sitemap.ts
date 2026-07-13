import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { lpUrl } from "@/lib/siteOrigin";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!process.env.DATABASE_URL) return [];
  try {
    const pages = await prisma.landingPage.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    });
    return pages.map((page) => ({
      url: lpUrl(page.slug),
      lastModified: page.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
  } catch {
    return [];
  }
}
