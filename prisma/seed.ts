import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const demoContent = {
  sections: [
    {
      type: "hero",
      visible: true,
      order: 0,
      content: {
        headline: "אף ילד לא צריך ללכת לישון רעב",
        subheadline:
          "בכל שבוע, יד עזרא ושולמית מחלקת כ-12,000 סלי מזון למשפחות שנאבקות לשים אוכל על השולחן. הצטרפו אלינו.",
        image: "",
        ctaLabel: "תרמו סל מזון עכשיו",
      },
    },
    {
      type: "problemStory",
      visible: true,
      order: 1,
      content: {
        title: "מאחורי כל דלת יש סיפור",
        paragraphs: [
          "רחל, אמא לארבעה מירושלים, עובדת במשרה מלאה. אחרי שכר דירה וחשבונות, לא תמיד נשאר מספיק לאוכל. היא לא מבקשת רחמים — היא מבקשת קצת עזרה כדי לעמוד על הרגליים.",
          "בכל יום חמישי, מתנדבי יד עזרא ושולמית מגיעים אליה עם סל מזון מלא: ירקות טריים, מוצרי יסוד, עוף לשבת. בלי בירוקרטיה, בלי בושה — בכבוד.",
        ],
        image: "",
      },
    },
    {
      type: "impactNumbers",
      visible: true,
      order: 2,
      content: {
        title: "העזרה שלכם במספרים",
        items: [
          { value: "12,000", label: "סלי מזון בכל שבוע" },
          { value: "1,375", label: "טון מזון בכל חודש" },
          { value: "12,000+", label: "ערכות חורף חולקו" },
          { value: "26", label: "שנות פעילות" },
        ],
      },
    },
    {
      type: "donationTiers",
      visible: true,
      order: 3,
      content: {
        title: "כמה שווה ארוחה חמה?",
        tiers: [
          {
            amount: 100,
            description: "סל ירקות טרי למשפחה לשבוע",
            highlighted: false,
          },
          {
            amount: 200,
            description: "ארוחות חמות לקשיש למשך שבוע",
            highlighted: true,
          },
          {
            amount: 500,
            description: "סל מזון מלא לשבת למשפחה של שישה",
            highlighted: false,
          },
        ],
        ctaLabel: "בחרו סכום ותרמו",
      },
    },
    {
      type: "testimonial",
      visible: true,
      order: 4,
      content: {
        quote:
          "ראיתי במו עיניי איך סל מזון אחד מחזיר למשפחה את השקט. זו לא צדקה — זו ערבות הדדית במיטבה.",
        name: "משה כהן",
        role: "מתנדב ותיק, ירושלים",
        image: "",
      },
    },
    {
      type: "howItWorks",
      visible: true,
      order: 5,
      content: {
        title: "איך התרומה שלכם עובדת",
        steps: [
          {
            title: "אתם תורמים",
            description: "בוחרים סכום — כל תרומה מוקדשת ישירות לרכישת מזון.",
          },
          {
            title: "אנחנו אורזים",
            description: "מתנדבים אורזים סלים עם מזון טרי ומוצרי יסוד.",
          },
          {
            title: "המשפחה מקבלת",
            description: "הסל מגיע עד הבית, בדיסקרטיות ובכבוד.",
          },
        ],
      },
    },
    {
      type: "faq",
      visible: true,
      order: 6,
      content: {
        title: "שאלות נפוצות",
        items: [
          {
            question: "האם התרומה מוכרת לצורכי מס?",
            answer:
              "כן. יד עזרא ושולמית היא עמותה רשומה עם אישור סעיף 46, וכל תרומה מזכה בהחזר מס.",
          },
          {
            question: "לאן מגיע הכסף שאני תורם?",
            answer:
              "התרומות מממנות רכישת מזון וחלוקתו: כ-12,000 סלי מזון בשבוע וכ-1,375 טון מזון בחודש למשפחות ברחבי הארץ.",
          },
          {
            question: "מי זכאי לקבל סל מזון?",
            answer:
              "משפחות המופנות על ידי רשויות הרווחה, בתי ספר וגורמי קהילה, לאחר בדיקת זכאות מכבדת.",
          },
        ],
      },
    },
    {
      type: "finalCta",
      visible: true,
      order: 7,
      content: {
        headline: "השבת הקרובה יכולה להיראות אחרת",
        subtext: "תרומה אחת שלכם — שולחן מלא למשפחה שלמה.",
        ctaLabel: "תרמו עכשיו",
      },
    },
    {
      type: "footer",
      visible: true,
      order: 8,
      content: {
        aboutText:
          "יד עזרא ושולמית פועלת משנת 1998 לביטחון תזונתי בישראל: חלוקת כ-12,000 סלי מזון בשבוע, כ-1,375 טון מזון בחודש, ארוחות חמות לילדים ולקשישים, מועדוניות לילדים ותמיכה באלמנות ובניצולי שואה.",
        legalText: "יד עזרא ושולמית (ע\"ר 58-034-4713)",
      },
    },
  ],
};

async function main() {
  await prisma.landingPage.upsert({
    where: { slug: "demo" },
    update: {},
    create: {
      slug: "demo",
      title: "דף דמו — סלי מזון",
      status: "PUBLISHED",
      content: demoContent,
      meta: {
        title: "תרמו סל מזון למשפחה נזקקת | יד עזרא ושולמית",
        description:
          "בכל שבוע אנחנו מחלקים כ-12,000 סלי מזון למשפחות בישראל. תרומה אחת שלכם = שולחן שבת מלא. תרמו עכשיו.",
        ogImage: "",
      },
      donationUrl: "https://www.yadezra.org.il/donate",
      audience: "GENERAL",
      program: "סלי מזון",
    },
  });
  console.log("Seeded demo page: /lp/demo");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
