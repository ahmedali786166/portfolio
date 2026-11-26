import { SITE_NAME, SITE_URL } from "./content";

type MetaInput = {
  title: string;
  description: string;
  path: string;
  image?: string | undefined;
  type?: "website" | "article";
  publishedAt?: string | undefined;
  scripts?: { type: string; children: string }[];
};

export function pageMeta({ title, description, path, image, type = "website", publishedAt, scripts }: MetaInput) {
  const url = `${SITE_URL}${path}`;
  const ogImage = image || `${SITE_URL}/og.png`;
  const meta: Record<string, string>[] = [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: type },
    { property: "og:url", content: url },
    { property: "og:image", content: ogImage },
    { property: "og:site_name", content: SITE_NAME },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: ogImage },
  ];
  if (publishedAt) meta.push({ property: "article:published_time", content: publishedAt });
  return {
    meta,
    links: [{ rel: "canonical", href: url }],
    scripts: scripts ?? [],
  };
}

export function breadcrumb(items: { name: string; path: string }[]) {
  return {
    type: "application/ld+json",
    children: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: `${SITE_URL}${item.path}`,
      })),
    }),
  };
}

export { SITE_URL };
