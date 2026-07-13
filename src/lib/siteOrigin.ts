/**
 * Public origin for canonical URLs, OG tags and the sitemap.
 * Today this is the Vercel deployment URL; once the Cloudflare Worker
 * proxies /lp/* it becomes https://yadezra.org.il — an env change only.
 */
export function siteOrigin(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_ORIGIN;
  if (explicit) return explicit.replace(/\/$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export function lpUrl(slug: string): string {
  return `${siteOrigin()}/lp/${slug}`;
}
