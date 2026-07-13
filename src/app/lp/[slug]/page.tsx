import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getPublishedPage, buildLpMetadata } from "@/lib/lpData";
import LandingPageView from "@/components/lp/LandingPageView";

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

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  return buildLpMetadata(params.slug);
}

export default async function LandingPage({
  params,
}: {
  params: { slug: string };
}) {
  const page = await getPublishedPage(params.slug);
  if (!page) notFound();
  return <LandingPageView page={page} variant="a" />;
}
