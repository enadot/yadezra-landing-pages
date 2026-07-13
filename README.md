# יד עזרא ושולמית — מחולל דפי נחיתה AI

מערכת ליצירת דפי נחיתה לגיוס תרומות מבוססי AI: לוח בקרה פנימי (`/admin`) + דפי נחיתה ציבוריים (`/lp/[slug]`).

בנויה כ-Next.js 14 (App Router) אחד, רצה standalone על Vercel. בעתיד תחובר דרך Cloudflare Worker לנתיב `/lp/*` באתר yadezra.org.il — המעבר מתבצע בשינוי משתנה הסביבה `NEXT_PUBLIC_SITE_ORIGIN` בלבד (כל ה-canonical, ה-OG וה-sitemap נבנים ממנו).

## סטאק

- **Next.js 14** (App Router, TypeScript) + Tailwind CSS, RTL מלא, פונט Heebo self-hosted
- **Postgres** (Neon / Vercel Postgres) + **Prisma 6**
- **Vercel Blob** לתמונות המועלות בלוח הבקרה
- **Anthropic API** (`claude-sonnet-4-6`) לג'נרציית תוכן מובנה (JSON לפי סכמת zod, לא HTML)

## הרצה מקומית

```bash
npm install
cp .env.example .env        # ולמלא ערכים
npx prisma migrate dev      # יצירת הטבלאות
npm run db:seed             # דף דמו ב-/lp/demo
npm run dev
```

כניסה ללוח הבקרה: `http://localhost:3000/admin` עם הסיסמה מ-`ADMIN_PASSWORD`.

## משתני סביבה (Vercel → Settings → Environment Variables)

| משתנה | חובה | תיאור |
|---|---|---|
| `DATABASE_URL` | ✅ | Postgres connection string (Neon / Vercel Postgres) |
| `ADMIN_PASSWORD` | ✅ | סיסמת הכניסה ל-`/admin` |
| `AUTH_SECRET` | ✅ | מחרוזת אקראית ארוכה לחתימת קוקי הסשן |
| `NEXT_PUBLIC_SITE_ORIGIN` | ✅ | ה-origin הציבורי לקנוניקל/OG/sitemap. כרגע: כתובת ה-Vercel. בעתיד: `https://yadezra.org.il` |
| `ANTHROPIC_API_KEY` | ליצירת AI | מפתח Anthropic API |
| `BLOB_READ_WRITE_TOKEN` | להעלאת תמונות | טוקן Vercel Blob (נוצר אוטומטית כשמחברים Blob store לפרויקט) |
| `NEXT_PUBLIC_GTM_ID` | אופציונלי | GTM container — נטען בדפי `/lp` בלבד |

ה-build עובר גם בלי `DATABASE_URL` / `ANTHROPIC_API_KEY` (דפים נוצרים on-demand; פיצ'רים של AI מחזירים 503 עד שמוגדר מפתח).

## מה יש בפנים

### לוח בקרה (`/admin`)
- **יצירת דף**: פרומפט חופשי, בריף, תוכנית, קהל יעד (כללי / חרדי), קבצי רקע (PDF/docx → טקסט לקונטקסט), תמונות, slug — או יצירה מתבנית שמורה.
- **עורך ויזואלי**: עריכת טקסטים inline בכל סקשן, שינוי סדר בגרירה, הסתרת סקשנים, החלפת תמונות, "שכתב עם AI" ברמת סקשן.
- **פרסום**: בדיקת מותג אוטומטית (חסימת "זקן/זקנים" עם אפשרות אישור מודע לציטוט תורני), snapshot גרסה בכל שמירה, ISR revalidate.
- **תצוגה מקדימה** לטיוטות כולל מסגרת מובייל.
- **תבניות**, **היסטוריית גרסאות** עם שחזור, **שכפול/ארכוב**.
- **A/B**: וריאנט B עם הירו חלופי, חלוקת 50/50 בקוקי, אירוע `ab_variant` ב-dataLayer.
- **קופי למודעות**: 3 הצעות AI למודעת Meta תואמת לדף, נשמרות ליד הדף.
- **UTM builder**: העתקת URL מלא עם פרמטרי UTM.

### דפי נחיתה (`/lp/[slug]`)
- רנדור מ-JSON מובנה (9 סוגי סקשנים) ע"י קומפוננטות React קבועות — עקביות מותגית מלאה.
- SSG/ISR + revalidate on publish; מובייל-פירסט; נגישות AA.
- SEO/GEO: canonical, OG (‏`og:locale: he_IL`), JSON-LD (‏NGO + DonateAction, FAQPage), h1 יחיד, sitemap/robots דינמיים (מפורסמים בלבד).
- **טראקינג**: GTM (אם מוגדר), אירוע `donation_click` עם `page_slug` ו-`tier_amount`, והצמדת פרמטרי UTM מה-URL הנוכחי לקישור התרומה היוצא (קריטי לייחוס הכנסות).

### חוקי המותג (מוטמעים ב-system prompt)
עברית בלבד · לעולם לא "זקן" — תמיד "קשיש" · כבוד ולא רחמים · שני רגיסטרים (כללי: "דוד החם" / חרדי: "הרב לורי") · נתוני עוגן (כ-12,000 סלים/שבוע, כ-1,375 טון/חודש, 12,000+ ערכות חורף) · CTA אחד · סכומים מוחשיים.

## פריסה ל-Vercel

1. Import של הרפו ל-Vercel (Framework: Next.js, ללא הגדרות מיוחדות).
2. חיבור Postgres (Neon integration או Vercel Postgres) — מקבלים `DATABASE_URL`.
3. חיבור Blob store — מקבלים `BLOB_READ_WRITE_TOKEN`.
4. הגדרת שאר משתני הסביבה מהטבלה למעלה.
5. הרצת מיגרציות: `npx prisma migrate deploy` (מקומית מול ה-DB של הפרוד, או ב-build command: `prisma migrate deploy && next build`).

## מבנה הקוד

```
prisma/schema.prisma        # landing_pages, page_versions, templates, assets
src/lib/sections.ts         # סכמת הסקשנים (zod) — מקור אמת יחיד ל-AI, לרנדרר ולעורך
src/lib/ai/                 # system prompt (חוקי מותג), ג'נרציה מובנית, חילוץ טקסט מקבצים
src/lib/brandCheck.ts       # בדיקת "זקן/זקנים" לפני פרסום
src/components/sections/    # 9 קומפוננטות הסקשנים + SectionRenderer
src/components/admin/       # לוח הבקרה והעורך
src/app/lp/[slug]/          # הדף הציבורי (+ /b לווריאנט)
src/app/admin/              # לוח הבקרה
src/app/api/                # generate, rewrite-section, pages CRUD, publish, upload, templates, ad-copy
src/middleware.ts           # הגנת אדמין + חלוקת A/B
```
