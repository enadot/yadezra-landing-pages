import { z } from "zod";

/**
 * Shared section schema: the AI generates this JSON, the renderer consumes it,
 * and the admin editor mutates it. Single source of truth.
 */

export const heroContent = z.object({
  headline: z.string().describe("כותרת ראשית קצרה וחזקה"),
  subheadline: z.string().describe("תת-כותרת משלימה"),
  image: z.string().default("").describe("URL של תמונת הירו, ריק אם אין"),
  ctaLabel: z.string().describe("טקסט כפתור התרומה"),
});

export const problemStoryContent = z.object({
  title: z.string(),
  paragraphs: z.array(z.string()).min(1).max(4)
    .describe("סיפור רגשי-מכבד, 1-4 פסקאות. כנות רגשית בלי סחיטת דמעות"),
  image: z.string().default(""),
});

export const impactNumbersContent = z.object({
  title: z.string(),
  items: z.array(z.object({
    value: z.string().describe("המספר, למשל: 12,000"),
    label: z.string().describe("תיאור קצר, למשל: סלי מזון בשבוע"),
  })).min(2).max(4),
});

export const donationTiersContent = z.object({
  title: z.string(),
  tiers: z.array(z.object({
    amount: z.number().describe("סכום בשקלים"),
    description: z.string().describe("תיאור מוחשי: מה הסכום נותן בפועל"),
    highlighted: z.boolean().default(false).describe("הבלטת סכום מומלץ אחד"),
  })).min(2).max(5),
  ctaLabel: z.string(),
});

export const testimonialContent = z.object({
  quote: z.string().describe("ציטוט — עדות אישית או המלצה רבנית"),
  name: z.string().describe("שם הדובר"),
  role: z.string().default("").describe("תפקיד/הקשר, למשל: רב שכונת רמות"),
  image: z.string().default(""),
});

export const howItWorksContent = z.object({
  title: z.string(),
  steps: z.array(z.object({
    title: z.string(),
    description: z.string(),
  })).min(2).max(4),
});

export const faqContent = z.object({
  title: z.string(),
  items: z.array(z.object({
    question: z.string(),
    answer: z.string().describe("תשובה ישירה ועובדתית — חשוב ל-GEO"),
  })).min(2).max(8),
});

export const finalCtaContent = z.object({
  headline: z.string(),
  subtext: z.string().default(""),
  ctaLabel: z.string(),
});

export const footerContent = z.object({
  aboutText: z.string()
    .describe("פסקת 'על הארגון' עובדתית עם מספרים — חשוב ל-GEO"),
  legalText: z.string().default("יד עזרא ושולמית (ע\"ר)"),
});

export const SECTION_CONTENT_SCHEMAS = {
  hero: heroContent,
  problemStory: problemStoryContent,
  impactNumbers: impactNumbersContent,
  donationTiers: donationTiersContent,
  testimonial: testimonialContent,
  howItWorks: howItWorksContent,
  faq: faqContent,
  finalCta: finalCtaContent,
  footer: footerContent,
} as const;

export type SectionType = keyof typeof SECTION_CONTENT_SCHEMAS;

export const SECTION_TYPES = Object.keys(SECTION_CONTENT_SCHEMAS) as SectionType[];

export const SECTION_LABELS: Record<SectionType, string> = {
  hero: "הירו",
  problemStory: "סיפור",
  impactNumbers: "נתוני עוגן",
  donationTiers: "סכומי תרומה",
  testimonial: "עדות / המלצה",
  howItWorks: "איך זה עובד",
  faq: "שאלות ותשובות",
  finalCta: "קריאה אחרונה לפעולה",
  footer: "פוטר",
};

const sectionBase = z.object({
  visible: z.boolean().default(true),
  order: z.number().int(),
});

export const sectionSchema = z.discriminatedUnion("type", [
  sectionBase.extend({ type: z.literal("hero"), content: heroContent }),
  sectionBase.extend({ type: z.literal("problemStory"), content: problemStoryContent }),
  sectionBase.extend({ type: z.literal("impactNumbers"), content: impactNumbersContent }),
  sectionBase.extend({ type: z.literal("donationTiers"), content: donationTiersContent }),
  sectionBase.extend({ type: z.literal("testimonial"), content: testimonialContent }),
  sectionBase.extend({ type: z.literal("howItWorks"), content: howItWorksContent }),
  sectionBase.extend({ type: z.literal("faq"), content: faqContent }),
  sectionBase.extend({ type: z.literal("finalCta"), content: finalCtaContent }),
  sectionBase.extend({ type: z.literal("footer"), content: footerContent }),
]);

export type Section = z.infer<typeof sectionSchema>;

export const pageContentSchema = z.object({
  sections: z.array(sectionSchema),
});

export type PageContent = z.infer<typeof pageContentSchema>;

export const pageMetaSchema = z.object({
  title: z.string().describe("Title ל-SEO, עד 60 תווים"),
  description: z.string().describe("Meta description, עד 155 תווים"),
  ogImage: z.string().default(""),
});

export type PageMeta = z.infer<typeof pageMetaSchema>;

/** Everything the AI returns for a full page generation. */
export const generatedPageSchema = z.object({
  title: z.string().describe("שם הדף הפנימי בלוח הבקרה"),
  meta: pageMetaSchema,
  sections: z.array(sectionSchema),
});

export type GeneratedPage = z.infer<typeof generatedPageSchema>;

export function sortedVisibleSections(content: PageContent): Section[] {
  return [...content.sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);
}

export function normalizeOrders(sections: Section[]): Section[] {
  return [...sections]
    .sort((a, b) => a.order - b.order)
    .map((s, i) => ({ ...s, order: i }));
}
