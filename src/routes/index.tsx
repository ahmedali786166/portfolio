import { createFileRoute } from "@tanstack/react-router";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useState, type ReactNode, type MouseEvent, type FormEvent } from "react";
import hcmLite from "@/assets/hcm-lite.jpg";
import p2 from "@/assets/p2.jpg";
import p3 from "@/assets/p3.jpg";

// Public by design — Web3Forms access keys are meant to be embedded in client code.
const WEB3FORMS_KEY = "4618b00a-4440-4140-ba8b-49a5b839212b";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ahmed Alee — Full Stack Web Developer" },
      { name: "description", content: "Portfolio of Ahmed Alee, a full stack web developer building fast, modern web apps with React, TypeScript, Node.js, Express and SQL/Firebase databases." },
      { property: "og:title", content: "Ahmed Alee — Full Stack Web Developer" },
      { property: "og:description", content: "Modern full-stack web apps built with React, TypeScript, Express and SQL databases." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const ease = [0.22, 1, 0.36, 1] as const;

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

function Nav() {
  const links = ["About", "Projects", "Skills", "Contact"];
  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease }}
      className="fixed inset-x-0 top-4 z-50 mx-auto w-[92%] max-w-5xl"
    >
      <nav className="glass flex items-center justify-between rounded-full px-5 py-3">
        <a href="#top" className="font-display text-lg font-semibold">
          Ahmed<span className="text-primary">.</span>
        </a>
        <div className="hidden gap-7 text-sm text-muted-foreground md:flex">
          {links.map((l) => (
            <a key={l} href={`#${l.toLowerCase()}`} className="transition-colors hover:text-foreground">{l}</a>
          ))}
        </div>
        <a href="#contact" className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-transform hover:scale-105">
          Hire me
        </a>
      </nav>
    </motion.header>
  );
}

function Hero() {
  const words = ["Hi,", "I", "am"];
  return (
    <section id="top" className="relative flex min-h-screen items-center overflow-hidden px-6 pt-28 pb-16">
      <div className="pointer-events-none absolute -left-40 top-20 h-[30rem] w-[30rem] rounded-full bg-primary/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-[26rem] w-[26rem] rounded-full bg-accent/10 blur-[120px]" />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 lg:grid-cols-2">
        <div>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="glass mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-muted-foreground"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-accent" /> Available for new projects
          </motion.span>
          <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            <span className="flex flex-wrap gap-x-4">
              {words.map((w, i) => (
                <motion.span key={w} initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.12, duration: 0.8, ease }}>
                  {w}
                </motion.span>
              ))}
            </span>
            <motion.span
              initial={{ opacity: 0, y: 50, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.7, duration: 1, ease }}
              className="text-gradient block drop-shadow-[0_0_30px_var(--glow)]"
            >
              Ahmed Alee
            </motion.span>
          </h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.8 }} className="mt-6 max-w-md text-lg text-muted-foreground">
            Full Stack Web Developer crafting fast, beautiful and scalable web apps from idea to launch.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.15, duration: 0.8 }} className="mt-9 flex flex-wrap gap-4">
            <a href="#projects" className="rounded-full bg-primary px-7 py-3.5 font-medium text-primary-foreground shadow-glow transition-transform hover:scale-105">View my work</a>
            <a href="#contact" className="glass rounded-full px-7 py-3.5 font-medium transition-colors hover:bg-secondary">Let's talk</a>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5, duration: 1.1, ease }} className="relative mx-auto w-full max-w-md">
          <motion.div animate={{ y: [0, -18, 0], rotate: [0, 1.5, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} className="relative">
            <motion.div animate={{ scale: [1, 1.08, 1], opacity: [0.5, 0.8, 0.5] }} transition={{ duration: 4, repeat: Infinity }} className="absolute -inset-6 rounded-[3rem] bg-gradient-to-br from-primary/40 to-accent/20 blur-3xl" />
          <img src="/profile.png" alt="Ahmed Alee" className="glass relative flex aspect-[4/5] w-full object-cover rounded-[2.5rem]" />
            <div className="glass absolute -bottom-5 -left-5 rounded-2xl px-5 py-3">
             <p className="font-display text-2xl font-semibold text-primary">1+</p>
              <p className="text-xs text-muted-foreground">Year coding</p>
            </div>
            <div className="glass absolute -right-4 top-10 rounded-2xl px-5 py-3">
              <p className="font-display text-2xl font-semibold text-accent">10+</p>
              <p className="text-xs text-muted-foreground">Projects built</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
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

function About() {
  const steps = [
    { year: "Start", text: "Joined Saylani Mass IT Training, wrote my first HTML page, and got hooked." },
    { year: "Growth", text: "Mastered React, Node.js, Express, and Firebase to build full-stack web apps." },
    { year: "Now", text: "Built HCM Lite, a full-stack HR platform with an AI assistant, and I'm looking for junior developer opportunities." },
  ];
  return (
    <section id="about" className="px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <SectionTitle kicker="About me" title={<>Passionate about building <span className="text-gradient">web apps</span> that matter.</>} />
        <div className="grid gap-10 lg:grid-cols-2">
          <Reveal>
            
            <p className="text-lg leading-relaxed text-muted-foreground">
              I'm Ahmed, a passionate Full Stack Developer currently completing my Web & App Development training. I love turning complex logic into polished, real-world applications. My focus is on building fast, reliable apps using modern technologies and constantly pushing my limits to learn more.
            </p>
          </Reveal>
          <div className="space-y-4">
            {steps.map((s, i) => (
              <Reveal key={s.year} delay={i * 0.12}>
                <div className="glass flex gap-5 rounded-2xl p-6 transition-colors hover:border-primary/40">
                  <span className="font-display text-lg font-semibold text-primary">{s.year}</span>
                  <p className="text-muted-foreground">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
type Project = { title: string; desc: string; img: string; tags: string[]; link: string; repo?: string };

const projects: Project[] = [
  {
    title: "HCM Lite — HR Management Platform",
    desc: "Full-stack HR platform: employee directory, attendance, leave approvals, Pakistan tax payroll with PDF payslips, audit trail, and a Gemini AI assistant that speaks Roman Urdu. JWT auth with server-side role-based permissions.",
    img: hcmLite,
    tags: ["React", "TypeScript", "Express", "Turso SQL", "Gemini AI"],
    link: "https://hacathon-test.vercel.app",
    repo: "https://github.com/ahmedali786166/hacathon-test-",
  },
  {
    title: "Elevate Academy",
    desc: "A modern, fully responsive educational web platform built with styling and smooth layouts.",
    img: p2,
    tags: ["React", "Tailwind CSS", "Vercel"],
    link: "https://elevate-academy-pink.vercel.app/",
  },
  {
    title: "MaintainIQ Hackathon",
    desc: "Hackathon project featuring secure user authentication and dynamic dashboard management.",
    img: p3,
    tags: ["JavaScript", "Firebase", "HTML/CSS"],
    link: "https://ahmedali786166.github.io/hacathon-1/index.html",
    repo: "https://github.com/ahmedali786166/hacathon-1",
  },
];
function TiltCard({ p, i }: { p: (typeof projects)[number]; i: number }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [10, -10]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-10, 10]), { stiffness: 200, damping: 20 });
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
  };
  return (
    <Reveal delay={i * 0.12}>
      <motion.div
        onMouseMove={onMove}
        onMouseLeave={() => { x.set(0); y.set(0); }}
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
        className="glass group overflow-hidden rounded-3xl transition-shadow hover:shadow-glow"
      >
        <div className="overflow-hidden">
          <img src={p.img} alt={p.title} loading="lazy" width={1024} height={640} className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-110" />
        </div>
        <div className="p-6">
          <h3 className="text-xl font-semibold">{p.title}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{p.desc}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {p.tags.map((t) => (
              <span key={t} className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">{t}</span>
            ))}
          </div>
          <div className="mt-6 flex items-center gap-5">
            <a href={p.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-primary">
              Live Demo <span className="transition-transform group-hover:translate-x-1">→</span>
            </a>
            {p.repo && (
              <a href={p.repo} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
                Code ↗
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </Reveal>
  );
}

function Projects() {
  return (
    <section id="projects" className="px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <SectionTitle kicker="Selected work" title={<>My <span className="text-gradient">projects</span></>} />
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p, i) => <TiltCard key={p.title} p={p} i={i} />)}
        </div>
      </div>
    </section>
  );
}

const skills = ["React", "TypeScript", "Node.js", "Express", "REST APIs", "SQL / SQLite", "Firebase", "Gemini AI", "JWT Auth", "Tailwind CSS", "JavaScript", "Git", "Vercel", "Framer Motion"];

function Skills() {
  const process = [
    { n: "01", t: "Discover", d: "Understand goals, users and the problem." },
    { n: "02", t: "Design", d: "Plan the architecture and the interface." },
    { n: "03", t: "Build", d: "Write clean, tested, scalable code." },
    { n: "04", t: "Launch", d: "Deploy, measure and keep improving." },
  ];
  return (
    <section id="skills" className="overflow-hidden py-28">
      <div className="mx-auto max-w-6xl px-6">
        <SectionTitle kicker="Process & skills" title={<>How I <span className="text-gradient">build</span></>} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {process.map((p, i) => (
            <Reveal key={p.n} delay={i * 0.1}>
              <motion.div whileHover={{ y: -8 }} className="glass h-full rounded-2xl p-6">
                <span className="font-display text-3xl font-semibold text-primary/60">{p.n}</span>
                <h3 className="mt-4 text-lg font-semibold">{p.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{p.d}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
      <div className="relative mt-20 space-y-5 [mask-image:linear-gradient(90deg,transparent,black_15%,black_85%,transparent)]">
        {[0, 1].map((row) => (
          <div key={row} className="flex w-max gap-5 marquee" style={{ animationDirection: row ? "reverse" : "normal" }}>
            {[...skills, ...skills].map((s, i) => (
              <span key={i} className="glass whitespace-nowrap rounded-full px-7 py-3 font-display text-lg">
                <span className="mr-3 text-accent">✦</span>{s}
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

function Contact() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "");
    const email = String(data.get("email") || "");
    const message = String(data.get("message") || "");
    setStatus("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          name,
          email,
          message,
          subject: `Portfolio contact from ${name || "a visitor"}`,
          from_name: "Ahmed's Portfolio",
        }),
        signal: AbortSignal.timeout(20000),
      });
      const data = (await res.json().catch(() => ({ success: false }))) as { success?: boolean };
      if (!res.ok || !data.success) throw new Error(`Web3Forms responded ${res.status}`);
      setStatus("sent");
      form.reset();
      setTimeout(() => setStatus("idle"), 6000);
    } catch {
      setStatus("error");
    }
  };
  const socials = [
    { name: "GitHub", handle: "@ahmedali786166", href: "https://github.com/ahmedali786166" },
    { name: "LinkedIn", handle: "/in/ahmed-ali", href: "https://www.linkedin.com/in/ahmed-ali-ba53ba384" },
    { name: "Instagram", handle: "@call.me.___.insane", href: "https://www.instagram.com/call.me.___.insane" },
  ];
  const input = "w-full rounded-xl border border-input bg-glass px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary";
  return (
    <footer id="contact" className="relative overflow-hidden px-6 pt-28 pb-10">
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-[30rem] w-[40rem] -translate-x-1/2 rounded-full bg-primary/15 blur-[140px]" />
      <div className="relative mx-auto max-w-6xl">
        <Reveal className="text-center">
          <h2 className="text-5xl font-semibold tracking-tight sm:text-7xl">
            Ready to build<br /><span className="text-gradient">something great?</span>
          </h2>
        <a href="mailto:ahmedalisohu3@gmail.com" className="mt-6 inline-block text-lg text-muted-foreground underline-offset-8 transition-colors hover:text-primary hover:underline">ahmedalisohu3@gmail.com</a>
        </Reveal>
        <div className="mt-16 grid gap-8 lg:grid-cols-5">
          <Reveal className="lg:col-span-3">
            <form onSubmit={onSubmit} className="glass space-y-4 rounded-3xl p-6 sm:p-8">
              <div className="grid gap-4 sm:grid-cols-2">
                <input required name="name" placeholder="Your name" className={input} />
                <input required name="email" type="email" placeholder="Your email" className={input} />
              </div>
              <textarea required name="message" rows={4} placeholder="Tell me about your project" className={input} />
              {status === "sent" && (
                <p className="text-sm text-accent">Message sent — I'll get back to you soon ✓</p>
              )}
              {status === "error" && (
                <p className="text-sm text-destructive">
                  Couldn't send automatically —{" "}
                  <a href="mailto:ahmedalisohu3@gmail.com" className="font-medium underline underline-offset-4">
                    email me directly
                  </a>{" "}
                  and I'll reply soon.
                </p>
              )}
              <button
                disabled={status === "sending"}
                className="w-full rounded-full bg-primary py-3.5 font-medium text-primary-foreground shadow-glow transition-transform hover:scale-[1.02] disabled:cursor-wait disabled:opacity-70"
              >
                {status === "sending" ? "Sending..." : status === "sent" ? "Message sent ✓" : "Send message"}
              </button>
            </form>
          </Reveal>
          <div className="space-y-4 lg:col-span-2">
            {socials.map((s, i) => (
              <Reveal key={s.name} delay={i * 0.1}>
                <a href={s.href} target="_blank" rel="noreferrer" className="glass group flex items-center justify-between rounded-2xl p-5 transition-colors hover:border-primary/50">
                  <div>
                    <p className="font-display text-lg font-semibold">{s.name}</p>
                    <p className="text-sm text-muted-foreground">{s.handle}</p>
                  </div>
                  <span className="text-xl text-primary transition-transform group-hover:-rotate-45">→</span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
        <p className="mt-20 text-center text-sm text-muted-foreground">© {new Date().getFullYear()} Ahmed Alee. Crafted with care.</p>
      </div>
    </footer>
  );
}

function Index() {
  return (
    <main>
      <Nav />
      <Hero />
      <About />
      <Projects />
      <Skills />
      <Contact />
    </main>
  );
}
