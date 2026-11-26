import { createFileRoute } from "@tanstack/react-router";
import { getSitemapContent } from "../backend/repository";
import { SITE_URL } from "../lib/content";

function xmlEscape(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function entry(loc: string, lastmod: string, priority: string) {
  return `  <url>
    <loc>${xmlEscape(loc)}</loc>
    ${lastmod ? `<lastmod>${lastmod.slice(0, 10)}</lastmod>` : ""}
    <changefreq>monthly</changefreq>
    <priority>${priority}</priority>
  </url>`;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const content = await getSitemapContent();
        const urls = [
          entry(`${SITE_URL}/`, new Date().toISOString(), "1.0"),
          entry(`${SITE_URL}/work`, new Date().toISOString(), "0.9"),
          entry(`${SITE_URL}/blog`, new Date().toISOString(), "0.8"),
          entry(`${SITE_URL}/resume`, new Date().toISOString(), "0.8"),
          ...content.projects.map((project) =>
            entry(`${SITE_URL}/work/${project.slug}`, project.updatedAt || new Date().toISOString(), "0.7"),
          ),
          ...content.posts.map((post) =>
            entry(`${SITE_URL}/blog/${post.slug}`, post.updatedAt || new Date().toISOString(), "0.6"),
          ),
        ];
        const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
        return new Response(body, {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=300",
          },
        });
      },
    },
  },
});
