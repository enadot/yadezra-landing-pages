import type { Section } from "@/lib/sections";
import { lpUrl, siteOrigin } from "@/lib/siteOrigin";

const ORG = {
  "@type": "NGO",
  name: "יד עזרא ושולמית",
  alternateName: "Yad Ezra V'Shulamit",
  url: "https://www.yadezra.org.il",
  description:
    "עמותה ישראלית לביטחון תזונתי: חלוקת סלי מזון שבועיים למשפחות נזקקות, ארוחות חמות לילדים ולקשישים ותמיכה באלמנות ובניצולי שואה.",
};

type Args = {
  slug: string;
  title: string;
  donationUrl: string;
  sections: Section[];
};

/**
 * schema.org JSON-LD: NGO + DonateAction on every page, FAQPage when a
 * visible FAQ section exists. Explicit structured data matters for GEO.
 */
export function buildJsonLd({ slug, title, donationUrl, sections }: Args) {
  const graph: Record<string, unknown>[] = [
    {
      ...ORG,
      potentialAction: {
        "@type": "DonateAction",
        name: title,
        target: donationUrl || lpUrl(slug),
      },
    },
  ];

  const faq = sections.find((s) => s.type === "faq" && s.visible);
  if (faq && faq.type === "faq") {
    graph.push({
      "@type": "FAQPage",
      mainEntity: faq.content.items.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export { ORG, siteOrigin };
