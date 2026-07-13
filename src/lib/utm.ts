const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
];

/**
 * Append UTM params from the current page URL to an outgoing donation URL.
 * Revenue attribution is UTM-based, so params must survive the redirect.
 */
export function appendUtm(donationUrl: string, currentSearch: string): string {
  if (!donationUrl) return donationUrl;
  try {
    const current = new URLSearchParams(currentSearch);
    const url = new URL(donationUrl);
    UTM_KEYS.forEach((key) => {
      const value = current.get(key);
      if (value && !url.searchParams.has(key)) {
        url.searchParams.set(key, value);
      }
    });
    return url.toString();
  } catch {
    return donationUrl;
  }
}

export { UTM_KEYS };
