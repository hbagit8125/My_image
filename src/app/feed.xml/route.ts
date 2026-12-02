import { profile } from "@/data/content";
import { getPosts } from "@/lib/posts";
import { siteUrl } from "@/lib/site";

// Built once at deploy time; rebuilt whenever a new post is pushed.
export const dynamic = "force-static";

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** RSS feed so readers can follow the blog in a feed reader. */
export async function GET() {
  const posts = await getPosts();
  const items = posts
    .map((p) => {
      const url = `${siteUrl}/blog/${p.slug}`;
      const date = new Date(`${p.date}T00:00:00Z`).toUTCString();
      const categories = p.tags.map((t) => `      <category>${escape(t)}</category>`).join("\n");
      return `    <item>
      <title>${escape(p.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${date}</pubDate>
      <description>${escape(p.summary)}</description>
${categories}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(`${profile.name} | Blog`)}</title>
    <link>${siteUrl}/blog</link>
    <description>Notes on machine learning, LLMs and building for the web.</description>
    <language>en</language>
    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
