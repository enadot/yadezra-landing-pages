import DonateLink from "@/components/lp/DonateLink";
import type { z } from "zod";
import type { donationTiersContent } from "@/lib/sections";

type Props = {
  content: z.infer<typeof donationTiersContent>;
  pageSlug: string;
  donationUrl: string;
};

export default function DonationTiers({ content, pageSlug, donationUrl }: Props) {
  return (
    <section className="bg-white py-12 sm:py-16" aria-labelledby="tiers-title">
      <div className="mx-auto max-w-4xl px-4">
        <h2 id="tiers-title" className="mb-8 text-center text-2xl font-bold text-brand-blue sm:text-3xl">
          {content.title}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-3">
          {content.tiers.map((tier, i) => (
            <li key={i} className="h-full">
              <DonateLink
                donationUrl={donationUrl}
                pageSlug={pageSlug}
                tierAmount={tier.amount}
                ariaLabel={`תרומה של ${tier.amount} שקלים — ${tier.description}`}
                className={`flex h-full flex-col items-center gap-2 rounded-2xl border-2 p-6 text-center transition hover:shadow-md focus:outline-none focus:ring-4 focus:ring-orange-200 ${
                  tier.highlighted
                    ? "border-brand-orange bg-orange-50"
                    : "border-slate-200 bg-white hover:border-brand-blue"
                }`}
              >
                {tier.highlighted && (
                  <span className="rounded-full bg-brand-orange px-3 py-0.5 text-xs font-bold text-white">
                    הכי נבחר
                  </span>
                )}
                <span className="text-3xl font-extrabold text-brand-blue">
                  {tier.amount}₪
                </span>
                <span className="text-sm leading-snug text-slate-600">
                  {tier.description}
                </span>
              </DonateLink>
            </li>
          ))}
        </ul>
        <div className="mt-8 text-center">
          <DonateLink
            donationUrl={donationUrl}
            pageSlug={pageSlug}
            className="inline-block rounded-full bg-brand-orange px-8 py-4 text-lg font-bold text-white shadow-lg transition hover:bg-brand-orange-dark focus:outline-none focus:ring-4 focus:ring-orange-300"
            ariaLabel={content.ctaLabel}
          >
            {content.ctaLabel}
          </DonateLink>
        </div>
      </div>
    </section>
  );
}
