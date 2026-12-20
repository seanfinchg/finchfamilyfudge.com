// Page titles and social metadata. usePageMeta writes these into <head> per route.

export const SITE_NAME = "Finch Family Fudge";
export const SITE_URL = "https://finchfamilyfudge.com";
export const DEFAULT_DESCRIPTION =
  "Handcrafted fudge from Finch Family Fudge: almond roca, rum cherry, butterscotch pecan and peppermint, made in small batches.";
export const DEFAULT_IMAGE = "/images/almond-roca-chocolate-fudge-1.jpg";

/** "Peppermint Fudge" -> "Peppermint Fudge | Finch Family Fudge"; no page -> the site name. */
export function pageTitle(page?: string): string {
  return page ? `${page} | ${SITE_NAME}` : SITE_NAME;
}

/** Root-relative path -> absolute URL on the live site; absolute URLs pass through. */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}
