"use client";

import { useEffect } from "react";

/** Reports which A/B variant was served, for attribution in GTM/analytics. */
export default function AbTracker({
  pageSlug,
  variant,
}: {
  pageSlug: string;
  variant: "a" | "b";
}) {
  useEffect(() => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "ab_variant", page_slug: pageSlug, variant });
  }, [pageSlug, variant]);
  return null;
}
