import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Clock, Search } from "lucide-react";
import { PageHeading, PageShell } from "../../components/site";
import { getPosts } from "../../backend/fns";
import { formatDate, readingTime } from "../../lib/blog";
import { pageMeta } from "../../lib/seo";

export const Route = createFileRoute("/blog/")({
  head: () =>
    pageMeta({
      title: "Blog — Ahmed Alee",
      description: "Notes on building full stack apps, secure APIs, SQL data modelling and practical AI features.",
      path: "/blog",
    }),
  loader: async () => ({ posts: await getPosts() }),
  component: BlogPage,
});

function BlogPage() {
  const { posts } = Route.useLoaderData();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(posts.map((post) => post.category).filter(Boolean)))],
    [posts],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesQuery =
        !needle || [post.title, post.excerpt, post.category, ...post.tags].join(" ").toLowerCase().includes(needle);
      return matchesQuery && (category === "All" || post.category === category);
    });
  }, [posts, query, category]);

  const featured = filtered.find((post) => post.featured);

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-6 pb-28">
        <PageHeading
          kicker="Writing"
          title={
            <>
              Notes from <span className="text-gradient">the build</span>
            </>
          }
          description="Practical write-ups on the things I run into while building full stack products — data modelling, auth, AI features and shipping."
        />

        {posts.length === 0 ? (
          <div className="glass rounded-3xl p-10 text-center sm:p-14">
            <h2 className="text-2xl font-semibold">Articles are on the way</h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
              I publish notes here once they are genuinely useful — no filler posts. In the meantime, the project case
              studies show how the applications were built.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to="/work" className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">
                Read case studies
              </Link>
              <Link to="/" hash="contact" className="glass rounded-full px-5 py-2.5 text-sm font-medium">
                Get in touch
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="glass mb-8 flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <label className="flex flex-1 items-center gap-3 rounded-xl border border-input bg-glass px-4 py-3">
                <Search size={16} className="shrink-0 text-muted-foreground" />
                <span className="sr-only">Search articles</span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search articles…"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
              </label>
              <div className="flex flex-wrap gap-2">
                {categories.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                      category === item
                        ? "border-primary/50 bg-primary/15 text-primary"
                        : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {featured && (
              <Link
                to="/blog/$slug"
                params={{ slug: featured.slug }}
                className="glass group mb-8 grid overflow-hidden rounded-3xl lg:grid-cols-2"
              >
                {featured.coverUrl ? (
                  <img
                    src={featured.coverUrl}
                    alt=""
                    loading="lazy"
                    width={1024}
                    height={640}
                    className="h-full max-h-[380px] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="min-h-[220px] bg-gradient-to-br from-primary/25 via-secondary to-accent/15" />
                )}
                <div className="flex flex-col justify-center p-7 sm:p-9">
                  <span className="text-xs uppercase tracking-[0.2em] text-accent">Featured article</span>
                  <h2 className="mt-3 font-display text-2xl font-semibold leading-snug sm:text-3xl">{featured.title}</h2>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{featured.excerpt}</p>
                  <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                    <span>{formatDate(featured.publishedAt)}</span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={13} /> {readingTime(featured.body)} min read
                    </span>
                    <span className="rounded-full border border-border px-2.5 py-1">{featured.category}</span>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                    Read article <ArrowUpRight size={15} />
                  </span>
                </div>
              </Link>
            )}

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered
                .filter((post) => !featured || post.id !== featured.id)
                .map((post) => (
                  <article key={post.id} className="glass flex h-full flex-col overflow-hidden rounded-2xl">
                    <Link to="/blog/$slug" params={{ slug: post.slug }} className="block overflow-hidden">
                      {post.coverUrl ? (
                        <img
                          src={post.coverUrl}
                          alt=""
                          loading="lazy"
                          width={1024}
                          height={640}
                          className="aspect-[16/9] w-full object-cover transition-transform duration-700 hover:scale-105"
                        />
                      ) : (
                        <div className="aspect-[16/9] w-full bg-gradient-to-br from-primary/20 via-secondary to-accent/10" />
                      )}
                    </Link>
                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span>{formatDate(post.publishedAt)}</span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock size={12} /> {readingTime(post.body)} min
                        </span>
                      </div>
                      <h2 className="mt-2 text-lg font-semibold leading-snug">
                        <Link to="/blog/$slug" params={{ slug: post.slug }} className="transition-colors hover:text-primary">
                          {post.title}
                        </Link>
                      </h2>
                      <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{post.excerpt}</p>
                      <div className="mt-auto pt-4 text-xs">
                        <span className="rounded-full border border-border px-2.5 py-1 text-muted-foreground">{post.category}</span>
                      </div>
                    </div>
                  </article>
                ))}
            </div>

            {filtered.length === 0 && (
              <div className="glass rounded-2xl p-10 text-center text-sm text-muted-foreground">
                No articles match that search.
              </div>
            )}
          </>
        )}
      </div>
    </PageShell>
  );
}
