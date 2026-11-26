import { useEffect } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, Clock, Github } from "lucide-react";
import { PageShell } from "../../components/site";
import { getPost, trackPostView } from "../../backend/fns";
import { formatDate, readingTime, renderBlogBody } from "../../lib/blog";
import { pageMeta } from "../../lib/seo";
import { GITHUB_URL, SITE_URL } from "../../lib/content";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const post = await getPost({ data: params.slug });
    if (!post) throw notFound();
    return { post };
  },
  head: ({ loaderData }) => {
    const post = loaderData?.post;
    if (!post) return pageMeta({ title: "Article — Ahmed Alee", description: "Article.", path: "/blog" });
    return pageMeta({
      title: `${post.title} — Ahmed Alee`,
      description: post.excerpt,
      path: `/blog/${post.slug}`,
      image: post.coverUrl ? `${SITE_URL}${post.coverUrl}` : undefined,
      type: "article",
      publishedAt: post.publishedAt,
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt,
            datePublished: post.publishedAt,
            dateModified: post.updatedAt,
            url: `${SITE_URL}/blog/${post.slug}`,
            image: post.coverUrl ? `${SITE_URL}${post.coverUrl}` : undefined,
            keywords: post.tags.join(", "),
            author: { "@type": "Person", name: "Ahmed Alee", url: SITE_URL },
          }),
        },
      ],
    });
  },
  component: PostPage,
});

function PostPage() {
  const { post } = Route.useLoaderData();

  useEffect(() => {
    const key = `post-view:${post.slug}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    trackPostView({ data: post.slug }).catch(() => undefined);
  }, [post.slug]);

  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-6 pb-28">
        <Link to="/blog" className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft size={15} /> All articles
        </Link>

        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-primary">{post.category}</span>
          {post.publishedAt && <span>{formatDate(post.publishedAt)}</span>}
          <span className="inline-flex items-center gap-1.5">
            <Clock size={13} /> {readingTime(post.body)} min read
          </span>
        </div>

        <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{post.title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{post.excerpt}</p>

        {post.coverUrl && (
          <div className="mt-8 overflow-hidden rounded-2xl border border-border/60">
            <img src={post.coverUrl} alt="" width={1200} height={675} className="w-full object-cover" />
          </div>
        )}

        <div className="article-body mt-10" dangerouslySetInnerHTML={{ __html: renderBlogBody(post.body) }} />

        {post.tags.length > 0 && (
          <div className="mt-12 flex flex-wrap gap-2 border-t border-border/60 pt-6">
            {post.tags.map((tag) => (
              <span key={tag} className="rounded-full border border-border bg-secondary/40 px-3 py-1 text-xs text-muted-foreground">
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="glass mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-medium">Written by Ahmed Alee</p>
            <p className="mt-1 text-sm text-muted-foreground">Full stack developer — React, Node and SQL.</p>
          </div>
          <div className="flex gap-3">
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm">
              <Github size={15} /> GitHub
            </a>
            <Link to="/" hash="contact" className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
              Get in touch <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </article>
    </PageShell>
  );
}
