import type { PageContent } from "@/lib/sections";
import { sortedVisibleSections } from "@/lib/sections";
import Hero from "./Hero";
import ProblemStory from "./ProblemStory";
import ImpactNumbers from "./ImpactNumbers";
import DonationTiers from "./DonationTiers";
import Testimonial from "./Testimonial";
import HowItWorks from "./HowItWorks";
import Faq from "./Faq";
import FinalCta from "./FinalCta";
import Footer from "./Footer";

type Props = {
  content: PageContent;
  pageSlug: string;
  donationUrl: string;
};

export default function SectionRenderer({ content, pageSlug, donationUrl }: Props) {
  const cta = { pageSlug, donationUrl };
  return (
    <>
      {sortedVisibleSections(content).map((section, i) => {
        switch (section.type) {
          case "hero":
            return <Hero key={i} content={section.content} {...cta} />;
          case "problemStory":
            return <ProblemStory key={i} content={section.content} />;
          case "impactNumbers":
            return <ImpactNumbers key={i} content={section.content} />;
          case "donationTiers":
            return <DonationTiers key={i} content={section.content} {...cta} />;
          case "testimonial":
            return <Testimonial key={i} content={section.content} />;
          case "howItWorks":
            return <HowItWorks key={i} content={section.content} />;
          case "faq":
            return <Faq key={i} content={section.content} />;
          case "finalCta":
            return <FinalCta key={i} content={section.content} {...cta} />;
          case "footer":
            return <Footer key={i} content={section.content} />;
        }
      })}
    </>
  );
}
