import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Github, Search } from "lucide-react";
import { PageHeading, PageShell } from "../../components/site";
import { getProjects } from "../../backend/fns";
import { pageMeta } from "../../lib/seo";
import type { Project } from "../../lib/content";

export const Route = createFileRoute("/work/")({
  head: () =>
    pageMeta({
      title: "Work — Ahmed Alee",
      description:
        "Full stack projects and case studies by Ahmed Alee: HR platforms, dashboards, AI integrations and responsive web apps.",
      path: "/work",
    }),
  loader: async () => ({ projects: await getProjects() }),
  component: WorkPage,
});

const statusStyles: Record<Project["status"], string> = {
  COMPLETED: "bg-accent/15 text-accent",
  IN_PROGRESS: "bg-primary/15 text-primary",
  ARCHIVED: "bg-secondary text-muted-foreground",
};

function WorkPage() {
  const { projects } = Route.useLoaderData();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(projects.map((project) => project.category).filter(Boolean)))],
    [projects],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesQuery =
        !needle ||
        [project.title, project.summary, project.category, ...project.tags].join(" ").toLowerCase().includes(needle);
      const matchesCategory = category === "All" || project.category === category;
      const matchesStatus = status === "All" || project.status === status;
      return matchesQuery && matchesCategory && matchesStatus;
    });
  }, [projects, query, category, status]);

  const recentlyUpdated = useMemo(
    () =>
      [...projects]
        .filter((project): project is Project & { updatedAt: string } => Boolean(project.updatedAt))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .slice(0, 3),
    [projects],
  );

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-6 pb-28">
        <PageHeading
          kicker="Selected work"
          title={
            <>
              Projects I&apos;ve <span className="text-gradient">shipped</span>
            </>
          }
          description="Case studies for the products I've built — what the problem was, how I solved it and what is live today."
        />

        <div className="glass mb-8 flex flex-col gap-4 rounded-2xl p-4 sm:p-5">
          <label className="flex items-center gap-3 rounded-xl border border-input bg-glass px-4 py-3">
            <Search size={16} className="shrink-0 text-muted-foreground" />
            <span className="sr-only">Search projects</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name, technology or category…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </label>
          <div className="flex flex-wrap items-center gap-2">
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
            <span className="mx-1 hidden h-4 w-px bg-border sm:block" />
            {["All", "COMPLETED", "IN_PROGRESS"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setStatus(item)}
                className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                  status === item
                    ? "border-accent/50 bg-accent/15 text-accent"
                    : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground"
                }`}
              >
                {item === "All" ? "Any status" : item === "COMPLETED" ? "Completed" : "In progress"}
              </button>
            ))}
          </div>
        </div>

        {recentlyUpdated.length > 0 && query === "" && category === "All" && status === "All" && (
          <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-border bg-secondary/30 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Recently updated</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {recentlyUpdated.map((project) => (
                <Link
                  key={project.id}
                  to="/work/$slug"
                  params={{ slug: project.slug }}
                  className="group inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  <span className="font-medium text-foreground group-hover:text-primary">{project.title}</span>
                  <span className="text-xs">
                    {new Date(project.updatedAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  <ArrowUpRight size={13} className="opacity-60" />
                </Link>
              ))}
            </div>
          </div>
        )}

        <p className="mb-6 text-sm text-muted-foreground">
          {filtered.length} {filtered.length === 1 ? "project" : "projects"}
        </p>

        {filtered.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center">
            <p className="text-lg font-medium">Nothing matches those filters yet.</p>
            <p className="mt-2 text-sm text-muted-foreground">Try a different technology or clear the search.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("All");
                setStatus("All");
              }}
              className="mt-5 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filtered.map((project) => (
              <article key={project.id} className="glass group flex h-full flex-col overflow-hidden rounded-3xl transition-shadow hover:shadow-glow">
                <Link to="/work/$slug" params={{ slug: project.slug }} className="block overflow-hidden">
                  {project.imageUrl ? (
                    <img
                      src={project.imageUrl}
                      alt={project.title}
                      loading="lazy"
                      width={1024}
                      height={640}
                      className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="aspect-[16/10] w-full bg-gradient-to-br from-primary/20 via-secondary to-accent/10" />
                  )}
                </Link>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-border px-2.5 py-1 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                      {project.category}
                    </span>
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${statusStyles[project.status]}`}>
                      {project.status === "COMPLETED" ? "Completed" : project.status === "IN_PROGRESS" ? "In progress" : "Archived"}
                    </span>
                    {project.badge && <span className="rounded-full bg-accent/10 px-2.5 py-1 text-[11px] text-accent">{project.badge}</span>}
                  </div>
                  <h2 className="mt-3 text-xl font-semibold">
                    <Link to="/work/$slug" params={{ slug: project.slug }} className="transition-colors hover:text-primary">
                      {project.title}
                    </Link>
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{project.summary}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.tags.slice(0, 4).map((tag) => (
                      <span key={tag} className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] text-primary">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-5 text-sm">
                    <Link to="/work/$slug" params={{ slug: project.slug }} className="inline-flex items-center gap-1.5 font-medium text-foreground transition-colors hover:text-primary">
                      Read case study <ArrowUpRight size={14} />
                    </Link>
                    <div className="flex items-center gap-3">
                      {project.repoUrl && (
                        <a href={project.repoUrl} target="_blank" rel="noreferrer" aria-label={`${project.title} source code`} className="text-muted-foreground transition-colors hover:text-primary">
                          <Github size={16} />
                        </a>
                      )}
                      {project.liveUrl && (
                        <a href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`${project.title} live demo`} className="text-muted-foreground transition-colors hover:text-primary">
                          <ArrowUpRight size={16} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
