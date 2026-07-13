"use client";

import { useEffect, useState } from "react";
import { appendUtm } from "@/lib/utm";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

type Props = {
  donationUrl: string;
  pageSlug: string;
  tierAmount?: number;
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
};

/**
 * Donation CTA link: appends the current page's UTM params to the outgoing
 * donation URL and pushes a donation_click event to the dataLayer.
 */
export default function DonateLink({
  donationUrl,
  pageSlug,
  tierAmount,
  className,
  children,
  ariaLabel,
}: Props) {
  const [href, setHref] = useState(donationUrl || "#");

  useEffect(() => {
    if (donationUrl) {
      setHref(appendUtm(donationUrl, window.location.search));
    }
  }, [donationUrl]);

  function handleClick() {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: "donation_click",
      page_slug: pageSlug,
      ...(tierAmount !== undefined ? { tier_amount: tierAmount } : {}),
    });
  }

  return (
    <a
      href={href}
      onClick={handleClick}
      className={className}
      aria-label={ariaLabel}
      rel="noopener"
    >
      {children}
    </a>
  );
}
