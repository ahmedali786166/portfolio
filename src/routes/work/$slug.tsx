import { useEffect } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Eye, Github, Trophy } from "lucide-react";
import { PageShell } from "../../components/site";
import { getProject, trackProjectView } from "../../backend/fns";
import { pageMeta } from "../../lib/seo";
import { formatDate } from "../../lib/blog";
import { SITE_URL } from "../../lib/content";

export const Route = createFileRoute("/work/$slug")({
  loader: async ({ params }) => {
    const project = await getProject({ data: params.slug });
    if (!project) throw notFound();
    return { project };
  },
  head: ({ loaderData }) => {
    const project = loaderData?.project;
    if (!project) return pageMeta({ title: "Project — Ahmed Alee", description: "Project case study.", path: "/work" });
    return pageMeta({
      title: `${project.title} — Ahmed Alee`,
      description: project.summary,
      path: `/work/${project.slug}`,
      image: project.imageUrl ? `${SITE_URL}${project.imageUrl}` : undefined,
      type: "article",
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CreativeWork",
            name: project.title,
            description: project.summary,
            url: `${SITE_URL}/work/${project.slug}`,
            image: project.imageUrl ? `${SITE_URL}${project.imageUrl}` : undefined,
            keywords: project.tags.join(", "),
            author: { "@type": "Person", name: "Ahmed Alee" },
            dateModified: project.updatedAt,
          }),
        },
      ],
    });
  },
  component: ProjectPage,
});

function ProjectPage() {
  const { project } = Route.useLoaderData();

  useEffect(() => {
    const key = `project-view:${project.slug}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    trackProjectView({ data: project.slug }).catch(() => undefined);
  }, [project.slug]);

  const paragraphs = project.description.split(/\n{2,}/).filter(Boolean);

  return (
    <PageShell>
      <article className="mx-auto max-w-6xl px-6 pb-28">
        <Link to="/work" className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft size={15} /> All projects
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-border px-3 py-1 text-xs uppercase tracking-[0.14em] text-muted-foreground">
            {project.category}
          </span>
          <span className="rounded-full bg-accent/10 px-3 py-1 text-xs text-accent">
            {project.status === "COMPLETED" ? "Completed" : project.status === "IN_PROGRESS" ? "In progress" : "Archived"}
          </span>
          {project.badge && (
            <span className="flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs text-accent">
              <Trophy size={12} /> {project.badge}
            </span>
          )}
        </div>

        <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-tight sm:text-5xl">{project.title}</h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted-foreground">{project.summary}</p>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-transform hover:scale-105">
              View live project <ArrowUpRight size={15} />
            </a>
          )}
          {project.repoUrl && (
            <a href={project.repoUrl} target="_blank" rel="noreferrer" className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors hover:bg-secondary">
              Source code <Github size={15} />
            </a>
          )}
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Eye size={14} /> {project.views} {project.views === 1 ? "view" : "views"}
          </span>
        </div>

        {project.imageUrl && (
          <div className="mt-10 overflow-hidden rounded-3xl border border-border/60">
            <img
              src={project.imageUrl}
              alt={`${project.title} screenshot`}
              width={1440}
              height={900}
              className="w-full object-cover"
            />
          </div>
        )}

        <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_280px]">
          <div className="space-y-12">
            <section>
              <h2 className="text-2xl font-semibold tracking-tight">Overview</h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-muted-foreground">
                {paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>

            {project.features.length > 0 && (
              <section>
                <h2 className="text-2xl font-semibold tracking-tight">Features</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {project.features.map((feature) => (
                    <li key={feature} className="glass flex items-start gap-2.5 rounded-xl p-4 text-sm text-muted-foreground">
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-accent" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {(project.challenges || project.solutions) && (
              <section className="grid gap-5 sm:grid-cols-2">
                {project.challenges && (
                  <div className="glass rounded-2xl p-6">
                    <h2 className="text-lg font-semibold">Challenges</h2>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{project.challenges}</p>
                  </div>
                )}
                {project.solutions && (
                  <div className="glass rounded-2xl p-6">
                    <h2 className="text-lg font-semibold">Solutions</h2>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{project.solutions}</p>
                  </div>
                )}
              </section>
            )}
          </div>

          <aside className="space-y-4">
            <div className="glass rounded-2xl p-6">
              <h2 className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Tech stack</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span key={tag} className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            {project.highlights.length > 0 && (
              <div className="glass rounded-2xl p-6">
                <h2 className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Highlights</h2>
                <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
                  {project.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-accent" />
                      {highlight}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="glass rounded-2xl p-6 text-sm text-muted-foreground">
              <p className="text-xs uppercase tracking-[0.2em]">Details</p>
              <dl className="mt-3 space-y-2">
                <div className="flex justify-between gap-3">
                  <dt>Category</dt>
                  <dd className="text-foreground">{project.category}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Status</dt>
                  <dd className="text-foreground">{project.status.replace("_", " ").toLowerCase()}</dd>
                </div>
                {project.updatedAt && (
                  <div className="flex justify-between gap-3">
                    <dt>Updated</dt>
                    <dd className="text-foreground">{formatDate(project.updatedAt)}</dd>
                  </div>
                )}
              </dl>
            </div>
          </aside>
        </div>
      </article>
    </PageShell>
  );
}
