// Public address of the site, used by the sitemap, RSS feed, link previews and
// search-engine metadata. Change it here if the address changes (for example a
// custom domain), or override it with NEXT_PUBLIC_SITE_URL in Vercel.
const PRODUCTION_URL = "https://hashir-anwer.vercel.app";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  // Any build on Vercel (production or preview) uses the public address.
  (process.env.VERCEL ? PRODUCTION_URL : "http://localhost:3000");

const feed = { "application/rss+xml": [{ url: "/feed.xml", title: "Blog feed" }] };

/**
 * Tells search engines the one address to list for a page (its "canonical"
 * URL) and where the RSS feed is. Each page passes its own path, because a
 * page that sets alternates replaces the layout's, rather than adding to them.
 */
export function pageAlternates(path: string) {
  return { canonical: path, types: feed };
}
