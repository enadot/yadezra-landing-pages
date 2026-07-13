import DonateLink from "@/components/lp/DonateLink";
import type { z } from "zod";
import type { finalCtaContent } from "@/lib/sections";

type Props = {
  content: z.infer<typeof finalCtaContent>;
  pageSlug: string;
  donationUrl: string;
};

export default function FinalCta({ content, pageSlug, donationUrl }: Props) {
  return (
    <section
      className="bg-gradient-to-b from-brand-blue to-brand-blue-dark py-14 text-center text-white sm:py-20"
      aria-labelledby="final-cta-title"
    >
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-5 px-4">
        <h2 id="final-cta-title" className="text-2xl font-extrabold sm:text-4xl">
          {content.headline}
        </h2>
        {content.subtext && <p className="text-lg text-blue-100">{content.subtext}</p>}
        <DonateLink
          donationUrl={donationUrl}
          pageSlug={pageSlug}
          className="rounded-full bg-brand-orange px-10 py-4 text-xl font-bold text-white shadow-xl transition hover:bg-brand-orange-dark focus:outline-none focus:ring-4 focus:ring-orange-300"
          ariaLabel={content.ctaLabel}
        >
          {content.ctaLabel}
        </DonateLink>
      </div>
    </section>
  );
}
