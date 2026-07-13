/**
 * Programmatic brand check that runs before publish.
 * Brand rule: never "זקן/זקנים" — always "קשיש/קשישים"
 * (single exception: a direct Torah quote, which needs a human decision,
 * so we still flag it and let the editor consciously override).
 */

const FORBIDDEN_PATTERN = /זקנים|זקנות|זקנה|זקן/g;

export type BrandViolation = {
  match: string;
  context: string;
};

function collectStrings(value: unknown, out: string[]): void {
  if (typeof value === "string") {
    out.push(value);
  } else if (Array.isArray(value)) {
    value.forEach((v) => collectStrings(v, out));
  } else if (value && typeof value === "object") {
    Object.values(value).forEach((v) => collectStrings(v, out));
  }
}

export function checkBrandRules(content: unknown): BrandViolation[] {
  const strings: string[] = [];
  collectStrings(content, strings);

  const violations: BrandViolation[] = [];
  for (const text of strings) {
    for (const match of text.matchAll(FORBIDDEN_PATTERN)) {
      const start = Math.max(0, (match.index ?? 0) - 25);
      const end = Math.min(text.length, (match.index ?? 0) + match[0].length + 25);
      violations.push({
        match: match[0],
        context: `…${text.slice(start, end)}…`,
      });
    }
  }
  return violations;
}
