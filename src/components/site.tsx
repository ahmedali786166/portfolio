import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUp, Github, Instagram, Linkedin, Mail, Menu, MessageCircle, X } from "lucide-react";
import { EMAIL, GITHUB_URL, INSTAGRAM_URL, LINKEDIN_URL, WHATSAPP, WHATSAPP_DISPLAY } from "../lib/content";

type NavLink = { label: string; to: "/" | "/work" | "/blog" | "/resume"; hash?: string };

const navLinks: NavLink[] = [
  { label: "Work", to: "/work" },
  { label: "Blog", to: "/blog" },
  { label: "Résumé", to: "/resume" },
  { label: "Contact", to: "/", hash: "contact" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-3 z-50 mx-auto w-[94%] max-w-6xl">
      <nav
        aria-label="Primary"
        className={`glass flex items-center justify-between rounded-2xl px-4 transition-all duration-300 sm:px-5 ${
          scrolled ? "py-2.5" : "py-3.5"
        }`}
      >
        <Link to="/" className="font-display text-lg font-semibold tracking-tight">
          Ahmed<span className="text-primary">.</span>
        </Link>
        <div className="hidden gap-7 text-sm text-muted-foreground md:flex">
          {navLinks.map((link) => {
            const active = pathname === link.to;
            return (
              <Link
                key={link.label}
                to={link.to}
                {...(link.hash ? { hash: link.hash } : {})}
                className={active ? "text-foreground" : "transition-colors hover:text-foreground"}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/"
            hash="contact"
            className="hidden rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground sm:inline-flex"
          >
            Hire me
          </Link>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="rounded-full border border-border p-2 text-muted-foreground md:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="glass mt-2 rounded-2xl p-3 md:hidden">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              {...(link.hash ? { hash: link.hash } : {})}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-4 py-3 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 px-6 py-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-start">
          <div>
            <Link to="/" className="font-display text-lg font-semibold tracking-tight">
              Ahmed<span className="text-primary">.</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm text-muted-foreground">
              Full stack developer building production-style web applications with React, Node and SQL.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-10 gap-y-4 text-sm">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Pages</p>
              <Link to="/work" className="block text-muted-foreground transition-colors hover:text-foreground">
                Work
              </Link>
              <Link to="/blog" className="block text-muted-foreground transition-colors hover:text-foreground">
                Blog
              </Link>
              <Link to="/resume" className="block text-muted-foreground transition-colors hover:text-foreground">
                Résumé
              </Link>
            </div>
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Contact</p>
              <a href={`mailto:${EMAIL}`} className="flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground">
                <Mail size={14} /> Email
              </a>
              <a
                href={`https://wa.me/${WHATSAPP}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
              >
                <MessageCircle size={14} /> {WHATSAPP_DISPLAY}
              </a>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-start justify-between gap-4 border-t border-border/60 pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Ahmed Alee · Built with React, TypeScript &amp; Tailwind CSS.</p>
          <div className="flex items-center gap-3">
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" aria-label="GitHub" className="glass rounded-full p-2.5 transition-colors hover:text-primary">
              <Github size={16} />
            </a>
            <a href={LINKEDIN_URL} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="glass rounded-full p-2.5 transition-colors hover:text-primary">
              <Linkedin size={16} />
            </a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" aria-label="Instagram" className="glass rounded-full p-2.5 transition-colors hover:text-primary">
              <Instagram size={16} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!visible) return null;
  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="glass fixed bottom-6 right-5 z-40 rounded-full p-3 text-muted-foreground shadow-glow transition-colors hover:text-primary"
    >
      <ArrowUp size={18} />
    </button>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute -left-40 top-10 h-[28rem] w-[28rem] rounded-full bg-primary/10 blur-[140px]" />
      <div className="pointer-events-none absolute -right-24 top-1/3 h-[24rem] w-[24rem] rounded-full bg-accent/8 blur-[140px]" />
      <SiteHeader />
      <main className="relative pt-32">{children}</main>
      <SiteFooter />
      <BackToTop />
    </div>
  );
}

export function PageHeading({
  kicker,
  title,
  description,
}: {
  kicker: string;
  title: ReactNode;
  description?: string;
}) {
  return (
    <div className="mb-12 max-w-3xl">
      <p className="mb-3 text-sm uppercase tracking-[0.3em] text-primary">{kicker}</p>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
      {description && <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{description}</p>}
    </div>
  );
}
