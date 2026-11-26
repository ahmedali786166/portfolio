import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  BarChart3,
  ChevronRight,
  Github,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Settings,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { collectionList, settingFields, type CollectionDef, type FieldDef } from "@/lib/collections";
import {
  adminDelete,
  adminDeleteInquiry,
  adminLogin,
  adminLogout,
  adminSave,
  adminSaveSettings,
  adminSession,
  adminSnapshot,
  adminUpdateInquiry,
  getGithub,
} from "@/backend/fns";
import type { AdminSnapshot, AnalyticsSummary } from "@/backend/repository";
import type { GithubData } from "@/backend/github";
import type {
  Certification,
  Education,
  Experience,
  Inquiry,
  Post,
  Project,
  PublicSettings,
  Service,
  SkillGroup,
  Testimonial,
} from "@/lib/content";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin · Ahmed Alee" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

type Session = { authed: boolean; configured: boolean; database: boolean; email: string };

type CollectionRecord = Project | SkillGroup | Service | Post | Experience | Education | Certification | Testimonial;

const extraTabs = [
  { key: "overview", label: "Overview" },
  { key: "inquiries", label: "Inquiries" },
  { key: "settings", label: "Settings" },
  { key: "analytics", label: "Analytics" },
  { key: "github", label: "GitHub" },
] as const;

function splitLines(value: string): string[] {
  return value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function formatDate(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function entriesFor(snapshot: AdminSnapshot, key: string): CollectionRecord[] {
  return (snapshot as unknown as Record<string, CollectionRecord[]>)[key] ?? [];
}

function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [snapshot, setSnapshot] = useState<AdminSnapshot | null>(null);
  const [booting, setBooting] = useState(true);
  const [tab, setTab] = useState<string>("overview");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    adminSession()
      .then((value) => {
        if (alive) setSession(value);
      })
      .catch(() => {
        if (alive) setSession({ authed: false, configured: false, database: false, email: "" });
      })
      .finally(() => {
        if (alive) setBooting(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const reload = useCallback(async () => {
    try {
      const data = await adminSnapshot();
      if (data.authed && "projects" in data) {
        setSnapshot(data);
        setError("");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load the dashboard.");
    }
  }, []);

  useEffect(() => {
    if (session?.authed) void reload();
  }, [session?.authed, reload]);

  const handleLogin = async (email: string, password: string): Promise<string | null> => {
    try {
      const result = await adminLogin({ data: { email, password } });
      if (!result.ok) return result.error;
      const refreshed = await adminSession();
      setSession(refreshed);
      return null;
    } catch {
      return "Could not sign in. Please try again.";
    }
  };

  const handleLogout = async () => {
    await adminLogout();
    setSession({ ...(session ?? { configured: true, database: true }), authed: false, email: "" });
    setSnapshot(null);
    setTab("overview");
  };

  if (booting) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        <RefreshCw size={16} className="mr-2 animate-spin" /> Loading admin…
      </div>
    );
  }

  if (!session?.authed) {
    return <LoginScreen configured={session?.configured ?? false} database={session?.database ?? false} onSubmit={handleLogin} />;
  }

  const unread = snapshot?.inquiries.filter((item) => item.status === "NEW").length ?? 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="pointer-events-none fixed -left-40 top-10 h-[28rem] w-[28rem] rounded-full bg-primary/10 blur-[140px]" />
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-primary/15 p-2 text-primary">
              <LayoutDashboard size={18} />
            </span>
            <div>
              <p className="font-display text-base font-semibold leading-tight">Portfolio admin</p>
              <p className="text-xs text-muted-foreground">{session.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="hidden items-center gap-1.5 rounded-full border border-border px-3 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
            >
              View site <ArrowUpRight size={13} />
            </Link>
            <button
              type="button"
              onClick={() => void reload()}
              className="rounded-full border border-border p-2 text-muted-foreground transition-colors hover:text-foreground"
              aria-label="Refresh data"
            >
              <RefreshCw size={15} />
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[240px_1fr]">
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <nav aria-label="Admin sections" className="glass flex gap-1 overflow-x-auto rounded-2xl p-2 lg:flex-col">
            {[
              ...extraTabs.slice(0, 1),
              ...collectionList.map((item) => ({ key: item.key, label: item.label })),
              ...extraTabs.slice(1),
            ].map((item) => {
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setTab(item.key);
                    setNotice("");
                    setError("");
                  }}
                  className={`flex shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                    active ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.key === "inquiries" && unread > 0 && (
                    <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-accent-foreground">{unread}</span>
                  )}
                  {active && <ChevronRight size={13} className="hidden lg:block" />}
                </button>
              );
            })}
          </nav>
          {!session.database && (
            <p className="mt-4 rounded-xl border border-accent/30 bg-accent/10 p-3 text-xs text-accent">
              Database not configured. Reads fall back to static content and writes are disabled. Set TURSO_DATABASE_URL and
              TURSO_AUTH_TOKEN.
            </p>
          )}
        </aside>

        <main className="min-w-0">
          {(notice || error) && (
            <div
              className={`mb-4 rounded-xl border px-4 py-3 text-sm ${
                error ? "border-destructive/40 bg-destructive/10 text-destructive" : "border-primary/30 bg-primary/10 text-primary"
              }`}
            >
              {error || notice}
            </div>
          )}
          {!snapshot ? (
            <div className="glass flex items-center justify-center rounded-2xl p-12 text-sm text-muted-foreground">
              <RefreshCw size={16} className="mr-2 animate-spin" /> Loading content…
            </div>
          ) : (
            <>
              {tab === "overview" && <Overview snapshot={snapshot} onOpenTab={setTab} />}
              {tab === "inquiries" && (
                <Inquiries
                  items={snapshot.inquiries}
                  onChanged={reload}
                  onError={setError}
                  onNotice={setNotice}
                />
              )}
              {tab === "settings" && (
                <SettingsPanel
                  settings={snapshot.settings}
                  onSaved={async () => {
                    await reload();
                    setNotice("Settings saved.");
                  }}
                  onError={setError}
                />
              )}
              {tab === "analytics" && <AnalyticsPanel analytics={snapshot.analytics} />}
              {tab === "github" && (
                <GithubPanel
                  settings={snapshot.settings}
                  onSettingsSaved={async (message) => {
                    await reload();
                    setNotice(message);
                  }}
                  onError={setError}
                />
              )}
              {collectionList.map((def) =>
                tab === def.key ? (
                  <CollectionPanel
                    key={def.key}
                    def={def}
                    records={entriesFor(snapshot, def.key)}
                    onChanged={async () => {
                      await reload();
                    }}
                    onNotice={setNotice}
                    onError={setError}
                  />
                ) : null,
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function LoginScreen({
  configured,
  database,
  onSubmit,
}: {
  configured: boolean;
  database: boolean;
  onSubmit: (email: string, password: string) => Promise<string | null>;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const message = await onSubmit(email, password);
    if (message) setError(message);
    setBusy(false);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-primary/10 blur-[130px]" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-accent/8 blur-[130px]" />
      <div className="glass relative w-full max-w-md rounded-3xl p-8">
        <span className="inline-flex rounded-2xl bg-primary/15 p-3 text-primary">
          <Lock size={20} />
        </span>
        <h1 className="mt-5 font-display text-2xl font-semibold">Admin sign in</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Private dashboard for projects, blog posts, inquiries and site settings.
        </p>
        {!configured && (
          <div className="mt-4 rounded-xl border border-accent/30 bg-accent/10 p-3 text-xs leading-relaxed text-accent">
            Admin access is not configured. Add <code>ADMIN_EMAIL</code>, <code>ADMIN_PASSWORD</code> and <code>SESSION_SECRET</code> to
            the environment, then restart the server.
          </div>
        )}
        {!database && configured && (
          <div className="mt-4 rounded-xl border border-accent/30 bg-accent/10 p-3 text-xs leading-relaxed text-accent">
            No database detected. Sign-in works, but content changes require <code>TURSO_DATABASE_URL</code> and{" "}
            <code>TURSO_AUTH_TOKEN</code>.
          </div>
        )}
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm">
            <span className="text-muted-foreground">Email</span>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-input bg-background/60 px-4 py-2.5 text-sm outline-none transition-colors focus:border-primary/60"
            />
          </label>
          <label className="block text-sm">
            <span className="text-muted-foreground">Password</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-input bg-background/60 px-4 py-2.5 text-sm outline-none transition-colors focus:border-primary/60"
            />
          </label>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.01] disabled:cursor-wait disabled:opacity-60"
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <Link to="/" className="mt-5 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground">
          Back to portfolio <ArrowUpRight size={12} />
        </Link>
      </div>
    </div>
  );
}

function Overview({ snapshot, onOpenTab }: { snapshot: AdminSnapshot; onOpenTab: (tab: string) => void }) {
  const stats = [
    { label: "Page views", value: snapshot.analytics.pageViews, tab: "analytics" },
    { label: "Unique visitors", value: snapshot.analytics.visitors, tab: "analytics" },
    { label: "Project views", value: snapshot.analytics.projectViews, tab: "analytics" },
    { label: "Inquiries", value: snapshot.inquiries.length, tab: "inquiries" },
  ];
  const content = [
    { label: "Projects", value: snapshot.projects.length, tab: "projects" },
    { label: "Blog posts", value: snapshot.posts.length, tab: "posts" },
    { label: "Skills", value: snapshot.skills.length, tab: "skills" },
    { label: "Services", value: snapshot.services.length, tab: "services" },
  ];
  const latest = snapshot.inquiries.slice(0, 3);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onOpenTab(item.tab)}
            className="glass rounded-2xl p-5 text-left transition-colors hover:border-primary/40"
          >
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{item.label}</p>
            <p className="mt-2 font-display text-3xl font-semibold text-primary">{item.value}</p>
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {content.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onOpenTab(item.tab)}
            className="glass rounded-2xl p-5 text-left transition-colors hover:border-primary/40"
          >
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{item.label}</p>
            <p className="mt-2 font-display text-2xl font-semibold">{item.value}</p>
          </button>
        ))}
      </div>
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Latest inquiries</h2>
          <button type="button" onClick={() => onOpenTab("inquiries")} className="text-xs text-primary">
            View all
          </button>
        </div>
        {latest.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No inquiries yet. Messages from the contact form appear here.</p>
        ) : (
          <ul className="mt-4 divide-y divide-border/60">
            {latest.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span>
                  <span className="font-medium">{item.name}</span>{" "}
                  <span className="text-muted-foreground">· {item.projectType || "General"}</span>
                </span>
                <span className="text-xs text-muted-foreground">{formatDate(item.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="glass rounded-2xl p-6">
        <h2 className="font-semibold">Environment</h2>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 px-3 py-2">
            <dt className="text-muted-foreground">Database</dt>
            <dd className={snapshot.database ? "text-primary" : "text-accent"}>{snapshot.database ? "Connected" : "Not configured"}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 px-3 py-2">
            <dt className="text-muted-foreground">Signed in as</dt>
            <dd className="truncate">{snapshot.email}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

function fieldSummary(def: CollectionDef, record: CollectionRecord): string {
  const value = (record as unknown as Record<string, unknown>)[def.fields[0]?.key ?? ""];
  return typeof value === "string" ? value : String(value ?? "");
}

function CollectionPanel({
  def,
  records,
  onChanged,
  onNotice,
  onError,
}: {
  def: CollectionDef;
  records: CollectionRecord[];
  onChanged: () => Promise<void>;
  onNotice: (message: string) => void;
  onError: (message: string) => void;
}) {
  const [editing, setEditing] = useState<CollectionRecord | "new" | null>(null);

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold">{def.label}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{def.description}</p>
          </div>
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            <Plus size={15} /> New {def.singular}
          </button>
        </div>
        {editing && (
          <EntryEditor
            def={def}
            record={editing === "new" ? null : editing}
            onCancel={() => setEditing(null)}
            onSaved={async () => {
              setEditing(null);
              await onChanged();
              onNotice(`${def.label} saved.`);
            }}
            onError={onError}
          />
        )}
      </div>

      <div className="space-y-3">
        {records.length === 0 && (
          <div className="glass rounded-2xl p-8 text-center text-sm text-muted-foreground">
            Nothing here yet. Create the first {def.singular}.
          </div>
        )}
        {records.map((record) => {
          const id = Number((record as unknown as { id?: number }).id ?? 0);
          const published = Boolean((record as unknown as { published?: boolean }).published);
          return (
            <div key={id} className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
              <div className="min-w-0">
                <p className="truncate font-medium">{fieldSummary(def, record)}</p>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className={`rounded-full px-2 py-0.5 ${published ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground"}`}>
                    {published ? "Published" : "Draft"}
                  </span>
                  {def.key === "projects" && (
                    <span>{(record as Project).views} views · {(record as Project).category}</span>
                  )}
                  {def.key === "posts" && <span>{(record as Post).views} views · {(record as Post).category}</span>}
                  {def.key === "services" && <span>{(record as Service).icon}</span>}
                  {def.key === "skills" && <span>{(record as SkillGroup).items.length} skills</span>}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(record)}
                  className="rounded-full border border-border p-2 text-muted-foreground transition-colors hover:text-primary"
                  aria-label={`Edit ${fieldSummary(def, record)}`}
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete this ${def.singular}? This cannot be undone.`)) return;
                    const result = await adminDelete({ data: { collection: def.key, id } });
                    if (!result.ok) {
                      onError(result.error ?? "Delete failed.");
                      return;
                    }
                    await onChanged();
                    onNotice(`${def.label} deleted.`);
                  }}
                  className="rounded-full border border-border p-2 text-muted-foreground transition-colors hover:text-destructive"
                  aria-label={`Delete ${fieldSummary(def, record)}`}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function initialValues(def: CollectionDef, record: CollectionRecord | null): Record<string, string | boolean> {
  const source = record as unknown as Record<string, unknown> | null;
  const values: Record<string, string | boolean> = {};
  for (const field of def.fields) {
    const raw = source ? source[field.key] : field.defaultValue;
    if (field.type === "checkbox") values[field.key] = Boolean(raw);
    else if (field.type === "tags") values[field.key] = Array.isArray(raw) ? raw.join("\n") : String(raw ?? "");
    else if (field.type === "date") values[field.key] = String(raw ?? "").slice(0, 10);
    else values[field.key] = raw === undefined || raw === null ? "" : String(raw);
  }
  return values;
}

function FieldInput({
  field,
  value,
  onChange,
}: {
  field: FieldDef;
  value: string | boolean;
  onChange: (value: string | boolean) => void;
}) {
  const base = "mt-1.5 w-full rounded-xl border border-input bg-background/60 px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-primary/60";
  if (field.type === "checkbox") {
    return (
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) => onChange(event.target.checked)}
          className="size-4 rounded border-input accent-[var(--primary)]"
        />
        <span>{field.label}</span>
      </label>
    );
  }
  const label = (
    <span className="text-sm text-muted-foreground">
      {field.label}
      {field.required && <span className="text-accent"> *</span>}
    </span>
  );
  if (field.type === "textarea") {
    return (
      <label className="block">
        {label}
        <textarea
          required={field.required}
          rows={field.key === "body" ? 12 : field.key === "description" || field.key === "summary" ? 4 : 3}
          value={String(value)}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder}
          className={base}
        />
        {field.help && <span className="mt-1 block text-xs text-muted-foreground">{field.help}</span>}
      </label>
    );
  }
  if (field.type === "tags") {
    return (
      <label className="block">
        {label}
        <textarea
          rows={3}
          value={String(value)}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder}
          className={base}
        />
        <span className="mt-1 block text-xs text-muted-foreground">{field.help ?? "One item per line."}</span>
      </label>
    );
  }
  if (field.type === "select") {
    return (
      <label className="block">
        {label}
        <select value={String(value)} onChange={(event) => onChange(event.target.value)} className={base}>
          {!field.required && <option value="">—</option>}
          {(field.options ?? []).map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <label className="block">
      {label}
      <input
        type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
        required={field.required}
        value={String(value)}
        onChange={(event) => onChange(event.target.value)}
        placeholder={field.placeholder}
        className={base}
      />
      {field.help && <span className="mt-1 block text-xs text-muted-foreground">{field.help}</span>}
    </label>
  );
}

function EntryEditor({
  def,
  record,
  onCancel,
  onSaved,
  onError,
}: {
  def: CollectionDef;
  record: CollectionRecord | null;
  onCancel: () => void;
  onSaved: () => Promise<void>;
  onError: (message: string) => void;
}) {
  const [values, setValues] = useState(() => initialValues(def, record));
  const [busy, setBusy] = useState(false);
  const id = record ? Number((record as unknown as { id?: number }).id ?? 0) : undefined;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    const payload: Record<string, unknown> = {};
    for (const field of def.fields) {
      const value = values[field.key];
      payload[field.key] = field.type === "tags" ? splitLines(String(value)) : value;
    }
    const result = await adminSave({ data: { collection: def.key, id, values: payload } });
    setBusy(false);
    if (!result.ok) {
      onError(result.error ?? "Could not save.");
      return;
    }
    await onSaved();
  };

  return (
    <form onSubmit={submit} className="mt-5 rounded-2xl border border-primary/25 bg-secondary/30 p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">
          {id ? `Edit ${def.singular}` : `New ${def.singular}`}
        </h3>
        <button type="button" onClick={onCancel} aria-label="Close editor" className="rounded-full p-1 text-muted-foreground hover:text-foreground">
          <X size={16} />
        </button>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {def.fields.map((field) => (
          <div key={field.key} className={field.type === "textarea" || field.type === "tags" ? "sm:col-span-2" : ""}>
            <FieldInput
              field={field}
              value={values[field.key] ?? ""}
              onChange={(value) => setValues((current) => ({ ...current, [field.key]: value }))}
            />
          </div>
        ))}
      </div>
      <div className="mt-5 flex items-center gap-3">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          <Save size={15} /> {busy ? "Saving…" : "Save"}
        </button>
        <button type="button" onClick={onCancel} className="text-sm text-muted-foreground hover:text-foreground">
          Cancel
        </button>
      </div>
    </form>
  );
}

function Inquiries({
  items,
  onChanged,
  onNotice,
  onError,
}: {
  items: Inquiry[];
  onChanged: () => Promise<void>;
  onNotice: (message: string) => void;
  onError: (message: string) => void;
}) {
  const [filter, setFilter] = useState<"ALL" | Inquiry["status"]>("ALL");
  const filtered = filter === "ALL" ? items : items.filter((item) => item.status === filter);

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold">Inquiries</h2>
            <p className="mt-1 text-sm text-muted-foreground">Messages submitted through the contact form.</p>
          </div>
          <div className="flex gap-1 rounded-full border border-border p-1 text-xs">
            {(["ALL", "NEW", "READ", "ARCHIVED"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setFilter(option)}
                className={`rounded-full px-3 py-1.5 ${filter === option ? "bg-primary/15 text-primary" : "text-muted-foreground"}`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>
      {filtered.length === 0 && (
        <div className="glass rounded-2xl p-8 text-center text-sm text-muted-foreground">No inquiries in this view.</div>
      )}
      {filtered.map((item) => (
        <article key={item.id} className="glass rounded-2xl p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold">
                {item.name} <span className="text-xs font-normal text-muted-foreground">· {formatDate(item.createdAt)}</span>
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {item.email} · {item.projectType || "General"} · {item.budget || "Budget not specified"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={item.status}
                onChange={async (event) => {
                  const result = await adminUpdateInquiry({ data: { id: item.id, status: event.target.value as Inquiry["status"] } });
                  if (!result.ok) {
                    onError("Could not update status.");
                    return;
                  }
                  await onChanged();
                }}
                className="rounded-full border border-input bg-background/60 px-3 py-1.5 text-xs"
              >
                <option value="NEW">NEW</option>
                <option value="READ">READ</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </select>
              <a
                href={`mailto:${item.email}?subject=${encodeURIComponent("Re: your portfolio inquiry")}`}
                className="rounded-full border border-border p-2 text-muted-foreground transition-colors hover:text-primary"
                aria-label="Reply by email"
              >
                <Mail size={14} />
              </a>
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm("Delete this inquiry permanently?")) return;
                  const result = await adminDeleteInquiry({ data: item.id });
                  if (!result.ok) {
                    onError("Could not delete inquiry.");
                    return;
                  }
                  await onChanged();
                  onNotice("Inquiry deleted.");
                }}
                className="rounded-full border border-border p-2 text-muted-foreground transition-colors hover:text-destructive"
                aria-label="Delete inquiry"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
          <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">{item.message}</p>
        </article>
      ))}
    </div>
  );
}

function SettingsPanel({
  settings,
  onSaved,
  onError,
}: {
  settings: PublicSettings;
  onSaved: () => Promise<void>;
  onError: (message: string) => void;
}) {
  const [values, setValues] = useState<Record<string, string | boolean>>(() => {
    const next: Record<string, string | boolean> = {};
    for (const field of settingFields) {
      const raw = (settings as unknown as Record<string, unknown>)[field.key];
      if (field.type === "checkbox") next[field.key] = Boolean(raw);
      else if (field.type === "tags") next[field.key] = Array.isArray(raw) ? raw.join("\n") : String(raw ?? "");
      else next[field.key] = raw === undefined || raw === null ? "" : String(raw);
    }
    return next;
  });
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    const result = await adminSaveSettings({
      data: {
        resumeUrl: String(values["resumeUrl"] ?? ""),
        availability: String(values["availability"] ?? ""),
        freelance: Boolean(values["freelance"]),
        currentlyLearning: splitLines(String(values["currentlyLearning"] ?? "")),
        githubUsername: String(values["githubUsername"] ?? ""),
        featuredRepos: splitLines(String(values["featuredRepos"] ?? "")),
        hiddenRepos: splitLines(String(values["hiddenRepos"] ?? "")),
      },
    });
    setBusy(false);
    if (!result.ok) {
      onError(result.error ?? "Could not save settings.");
      return;
    }
    await onSaved();
  };

  return (
    <form onSubmit={submit} className="glass rounded-2xl p-5">
      <div className="flex items-center gap-2">
        <Settings size={18} className="text-primary" />
        <h2 className="font-display text-xl font-semibold">Résumé &amp; site settings</h2>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Availability, résumé PDF and the manually selected GitHub repositories shown on the homepage.
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {settingFields.map((field) => (
          <div key={field.key} className={field.type === "tags" ? "sm:col-span-2" : ""}>
            <FieldInput
              field={field}
              value={values[field.key] ?? ""}
              onChange={(value) => setValues((current) => ({ ...current, [field.key]: value }))}
            />
          </div>
        ))}
      </div>
      <button
        type="submit"
        disabled={busy}
        className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-60"
      >
        <Save size={15} /> {busy ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}

function AnalyticsPanel({ analytics }: { analytics: AnalyticsSummary }) {
  const maxDaily = Math.max(1, ...analytics.daily.map((day) => day.count));
  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-5">
        <div className="flex items-center gap-2">
          <BarChart3 size={18} className="text-primary" />
          <h2 className="font-display text-xl font-semibold">Privacy-conscious analytics</h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          First-party counts only. No cookies, no raw IP addresses stored, Do Not Track respected.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Page views", value: analytics.pageViews },
          { label: "Unique visitors", value: analytics.visitors },
          { label: "Project views", value: analytics.projectViews },
          { label: "Inquiries", value: analytics.inquiries },
        ].map((item) => (
          <div key={item.label} className="glass rounded-2xl p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{item.label}</p>
            <p className="mt-2 font-display text-3xl font-semibold text-primary">{item.value}</p>
          </div>
        ))}
      </div>
      <div className="glass rounded-2xl p-5">
        <h3 className="font-semibold">Last 14 days</h3>
        <div className="mt-4 flex items-end gap-1.5">
          {analytics.daily.length === 0 && <p className="text-sm text-muted-foreground">No traffic recorded yet.</p>}
          {analytics.daily.map((day) => (
            <div key={day.day} className="group flex flex-1 flex-col items-center gap-1">
              <div
                className="w-full rounded-t bg-primary/70 transition-colors group-hover:bg-primary"
                style={{ height: `${Math.max(4, (day.count / maxDaily) * 96)}px` }}
                title={`${day.day}: ${day.count}`}
              />
              <span className="text-[9px] text-muted-foreground">{day.day.slice(5)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold">Most visited pages</h3>
          {analytics.topPages.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">Nothing recorded yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {analytics.topPages.map((page) => (
                <li key={page.path} className="flex items-center justify-between gap-3">
                  <span className="truncate text-muted-foreground">{page.path}</span>
                  <span className="font-medium">{page.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold">Traffic sources</h3>
          {analytics.sources.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">Nothing recorded yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {analytics.sources.map((source) => (
                <li key={source.host} className="flex items-center justify-between gap-3">
                  <span className="truncate text-muted-foreground">{source.host}</span>
                  <span className="font-medium">{source.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function GithubPanel({
  settings,
  onSettingsSaved,
  onError,
}: {
  settings: PublicSettings;
  onSettingsSaved: (message: string) => Promise<void>;
  onError: (message: string) => void;
}) {
  const [data, setData] = useState<GithubData | null>(null);
  const [loading, setLoading] = useState(true);
  const featured = useMemo(() => new Set(settings.featuredRepos), [settings.featuredRepos]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    getGithub()
      .then((value) => {
        if (alive) setData(value);
      })
      .catch(() => {
        if (alive) setData({ profile: null, repos: [], featured: settings.featuredRepos, available: false, reason: "GitHub unavailable" });
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [settings.featuredRepos]);

  const toggle = async (name: string) => {
    const next = settings.featuredRepos.includes(name)
      ? settings.featuredRepos.filter((repo) => repo !== name)
      : [...settings.featuredRepos, name].slice(0, 12);
    const result = await adminSaveSettings({ data: { ...settings, featuredRepos: next } });
    if (!result.ok) {
      onError(result.error ?? "Could not update featured repositories.");
      return;
    }
    await onSettingsSaved(next.includes(name) ? `${name} added to featured repositories.` : `${name} removed from featured repositories.`);
  };

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-5">
        <div className="flex items-center gap-2">
          <Github size={18} className="text-primary" />
          <h2 className="font-display text-xl font-semibold">GitHub</h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Repositories are fetched server-side with a 10 minute cache. Featured repositories appear first on the homepage.
        </p>
        {loading && <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><RefreshCw size={14} className="animate-spin" /> Loading GitHub data…</p>}
        {!loading && data && !data.available && (
          <p className="mt-4 rounded-xl border border-accent/30 bg-accent/10 p-3 text-xs text-accent">
            {data.reason ?? "GitHub is unavailable right now."} Add an optional read-only GITHUB_TOKEN to raise API rate limits.
          </p>
        )}
        {data?.profile && (
          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
            <span className="text-muted-foreground">@{data.profile.login}</span>
            <span>{data.profile.publicRepos} public repos</span>
            <span>{data.profile.followers} followers</span>
          </div>
        )}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {data?.repos.map((repo) => {
          const isFeatured = featured.has(repo.name);
          return (
            <div key={repo.name} className="glass flex flex-col justify-between gap-3 rounded-2xl p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-medium">{repo.name}</p>
                  <button
                    type="button"
                    onClick={() => void toggle(repo.name)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] ${
                      isFeatured ? "border-accent/40 bg-accent/10 text-accent" : "border-border text-muted-foreground"
                    }`}
                  >
                    <Star size={11} className="mr-1 inline" /> {isFeatured ? "Featured" : "Feature"}
                  </button>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{repo.description || "No description."}</p>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  {repo.language || "—"} · {repo.stars} ★
                </span>
                <a href={repo.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary">
                  Open <ArrowUpRight size={12} />
                </a>
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground">
        Manage the username and featured list under Settings. Saved changes appear on the homepage immediately.
      </p>
    </div>
  );
}
