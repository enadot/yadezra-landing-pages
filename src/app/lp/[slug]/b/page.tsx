import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedPage, buildLpMetadata } from "@/lib/lpData";
import LandingPageView from "@/components/lp/LandingPageView";

/**
 * Variant B of a landing page — served via middleware rewrite for the
 * 50% "b" bucket. Canonical stays on the main URL, so search engines
 * see one page. Falls back to variant A content when no variantB exists.
 */
export const revalidate = 3600;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  return buildLpMetadata(params.slug);
}

export default async function LandingPageVariantB({
  params,
}: {
  params: { slug: string };
}) {
  const page = await getPublishedPage(params.slug);
  if (!page) notFound();
  return <LandingPageView page={page} variant="b" />;
}
