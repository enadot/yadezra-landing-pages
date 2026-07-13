import type { LandingPage } from "@prisma/client";
import { notFound } from "next/navigation";
import { pageContentSchema, type Section } from "@/lib/sections";
import { buildJsonLd } from "@/lib/jsonld";
import SectionRenderer from "@/components/sections/SectionRenderer";
import AbTracker from "./AbTracker";

/**
 * Shared server-rendered body for both A/B variants of a landing page.
 * Variant B falls back to the main content when no variantB is stored.
 */
export default function LandingPageView({
  page,
  variant,
}: {
  page: LandingPage;
  variant: "a" | "b";
}) {
  const raw = variant === "b" && page.variantB ? page.variantB : page.content;
  const parsed = pageContentSchema.safeParse(raw);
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
      <AbTracker pageSlug={page.slug} variant={variant} />
      <SectionRenderer
        content={parsed.data}
        pageSlug={page.slug}
        donationUrl={page.donationUrl}
      />
    </main>
  );
}
