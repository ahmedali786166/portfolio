import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, BadgeCheck, BookOpen, Briefcase, Download, GraduationCap, MapPin, MessageCircle } from "lucide-react";
import { PageHeading, PageShell } from "../components/site";
import { getResume } from "../backend/fns";
import { pageMeta } from "../lib/seo";
import { EMAIL, SITE_URL, WHATSAPP, WHATSAPP_DISPLAY } from "../lib/content";

export const Route = createFileRoute("/resume")({
  head: () =>
    pageMeta({
      title: "Résumé — Ahmed Alee",
      description:
        "Education, practical experience, certifications and current learning for Ahmed Alee, a full stack web developer based in Pakistan.",
      path: "/resume",
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: "Ahmed Alee",
            jobTitle: "Full Stack Web Developer",
            url: `${SITE_URL}/resume`,
            email: EMAIL,
            telephone: "+923022915397",
            address: { "@type": "PostalAddress", addressCountry: "PK" },
          }),
        },
      ],
    }),
  loader: async () => ({ resume: await getResume() }),
  component: ResumePage,
});

const strengths = [
  "Full-stack delivery: UI, API, database and deployment.",
  "Secure authentication with hashed passwords, JWT and role checks.",
  "AI features wired into real workflows with sensible fallbacks.",
  "Responsive, accessible interfaces that stay fast on mobile.",
];

const stack = [
  "React",
  "TypeScript",
  "JavaScript",
  "Tailwind CSS",
  "Node.js",
  "Express",
  "REST APIs",
  "JWT auth",
  "SQL / SQLite",
  "Turso Cloud",
  "Firebase",
  "Gemini AI",
  "Git & GitHub",
  "Vercel",
];

function ResumePage() {
  const { resume } = Route.useLoaderData();
  const { settings, experience, education, certifications, projects } = resume;

  return (
    <PageShell>
      <div className="mx-auto max-w-5xl px-6 pb-28">
        <PageHeading
          kicker="Résumé"
          title={
            <>
              Ahmed Alee — <span className="text-gradient">full stack developer</span>
            </>
          }
          description="A live version of my résumé. The PDF download is the same content in a document format."
        />

        <div className="glass mb-10 flex flex-col justify-between gap-6 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-accent">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" /> {settings.availability}
              </span>
              {settings.freelance && (
                <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-primary">Freelance available</span>
              )}
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <MapPin size={12} /> Pakistan · PKT
              </span>
            </div>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              Full stack developer building production-style web applications end to end: React + TypeScript
              interfaces, Node/Express APIs, SQL and Firebase databases, secure auth and AI features.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={settings.resumeUrl}
              download
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
            >
              <Download size={16} /> Download CV
            </a>
            <a
              href={`https://wa.me/${WHATSAPP}`}
              target="_blank"
              rel="noreferrer"
              className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
            >
              <MessageCircle size={16} /> {WHATSAPP_DISPLAY}
            </a>
          </div>
        </div>

        <div className="grid gap-10 lg:grid-cols-[1fr_300px]">
          <div className="space-y-10">
            <section>
              <h2 className="flex items-center gap-2 text-sm uppercase tracking-[0.24em] text-primary">
                <Briefcase size={15} /> Experience
              </h2>
              {experience.length === 0 ? (
                <div className="glass mt-4 rounded-2xl p-6 text-sm text-muted-foreground">
                  I&apos;m looking for my first professional developer role. The practical projects below show how I
                  work end to end — a complete HR platform, hackathon builds and deployed front ends.
                </div>
              ) : (
                <div className="mt-4 space-y-4">
                  {experience.map((item) => (
                    <div key={item.id} className="glass rounded-2xl p-6">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-semibold">{item.role}</h3>
                        <span className="text-xs text-muted-foreground">{item.period}</span>
                      </div>
                      <p className="mt-1 text-xs uppercase tracking-[0.16em] text-primary">{item.company}</p>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="flex items-center gap-2 text-sm uppercase tracking-[0.24em] text-primary">
                <GraduationCap size={15} /> Education
              </h2>
              <div className="mt-4 space-y-4">
                {education.map((item) => (
                  <div key={item.id} className="glass rounded-2xl p-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-semibold">{item.title}</h3>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] ${
                          item.status === "IN_PROGRESS" ? "bg-primary/15 text-primary" : "bg-accent/15 text-accent"
                        }`}
                      >
                        {item.status === "IN_PROGRESS" ? "In progress" : "Completed"}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.institution} · {item.period}
                    </p>
                    {item.description && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.description}</p>}
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="flex items-center gap-2 text-sm uppercase tracking-[0.24em] text-primary">
                <BadgeCheck size={15} /> Practical projects
              </h2>
              <div className="mt-4 space-y-4">
                {projects.map((project) => (
                  <div key={project.id} className="glass rounded-2xl p-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-semibold">{project.title}</h3>
                      <span className="text-xs text-muted-foreground">{project.tags.slice(0, 3).join(" · ")}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{project.summary}</p>
                    <Link
                      to="/work/$slug"
                      params={{ slug: project.slug }}
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary"
                    >
                      Read case study <ArrowUpRight size={14} />
                    </Link>
                  </div>
                ))}
              </div>
            </section>

            {certifications.length > 0 && (
              <section>
                <h2 className="flex items-center gap-2 text-sm uppercase tracking-[0.24em] text-primary">
                  <BadgeCheck size={15} /> Certifications
                </h2>
                <div className="mt-4 space-y-3">
                  {certifications.map((item) => (
                    <div key={item.id} className="glass flex flex-wrap items-center justify-between gap-2 rounded-2xl p-5 text-sm">
                      <div>
                        <p className="font-medium">{item.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.issuer}
                          {item.year ? ` · ${item.year}` : ""}
                        </p>
                      </div>
                      {item.url && (
                        <a href={item.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-primary">
                          Verify <ArrowUpRight size={14} />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="space-y-4">
            <div className="glass rounded-2xl p-6">
              <h2 className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Core stack</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {stack.map((item) => (
                  <span key={item} className="rounded-full border border-border bg-secondary/40 px-2.5 py-1 text-xs text-muted-foreground">
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="glass rounded-2xl p-6">
              <h2 className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                <BookOpen size={14} /> Currently learning
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {settings.currentlyLearning.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /> {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass rounded-2xl p-6">
              <h2 className="text-xs uppercase tracking-[0.2em] text-muted-foreground">What I bring</h2>
              <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
                {strengths.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <BadgeCheck size={14} className="mt-0.5 shrink-0 text-accent" /> {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass rounded-2xl p-6 text-sm">
              <p className="font-medium">Availability</p>
              <p className="mt-2 text-muted-foreground">{settings.availability}</p>
              {settings.freelance && <p className="mt-2 text-muted-foreground">Available for freelance projects.</p>}
              <div className="mt-4 flex flex-col gap-2">
                <a href={`mailto:${EMAIL}`} className="text-primary underline underline-offset-4">
                  {EMAIL}
                </a>
                <Link to="/" hash="contact" className="text-muted-foreground underline underline-offset-4">
                  Contact form
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </PageShell>
  );
}
