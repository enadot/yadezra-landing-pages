import Image from "next/image";
import DonateLink from "@/components/lp/DonateLink";
import type { z } from "zod";
import type { heroContent } from "@/lib/sections";

type Props = {
  content: z.infer<typeof heroContent>;
  pageSlug: string;
  donationUrl: string;
};

export default function Hero({ content, pageSlug, donationUrl }: Props) {
  return (
    <header className="relative bg-brand-blue text-white">
      {content.image && (
        <div className="absolute inset-0">
          <Image
            src={content.image}
            alt=""
            fill
            priority
            className="object-cover opacity-30"
            sizes="100vw"
          />
        </div>
      )}
      <div className="relative mx-auto flex max-w-3xl flex-col items-center gap-6 px-4 py-16 text-center sm:py-24">
        <h1 className="text-3xl font-extrabold leading-tight sm:text-5xl">
          {content.headline}
        </h1>
        <p className="max-w-xl text-lg text-blue-100 sm:text-xl">
          {content.subheadline}
        </p>
        <DonateLink
          donationUrl={donationUrl}
          pageSlug={pageSlug}
          className="rounded-full bg-brand-orange px-8 py-4 text-lg font-bold text-white shadow-lg transition hover:bg-brand-orange-dark focus:outline-none focus:ring-4 focus:ring-orange-300"
          ariaLabel={content.ctaLabel}
        >
          {content.ctaLabel}
        </DonateLink>
      </div>
    </header>
  );
}
