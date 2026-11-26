import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Brain,
  CheckCircle2,
  ChevronDown,
  Clock,
  Code2,
  Database,
  Download,
  GitFork,
  Github,
  GraduationCap,
  Instagram,
  Layers,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Rocket,
  Send,
  Server,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  budgetOptions,
  faqs,
  type Project as CmsProject,
  type Service as CmsService,
  type SkillGroup,
  type Testimonial as CmsTestimonial,
} from "@/lib/content";
import { getIcon } from "@/lib/icons";
import { getGithub, getHome, submitContact } from "@/backend/fns";
import type { GithubData } from "@/backend/github";

// Public by design — Web3Forms access keys are meant to be embedded in client code.
const WEB3FORMS_KEY = "4618b00a-4440-4140-ba8b-49a5b839212b";
const EMAIL = "ahmedalisohu3@gmail.com";
const WHATSAPP = "923022915397";
const WHATSAPP_DISPLAY = "+92 302 2915397";
const RESUME_URL = "/ahmed-alee-resume.pdf";

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Ahmed Alee",
  jobTitle: "Full Stack Web Developer",
  email: EMAIL,
  telephone: "+923022915397",
  url: "https://portfolio-ivory-eight-31.vercel.app/",
  sameAs: [
    "https://github.com/ahmedali786166",
    "https://www.linkedin.com/in/ahmed-ali-ba53ba384",
  ],
  knowsAbout: ["React", "TypeScript", "Node.js", "Express", "SQL", "Firebase", "Gemini AI"],
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ahmed Alee — Full Stack Web Developer" },
      {
        name: "description",
        content:
          "Portfolio of Ahmed Alee, a full stack web developer building fast, modern web apps with React, TypeScript, Node.js, Express and SQL/Firebase databases.",
      },
      { property: "og:title", content: "Ahmed Alee — Full Stack Web Developer" },
      {
        property: "og:description",
        content: "Modern full-stack web apps built with React, TypeScript, Express and SQL databases.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://portfolio-ivory-eight-31.vercel.app/" },
      { property: "og:image", content: "https://portfolio-ivory-eight-31.vercel.app/og.png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "https://portfolio-ivory-eight-31.vercel.app/og.png" },
    ],
    links: [{ rel: "canonical", href: "https://portfolio-ivory-eight-31.vercel.app/" }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(personSchema) }],
  }),
  loader: async () => getHome(),
  component: Index,
});

const ease = [0.22, 1, 0.36, 1] as const;

const socials: { name: string; handle: string; href: string; icon: LucideIcon }[] = [
  { name: "GitHub", handle: "@ahmedali786166", href: "https://github.com/ahmedali786166", icon: Github },
  { name: "LinkedIn", handle: "/in/ahmed-ali", href: "https://www.linkedin.com/in/ahmed-ali-ba53ba384", icon: Linkedin },
  { name: "Instagram", handle: "@call.me.___.insane", href: "https://www.instagram.com/call.me.___.insane", icon: Instagram },
];

function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-gradient-to-r from-primary via-accent to-primary"
    />
  );
}

function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { label: "About", href: "#about" },
    { label: "Services", href: "#services" },
    { label: "Work", href: "#work" },
    { label: "Skills", href: "#skills" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease }}
      className="fixed inset-x-0 top-3 z-50 mx-auto w-[94%] max-w-6xl"
    >
      <nav
        aria-label="Primary"
        className={`glass flex items-center justify-between rounded-2xl px-4 transition-all duration-300 sm:px-5 ${
          scrolled ? "py-2.5" : "py-3.5"
        }`}
      >
        <a href="#top" className="font-display text-lg font-semibold tracking-tight">
          Ahmed<span className="text-primary">.</span>
        </a>
        <div className="hidden gap-7 text-sm text-muted-foreground md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="transition-colors hover:text-foreground">
              {l.label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <a
            href={RESUME_URL}
            download
            className="hidden items-center gap-2 rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground sm:inline-flex"
          >
            <Download size={15} /> Résumé
          </a>
          <a
            href="#contact"
            className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-transform hover:scale-105"
          >
            Hire me
          </a>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="rounded-full border border-border p-2 text-muted-foreground md:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass mt-2 rounded-2xl p-3 md:hidden"
        >
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-4 py-3 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
          <a
            href={RESUME_URL}
            download
            onClick={() => setOpen(false)}
            className="mt-1 flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground"
          >
            <Download size={16} /> Download résumé
          </a>
        </motion.div>
      )}
    </motion.header>
  );
}

function Hero() {
  return (
    <section id="top" className="relative flex min-h-screen items-center overflow-hidden px-6 pt-32 pb-16">
      <div className="pointer-events-none absolute -left-40 top-20 h-[30rem] w-[30rem] rounded-full bg-primary/20 blur-[130px]" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-[26rem] w-[26rem] rounded-full bg-accent/10 blur-[130px]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.13]"
        style={{
          backgroundImage: "radial-gradient(circle at center, rgba(255,255,255,0.4) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
          maskImage: "radial-gradient(ellipse at center, black 20%, transparent 75%)",
        }}
      />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 lg:grid-cols-2">
        <div>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="glass mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-muted-foreground"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-accent" /> Open to junior roles & internships
          </motion.span>
          <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            <motion.span
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8, ease }}
              className="block"
            >
              Hi, I&apos;m
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: 50, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.55, duration: 1, ease }}
              className="text-gradient block drop-shadow-[0_0_30px_var(--glow)]"
            >
              Ahmed Alee
            </motion.span>
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.8 }}
            className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground"
          >
            Full Stack Web Developer building fast, beautiful and scalable web apps — from database schema and
            secure APIs to pixel-polished interfaces.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.05, duration: 0.8 }}
            className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
          >
            <span className="rounded-full border border-border px-3 py-1">React + TypeScript</span>
            <span className="rounded-full border border-border px-3 py-1">Node + Express</span>
            <span className="rounded-full border border-border px-3 py-1">SQL + Firebase</span>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <a
              href="#work"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 font-medium text-primary-foreground shadow-glow transition-transform hover:scale-105"
            >
              View my work <ArrowRight size={17} />
            </a>
            <a
              href={RESUME_URL}
              download
              className="glass inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-medium transition-colors hover:bg-secondary"
            >
              <Download size={17} /> Download CV
            </a>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4 }}
            className="mt-8 flex items-center gap-3"
          >
            {socials.map((s) => {
              const Icon = s.icon;
              return (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.name}
                  className="glass rounded-full p-3 text-muted-foreground transition-colors hover:text-primary"
                >
                  <Icon size={18} />
                </a>
              );
            })}
            <span className="ml-2 flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin size={14} /> Pakistan · PKT
            </span>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 1.1, ease }}
          className="relative mx-auto w-full max-w-md"
        >
          <motion.div
            animate={{ y: [0, -14, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="relative"
          >
            <div className="absolute -inset-5 rounded-[3rem] bg-gradient-to-br from-primary/40 to-accent/20 blur-3xl" />
            <div className="relative rounded-[2.6rem] bg-gradient-to-br from-primary/70 via-primary/10 to-accent/40 p-[2px]">
              <img
                src="/profile.png"
                alt="Ahmed Alee"
                width={640}
                height={800}
                className="relative flex aspect-[4/5] w-full rounded-[2.5rem] object-cover"
              />
            </div>
            <div className="glass absolute -bottom-5 -left-5 rounded-2xl px-5 py-3">
              <p className="font-display text-2xl font-semibold text-primary">10+</p>
              <p className="text-xs text-muted-foreground">Projects built</p>
            </div>
            <div className="glass absolute -right-4 top-10 rounded-2xl px-5 py-3">
              <p className="font-display text-2xl font-semibold text-accent">3</p>
              <p className="text-xs text-muted-foreground">Apps live</p>
            </div>
            <div className="glass absolute -bottom-16 right-0 hidden items-center gap-2 rounded-full px-4 py-2 text-xs text-muted-foreground sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Currently shipping HCM Lite
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

const stack = [
  "React",
  "TypeScript",
  "JavaScript",
  "Node.js",
  "Express",
  "REST APIs",
  "SQL / SQLite",
  "Firebase",
  "Gemini AI",
  "JWT Auth",
  "Tailwind CSS",
  "Git",
  "Vercel",
  "Framer Motion",
];

function TechStrip() {
  return (
    <div className="relative overflow-hidden border-y border-border/60 bg-secondary/20 py-5 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
      <div className="marquee flex w-max gap-4">
        {[...stack, ...stack].map((s, i) => (
          <span key={i} className="whitespace-nowrap rounded-full border border-border px-5 py-2 text-sm text-muted-foreground">
            <span className="mr-2 text-accent">✦</span>
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

function SectionTitle({ kicker, title }: { kicker: string; title: ReactNode }) {
  return (
    <Reveal className="mb-14">
      <p className="mb-3 text-sm uppercase tracking-[0.3em] text-primary">{kicker}</p>
      <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h2>
    </Reveal>
  );
}

const timeline = [
  {
    label: "Start",
    text: "Joined Saylani Mass IT Training, wrote my first HTML page, and got hooked on building for the web.",
  },
  {
    label: "Growth",
    text: "Moved from static pages to full-stack: React interfaces, Node/Express APIs, and SQL and Firebase databases.",
  },
  {
    label: "Now",
    text: "Shipped HCM Lite — a complete HR platform with an AI assistant, payroll and audit trails — and I'm looking for my first junior developer role.",
  },
];

const strengths = [
  "Full-stack delivery: UI, API, database and deployment.",
  "Security basics done right: hashed passwords, JWT, role checks.",
  "AI features built into real workflows, not demos.",
  "Responsive, accessible interfaces that feel fast.",
];

function About() {
  return (
    <section id="about" className="px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          kicker="About me"
          title={
            <>
              Full-stack thinking, <span className="text-gradient">detail-first</span> execution.
            </>
          }
        />
        <div className="grid gap-10 lg:grid-cols-2">
          <Reveal>
            <div className="space-y-5 text-lg leading-relaxed text-muted-foreground">
              <p>
                I&apos;m Ahmed, a Full Stack Developer currently completing my Web &amp; App Development training.
                I like taking an idea all the way through: modelling the data, building the API, shaping the
                interface, and shipping it somewhere real people can click.
              </p>
              <p>
                My favourite work is where logic meets polish — payroll rules that have to be correct, dashboards
                that have to be fast, and AI features that need to be genuinely useful.
              </p>
            </div>
            <ul className="mt-8 space-y-3">
              {strengths.map((s) => (
                <li key={s} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-accent" />
                  {s}
                </li>
              ))}
            </ul>
          </Reveal>
          <div className="relative space-y-4">
            <div className="absolute bottom-6 left-[13px] top-6 w-px bg-gradient-to-b from-primary/60 via-border to-transparent" />
            {timeline.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.12}>
                <div className="relative flex gap-5">
                  <span className="relative z-10 mt-6 h-2.5 w-2.5 shrink-0 rounded-full bg-primary ring-4 ring-primary/15" />
                  <div className="glass flex-1 rounded-2xl p-6 transition-colors hover:border-primary/40">
                    <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-primary">{s.label}</p>
                    <p className="mt-2 text-muted-foreground">{s.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function requestService(title: string) {
  window.dispatchEvent(new CustomEvent("portfolio:service", { detail: title }));
  document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
}

function Services({ items }: { items: CmsService[] }) {
  return (
    <section id="services" className="relative px-6 py-28">
      <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[40rem] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px]" />
      <div className="relative mx-auto max-w-6xl">
        <SectionTitle
          kicker="What I do"
          title={
            <>
              How I can <span className="text-gradient">help you</span>
            </>
          }
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((s, i) => {
            const Icon = getIcon(s.icon);
            return (
              <Reveal key={s.id} delay={i * 0.06}>
                <motion.div whileHover={{ y: -8 }} className="glass flex h-full flex-col rounded-2xl p-6">
                  <span className="inline-flex w-fit rounded-xl bg-primary/10 p-3 text-primary">
                    <Icon size={22} />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{s.description}</p>
                  <a
                    href="#contact"
                    onClick={() => requestService(s.title)}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-transform hover:translate-x-1"
                  >
                    {s.ctaLabel || "Start a project"} <ArrowRight size={14} />
                  </a>
                </motion.div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function TiltCard({ p, i }: { p: CmsProject; i: number }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [10, -10]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-10, 10]), { stiffness: 200, damping: 20 });
  const reduce = useReducedMotion();
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
  };
  return (
    <Reveal delay={i * 0.12}>
      <motion.div
        onMouseMove={onMove}
        onMouseLeave={() => {
          x.set(0);
          y.set(0);
        }}
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
        className="glass group h-full overflow-hidden rounded-3xl transition-shadow hover:shadow-glow"
      >
        <Link to="/work/$slug" params={{ slug: p.slug }} className="block overflow-hidden">
          {p.imageUrl ? (
            <img
              src={p.imageUrl}
              alt={p.title}
              loading="lazy"
              width={1024}
              height={640}
              className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
          ) : (
            <div className="aspect-[16/10] w-full bg-gradient-to-br from-primary/20 via-secondary to-accent/10" />
          )}
        </Link>
        <div className="p-6">
          <h3 className="text-xl font-semibold">
            <Link to="/work/$slug" params={{ slug: p.slug }} className="transition-colors hover:text-primary">
              {p.title}
            </Link>
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">{p.summary}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {p.tags.map((t) => (
              <span key={t} className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">
                {t}
              </span>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-5">
            <Link
              to="/work/$slug"
              params={{ slug: p.slug }}
              className="inline-flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-primary"
            >
              Case study <ArrowRight size={15} />
            </Link>
            {p.liveUrl && (
              <a
                href={p.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                Live demo <ArrowUpRight size={15} />
              </a>
            )}
            {p.repoUrl && (
              <a
                href={p.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                Code <Github size={15} />
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </Reveal>
  );
}

function Work({ projects }: { projects: CmsProject[] }) {
  const featured = projects.find((p) => p.featured) ?? projects[0];
  const rest = projects.filter((p) => p.id !== featured?.id);
  return (
    <section id="work" className="px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          kicker="Selected work"
          title={
            <>
              Projects I&apos;ve <span className="text-gradient">shipped</span>
            </>
          }
        />
        {featured && (
          <Reveal>
            <div className="glass group mb-8 grid overflow-hidden rounded-3xl lg:grid-cols-12">
              <div className="relative overflow-hidden lg:col-span-7">
                <Link to="/work/$slug" params={{ slug: featured.slug }} className="block h-full overflow-hidden">
                  {featured.imageUrl ? (
                    <img
                      src={featured.imageUrl}
                      alt={featured.title}
                      width={1200}
                      height={750}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full min-h-[280px] w-full bg-gradient-to-br from-primary/20 via-secondary to-accent/10" />
                  )}
                </Link>
                <div className="absolute left-4 top-4 flex flex-col items-start gap-2">
                  <span className="rounded-full bg-background/80 px-3 py-1 text-xs font-medium text-accent backdrop-blur">
                    Featured project
                  </span>
                  {featured.badge && (
                    <span className="flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent backdrop-blur">
                      <Trophy size={12} /> {featured.badge}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-col justify-center p-7 sm:p-9 lg:col-span-5">
                <h3 className="font-display text-2xl font-semibold leading-snug">
                  <Link to="/work/$slug" params={{ slug: featured.slug }} className="transition-colors hover:text-primary">
                    {featured.title}
                  </Link>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{featured.summary}</p>
                <ul className="mt-5 space-y-2.5">
                  {featured.highlights?.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-accent" />
                      {h}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap gap-2">
                  {featured.tags.map((t) => (
                    <span key={t} className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Link
                    to="/work/$slug"
                    params={{ slug: featured.slug }}
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-transform hover:scale-105"
                  >
                    Read case study <ArrowRight size={15} />
                  </Link>
                  {featured.liveUrl && (
                    <a
                      href={featured.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                    >
                      Live demo <ArrowUpRight size={15} />
                    </a>
                  )}
                  {featured.repoUrl && (
                    <a
                      href={featured.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                    >
                      Source code <Github size={15} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        )}
        <div className="grid gap-8 md:grid-cols-2">
          {rest.map((p, i) => (
            <TiltCard key={p.id} p={p} i={i} />
          ))}
        </div>
        <Reveal delay={0.2} className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm">
          <Link to="/work" className="inline-flex items-center gap-2 font-medium text-foreground transition-colors hover:text-primary">
            All projects <ArrowRight size={15} />
          </Link>
          <a
            href="https://github.com/ahmedali786166"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            More on GitHub <ArrowUpRight size={15} />
          </a>
        </Reveal>
      </div>
    </section>
  );
}

const processSteps = [
  { n: "01", t: "Discover", d: "Understand goals, users and the problem." },
  { n: "02", t: "Design", d: "Plan the architecture and the interface." },
  { n: "03", t: "Build", d: "Write clean, tested, scalable code." },
  { n: "04", t: "Launch", d: "Deploy, measure and keep improving." },
];

function Skills({ groups }: { groups: SkillGroup[] }) {
  return (
    <section id="skills" className="px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          kicker="Skills & approach"
          title={
            <>
              Tools I use, <span className="text-gradient">how I build</span>
            </>
          }
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g, i) => {
            const Icon = getIcon(g.icon);
            return (
              <Reveal key={g.id} delay={i * 0.06}>
                <div className="glass h-full rounded-2xl p-6">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex rounded-xl bg-primary/10 p-3 text-primary">
                      <Icon size={20} />
                    </span>
                    <h3 className="text-lg font-semibold">{g.title}</h3>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {g.items.map((s) => (
                      <span key={s} className="rounded-full border border-border bg-secondary/40 px-3 py-1.5 text-xs text-muted-foreground">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((p, i) => (
            <Reveal key={p.n} delay={i * 0.1}>
              <motion.div whileHover={{ y: -6 }} className="glass h-full rounded-2xl p-6">
                <span className="font-display text-3xl font-semibold text-primary/60">{p.n}</span>
                <h3 className="mt-4 text-lg font-semibold">{p.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{p.d}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const credentials: { icon: LucideIcon; title: string; meta: string; desc: string }[] = [
  {
    icon: GraduationCap,
    title: "Saylani Mass IT Training",
    meta: "Web & App Development · completed 2026",
    desc: "Completed the hands-on full-stack curriculum, from HTML/CSS fundamentals to React, Node.js and databases.",
  },
  {
    icon: Rocket,
    title: "HCM Lite shipped end to end",
    meta: "Saylani Hackathon · solo build",
    desc: "Design, API, database, AI assistant, payroll and deployment — a complete hackathon submission, not a prototype.",
  },
  {
    icon: Trophy,
    title: "Chatly shipped end to end",
    meta: "Solo build · Firebase + WebRTC",
    desc: "A real-time messaging app with status updates, channels and browser voice and video calls, deployed as an installable PWA.",
  },
];

function Credentials() {
  return (
    <section className="px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          kicker="Credentials"
          title={
            <>
              Training and <span className="text-gradient">milestones</span>
            </>
          }
        />
        <div className="grid gap-5 lg:grid-cols-3">
          {credentials.map((c, i) => {
            const Icon = c.icon;
            return (
              <Reveal key={c.title} delay={i * 0.1}>
                <div className="glass h-full rounded-2xl p-6 transition-colors hover:border-primary/40">
                  <span className="inline-flex rounded-xl bg-accent/10 p-3 text-accent">
                    <Icon size={20} />
                  </span>
                  <h3 className="mt-5 font-semibold">{c.title}</h3>
                  <p className="mt-1 text-xs uppercase tracking-[0.16em] text-primary">{c.meta}</p>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{c.desc}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function OpenSource() {
  const [data, setData] = useState<GithubData | null>(null);
  const [chartFailed, setChartFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getGithub()
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch(() => {
        if (!cancelled) setData({ profile: null, repos: [], featured: [], available: false });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!data) {
    return (
      <section className="px-6 py-28">
        <div className="mx-auto max-w-6xl">
          <SectionTitle
            kicker="Open source"
            title={
              <>
                Code in <span className="text-gradient">public</span>
              </>
            }
          />
          <div className="grid animate-pulse gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="glass h-40 rounded-2xl" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  const repos = [...data.repos]
    .sort((a, b) => Number(b.featured) - Number(a.featured) || b.stars - a.stars || b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 6);
  const login = data.profile?.login || "ahmedali786166";

  return (
    <section className="px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          kicker="Open source"
          title={
            <>
              Code in <span className="text-gradient">public</span>
            </>
          }
        />
        {data.profile && (
          <Reveal>
            <div className="glass mb-6 flex flex-col justify-between gap-5 rounded-2xl p-6 sm:flex-row sm:items-center">
              <div>
                <p className="font-display text-lg font-semibold">@{login}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {data.profile.bio || "Public repositories, experiments and shipped projects."}
                </p>
              </div>
              <div className="flex items-center gap-6 text-sm">
                <div>
                  <p className="font-display text-2xl font-semibold text-primary">{data.profile.publicRepos}</p>
                  <p className="text-xs text-muted-foreground">Public repos</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-semibold text-accent">{data.profile.followers}</p>
                  <p className="text-xs text-muted-foreground">Followers</p>
                </div>
                <a
                  href={data.profile.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                >
                  Profile <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
          </Reveal>
        )}

        {repos.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {repos.map((repo, i) => (
              <Reveal key={repo.name} delay={i * 0.06}>
                <a
                  href={repo.url}
                  target="_blank"
                  rel="noreferrer"
                  className="glass flex h-full flex-col rounded-2xl p-5 transition-colors hover:border-primary/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-medium">{repo.name}</p>
                    {repo.featured && <span className="shrink-0 rounded-full bg-accent/15 px-2 py-0.5 text-[10px] text-accent">Featured</span>}
                  </div>
                  <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted-foreground">
                    {repo.description || "No description yet."}
                  </p>
                  <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                    {repo.language && (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-primary" /> {repo.language}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Star size={12} /> {repo.stars}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitFork size={12} /> {repo.forks}
                    </span>
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="glass rounded-2xl p-8 text-center">
            <p className="text-sm text-muted-foreground">Live repository stats are unavailable right now.</p>
            <a
              href={`https://github.com/${login}`}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary"
            >
              Open GitHub profile <ArrowUpRight size={15} />
            </a>
          </div>
        )}

        {!chartFailed && (
          <Reveal delay={0.15}>
            <a
              href={`https://github.com/${login}`}
              target="_blank"
              rel="noreferrer"
              className="glass mt-6 block overflow-hidden rounded-2xl p-4"
              aria-label="GitHub contribution activity"
            >
              <img
                src={`https://ghchart.rshah.org/${login}`}
                alt={`GitHub contribution activity for ${login}`}
                loading="lazy"
                width={900}
                height={120}
                className="h-auto w-full opacity-90"
                onError={() => setChartFailed(true)}
              />
            </a>
          </Reveal>
        )}
      </div>
    </section>
  );
}

function Testimonials({ items }: { items: CmsTestimonial[] }) {
  if (items.length === 0) return null;
  return (
    <section className="px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          kicker="Testimonials"
          title={
            <>
              What people <span className="text-gradient">say</span>
            </>
          }
        />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => (
            <Reveal key={item.id} delay={i * 0.08}>
              <figure className="glass flex h-full flex-col rounded-2xl p-6">
                <blockquote className="flex-1 text-sm leading-relaxed text-muted-foreground">“{item.quote}”</blockquote>
                <figcaption className="mt-5 border-t border-border/60 pt-4 text-sm">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {[item.role, item.company].filter(Boolean).join(" · ")}
                  </p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className="px-6 py-28">
      <div className="mx-auto max-w-4xl">
        <SectionTitle
          kicker="FAQ"
          title={
            <>
              Questions, <span className="text-gradient">answered</span>
            </>
          }
        />
        <div className="space-y-3">
          {faqs.map((item) => (
            <details key={item.q} className="glass group rounded-2xl px-6 py-1 [&[open]]:border-primary/30">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-sm font-medium marker:hidden">
                {item.q}
                <ChevronDown size={17} className="shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <p className="pb-5 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function useKarachiTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Karachi",
      hour: "2-digit",
      minute: "2-digit",
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return time;
}

async function sendViaWeb3Forms(payload: {
  name: string;
  email: string;
  message: string;
}): Promise<boolean> {
  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        name: payload.name,
        email: payload.email,
        message: payload.message,
        subject: `Portfolio contact from ${payload.name || "a visitor"}`,
        from_name: "Ahmed's Portfolio",
      }),
      signal: AbortSignal.timeout(20000),
    });
    const data = (await res.json().catch(() => ({ success: false }))) as { success?: boolean };
    return res.ok && Boolean(data.success);
  } catch {
    return false;
  }
}

function Contact({ services }: { services: CmsService[] }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [projectType, setProjectType] = useState("");
  const [budget, setBudget] = useState("");
  const startedAt = useRef(Date.now());
  const time = useKarachiTime();

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (detail) setProjectType(detail);
    };
    window.addEventListener("portfolio:service", handler);
    return () => window.removeEventListener("portfolio:service", handler);
  }, []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();
    const website = String(data.get("website") || "").trim();
    if (!name || !email || !message || website) return;

    setStatus("sending");
    setErrorMsg("");

    let serverResult: Awaited<ReturnType<typeof submitContact>> | null = null;
    try {
      serverResult = await submitContact({
        data: {
          name,
          email,
          projectType,
          budget,
          message,
          website,
          startedAt: startedAt.current,
        },
      });
    } catch {
      serverResult = null;
    }

    const delivered = Boolean(serverResult?.ok && (serverResult.stored || serverResult.emailed));
    if (delivered) {
      setStatus("sent");
    } else {
      const emailedFallback = await sendViaWeb3Forms({
        name,
        email,
        message: [projectType && `Project type: ${projectType}`, budget && `Budget: ${budget}`, "", message]
          .filter((line) => line !== undefined && line !== "")
          .join("\n"),
      });
      if (emailedFallback) {
        setStatus("sent");
      } else {
        setStatus("error");
        if (serverResult && !serverResult.ok) setErrorMsg(serverResult.error);
      }
    }

    if (delivered || status === "sent") {
      form.reset();
      setProjectType("");
      setBudget("");
      startedAt.current = Date.now();
      setTimeout(() => setStatus("idle"), 8000);
    }
  };

  const input =
    "w-full rounded-xl border border-input bg-glass px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary";
  return (
    <footer id="contact" className="relative overflow-hidden border-t border-border/60 px-6 pt-28 pb-10">
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-[30rem] w-[40rem] -translate-x-1/2 rounded-full bg-primary/15 blur-[140px]" />
      <div className="relative mx-auto max-w-6xl">
        <div className="grid gap-14 lg:grid-cols-2 lg:items-start">
          <Reveal>
            <p className="mb-3 text-sm uppercase tracking-[0.3em] text-primary">Contact</p>
            <h2 className="text-4xl font-semibold tracking-tight sm:text-6xl">
              Let&apos;s build<br />
              <span className="text-gradient">something great.</span>
            </h2>
            <p className="mt-6 max-w-md text-lg text-muted-foreground">
              Have a project, an internship or a junior role in mind? Tell me what you&apos;re building — I reply to
              every message.
            </p>
            <div className="mt-8 space-y-4">
              <a
                href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hi Ahmed, I saw your portfolio and would like to talk about a project.")}`}
                target="_blank"
                rel="noreferrer"
                className="glass flex items-center gap-3 rounded-2xl p-4 transition-colors hover:border-primary/50"
              >
                <span className="rounded-xl bg-accent/10 p-2.5 text-accent">
                  <MessageCircle size={18} />
                </span>
                <span>
                  <span className="block text-xs uppercase tracking-[0.16em] text-muted-foreground">WhatsApp</span>
                  <span className="text-sm font-medium">{WHATSAPP_DISPLAY}</span>
                </span>
              </a>
              <a
                href={`mailto:${EMAIL}`}
                className="glass flex items-center gap-3 rounded-2xl p-4 transition-colors hover:border-primary/50"
              >
                <span className="rounded-xl bg-primary/10 p-2.5 text-primary">
                  <Mail size={18} />
                </span>
                <span>
                  <span className="block text-xs uppercase tracking-[0.16em] text-muted-foreground">Email</span>
                  <span className="text-sm font-medium">{EMAIL}</span>
                </span>
              </a>
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-2">
                  <Clock size={14} className="text-accent" /> Replies within 24 hours
                </span>
                <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-2">
                  <MapPin size={14} className="text-accent" /> Pakistan
                  {time && <span className="text-foreground">{time} PKT</span>}
                </span>
              </div>
              <div className="flex items-center gap-3 pt-2">
                {socials.map((s) => {
                  const Icon = s.icon;
                  return (
                    <a
                      key={s.name}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={s.name}
                      className="glass rounded-full p-3 text-muted-foreground transition-colors hover:text-primary"
                    >
                      <Icon size={18} />
                    </a>
                  );
                })}
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <form onSubmit={onSubmit} className="glass space-y-4 rounded-3xl p-6 sm:p-8">
              <div className="grid gap-4 sm:grid-cols-2">
                <input required name="name" aria-label="Your name" placeholder="Your name" className={input} />
                <input required name="email" type="email" aria-label="Your email" placeholder="Your email" className={input} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <select
                  name="projectType"
                  aria-label="Project type"
                  required
                  value={projectType}
                  onChange={(event) => setProjectType(event.target.value)}
                  className={`${input} [&>option]:bg-background`}
                >
                  <option value="" disabled>
                    Project type
                  </option>
                  {services.map((service) => (
                    <option key={service.id} value={service.title}>
                      {service.title}
                    </option>
                  ))}
                  <option value="Something else">Something else</option>
                </select>
                <select
                  name="budget"
                  aria-label="Budget"
                  value={budget}
                  onChange={(event) => setBudget(event.target.value)}
                  className={`${input} [&>option]:bg-background`}
                >
                  <option value="">Budget (optional)</option>
                  {budgetOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                required
                name="message"
                aria-label="Project details"
                rows={5}
                minLength={10}
                placeholder="Tell me about your project, timeline and goals"
                className={input}
              />
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              <p className="text-xs text-muted-foreground">
                Your message is stored securely and emailed to my inbox — no account needed.
              </p>
              {status === "sent" && (
                <p role="status" className="text-sm text-accent">
                  Message sent — I&apos;ll reply within 24 hours ✓
                </p>
              )}
              {status === "error" && (
                <p role="alert" className="text-sm text-destructive">
                  {errorMsg || "Couldn\u2019t send automatically."}{" "}
                  <a href={`mailto:${EMAIL}`} className="font-medium underline underline-offset-4">
                    Email me directly
                  </a>{" "}
                  or{" "}
                  <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer" className="font-medium underline underline-offset-4">
                    WhatsApp
                  </a>{" "}
                  and I&apos;ll reply soon.
                </p>
              )}
              <button
                type="submit"
                disabled={status === "sending"}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3.5 font-medium text-primary-foreground shadow-glow transition-transform hover:scale-[1.02] disabled:cursor-wait disabled:opacity-70"
              >
                {status === "sending" ? "Sending..." : status === "sent" ? "Message sent ✓" : <><Send size={16} /> Send message</>}
              </button>
            </form>
          </Reveal>
        </div>

        <div className="mt-20 flex flex-col items-center justify-between gap-6 border-t border-border/60 pt-8 text-sm text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Ahmed Alee · Built with React, TypeScript &amp; Tailwind CSS.</p>
          <div className="flex items-center gap-5">
            <a href="#work" className="transition-colors hover:text-foreground">Work</a>
            <a href="#about" className="transition-colors hover:text-foreground">About</a>
            <a href="#top" className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground">
              Back to top <ArrowUp size={14} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function AiShowcase({
  projects,
  services,
  groups,
}: {
  projects: CmsProject[];
  services: CmsService[];
  groups: SkillGroup[];
}) {
  const pattern = /(^|\W)(ai|gemini|automation|automate)(\W|$)/i;
  const aiProjects = projects.filter((p) => pattern.test([p.title, p.summary, p.category, ...p.tags].join(" ")));
  const aiServices = services.filter((s) => pattern.test(s.title));
  const aiGroups = groups.filter((g) => pattern.test(g.title));
  const aiSkills = aiGroups.flatMap((g) => g.items);
  if (aiProjects.length === 0 && aiServices.length === 0 && aiSkills.length === 0) return null;
  return (
    <section id="ai" className="px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          kicker="AI development"
          title={
            <>
              AI integrations &amp; <span className="text-gradient">automation</span>
            </>
          }
        />
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-5 lg:col-span-8">
            {aiProjects.map((project) => (
              <Reveal key={project.id}>
                <Link
                  to="/work/$slug"
                  params={{ slug: project.slug }}
                  className="glass group flex h-full flex-col gap-4 rounded-2xl p-6 transition-colors hover:border-primary/40 sm:flex-row sm:items-center"
                >
                  <span className="inline-flex shrink-0 self-start rounded-xl bg-primary/10 p-3 text-primary">
                    <Brain size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-semibold transition-colors group-hover:text-primary">{project.title}</h3>
                    <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{project.summary}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {project.tags
                        .filter((tag) => pattern.test(tag))
                        .map((tag) => (
                          <span key={tag} className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-[11px] text-accent">
                            {tag}
                          </span>
                        ))}
                    </div>
                  </div>
                  <ArrowUpRight size={18} className="shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                </Link>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.1} className="lg:col-span-4">
            <div className="glass flex h-full flex-col gap-5 rounded-2xl p-6">
              {aiServices.length > 0 && (
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">AI services</p>
                  <ul className="mt-3 space-y-2 text-sm">
                    {aiServices.map((service) => (
                      <li key={service.id} className="flex items-start gap-2">
                        <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-accent" />
                        <span>{service.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {aiSkills.length > 0 && (
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">AI tooling</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {aiSkills.map((skill) => (
                      <span key={skill} className="rounded-full border border-border bg-secondary/40 px-3 py-1.5 text-xs text-muted-foreground">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Index() {
  const { projects, skills, services, testimonials } = Route.useLoaderData();
  return (
    <main>
      <ScrollProgress />
      <Nav />
      <Hero />
      <TechStrip />
      <About />
      <Services items={services} />
      <Work projects={projects} />
      <Skills groups={skills} />
      <AiShowcase projects={projects} services={services} groups={skills} />
      <OpenSource />
      <Credentials />
      <Testimonials items={testimonials} />
      <Faq />
      <Contact services={services} />
    </main>
  );
}
