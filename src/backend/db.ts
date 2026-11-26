import {
  defaultEducation,
  defaultProjects,
  defaultServices,
  defaultSettings,
  defaultSkills,
} from "../lib/content";

export interface Row {
  [key: string]: unknown;
  id?: number | string;
  slug?: string;
  title?: string;
  summary?: string;
  description?: string;
  category?: string;
  tags?: string | string[];
  highlights?: string | string[];
  features?: string | string[];
  challenges?: string;
  solutions?: string;
  imageUrl?: string;
  liveUrl?: string;
  repoUrl?: string;
  status?: string;
  featured?: number | boolean;
  badge?: string;
  views?: number;
  published?: number | boolean;
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
  icon?: string;
  items?: string | string[];
  ctaLabel?: string;
  body?: string;
  excerpt?: string;
  coverUrl?: string;
  publishedAt?: string;
  role?: string;
  company?: string;
  period?: string;
  institution?: string;
  issuer?: string;
  year?: string;
  url?: string;
  name?: string;
  quote?: string;
  sourceUrl?: string;
  email?: string;
  projectType?: string;
  budget?: string;
  message?: string;
  referrerHost?: string;
  key?: string;
  value?: string;
  count?: number;
  day?: string;
  path?: string;
  type?: string;
  visitorHash?: string;
  total?: number;
  resumeUrl?: string;
  availability?: string;
  freelance?: boolean;
  currentlyLearning?: string | string[];
  githubUsername?: string;
  featuredRepos?: string | string[];
}

export type DbAdapter = {
  all<T = Row>(sql: string, args?: unknown[]): Promise<T[]>;
  run(sql: string, args?: unknown[]): Promise<{ rowsAffected: number }>;
  exec(sql: string): Promise<void>;
};

const dynamicImport = new Function("specifier", "return import(specifier)") as (
  specifier: string,
) => Promise<Record<string, unknown>>;

function env(name: string): string | undefined {
  const value = typeof process !== "undefined" ? process.env?.[name] : undefined;
  return value && value.trim() ? value.trim() : undefined;
}

export function hasDatabase(): boolean {
  if (env("TURSO_DATABASE_URL")) return true;
  // Vercel functions have no persistent filesystem, so a Turso database is required there.
  return env("VERCEL") !== "1";
}

export function isRemoteDatabase(): boolean {
  return Boolean(env("TURSO_DATABASE_URL"));
}

type LocalState = { db: any; statements: Map<string, any> };

async function createLocalAdapter(): Promise<DbAdapter> {
  const sqlite = (await dynamicImport("node:sqlite")) as {
    DatabaseSync: new (file: string) => any;
  };
  const fs = (await dynamicImport("node:fs")) as {
    mkdirSync: (path: string, options: { recursive: boolean }) => void;
  };
  const path = (await dynamicImport("node:path")) as { join: (...parts: string[]) => string };

  const file = env("DATABASE_FILE") || path.join(process.cwd(), ".data", "portfolio.sqlite");
  fs.mkdirSync(path.join(process.cwd(), ".data"), { recursive: true });

  const state: LocalState = { db: new sqlite.DatabaseSync(file), statements: new Map() };
  state.db.exec("PRAGMA journal_mode = WAL;");

  const prepare = (sql: string) => {
    let statement = state.statements.get(sql);
    if (!statement) {
      statement = state.db.prepare(sql);
      state.statements.set(sql, statement);
    }
    return statement;
  };

  const args = (values: unknown[] = []) => values.map((value) => (value === undefined ? null : value));

  return {
    all: async <T,>(sql: string, values?: unknown[]) => prepare(sql).all(...args(values)) as T[],
    run: async (sql: string, values?: unknown[]) => {
      const result = prepare(sql).run(...args(values));
      return { rowsAffected: Number(result.changes ?? 0) };
    },
    exec: async (sql: string) => {
      state.db.exec(sql);
    },
  };
}

function toTursoArg(value: unknown): Record<string, unknown> {
  if (value === null || value === undefined) return { type: "null" };
  if (typeof value === "boolean") return { type: "integer", value: value ? "1" : "0" };
  if (typeof value === "number") {
    return Number.isInteger(value)
      ? { type: "integer", value: String(value) }
      : { type: "float", value: String(value) };
  }
  return { type: "text", value: String(value) };
}

function fromTursoValue(cell: { type: string; value?: unknown }): unknown {
  if (!cell || cell.value === undefined || cell.value === null) return null;
  if (cell.type === "integer" || cell.type === "float") return Number(cell.value);
  return cell.value;
}

async function createTursoAdapter(): Promise<DbAdapter> {
  const base = env("TURSO_DATABASE_URL")!.replace(/^libsql:\/\//, "https://").replace(/\/+$/, "");
  const token = env("TURSO_AUTH_TOKEN");
  const endpoint = `${base}/v2/pipeline`;

  async function pipeline(requests: unknown[]): Promise<any[]> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12_000);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ requests }),
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`Turso request failed (${response.status})`);
      }
      const payload = (await response.json()) as { results?: any[] };
      return payload.results ?? [];
    } finally {
      clearTimeout(timer);
    }
  }

  const execute = (sql: string, values: unknown[] = []) => ({
    type: "execute",
    stmt: { sql, args: values.map(toTursoArg) },
  });

  return {
    all: async <T,>(sql: string, values?: unknown[]) => {
      const [result] = await pipeline([execute(sql, values), { type: "close" }]);
      if (result?.type === "error") throw new Error(result.error?.message || "Database error");
      const rows = result?.response?.result?.rows ?? [];
      const cols = (result?.response?.result?.cols ?? []) as { name: string }[];
      return rows.map((row: any[]) => {
        const obj: Row = {};
        cols.forEach((col, index) => {
          obj[col.name] = fromTursoValue(row[index]);
        });
        return obj as T;
      });
    },
    run: async (sql: string, values?: unknown[]) => {
      const [result] = await pipeline([execute(sql, values), { type: "close" }]);
      if (result?.type === "error") throw new Error(result.error?.message || "Database error");
      return { rowsAffected: Number(result?.response?.result?.affected_row_count ?? 0) };
    },
    exec: async (sql: string) => {
      const statements = sql
        .split(";")
        .map((statement) => statement.trim())
        .filter(Boolean);
      const results = await pipeline([...statements.map((statement) => execute(statement)), { type: "close" }]);
      const failed = results.find((result) => result?.type === "error");
      if (failed) throw new Error(failed.error?.message || "Database error");
    },
  };
}

let adapterPromise: Promise<DbAdapter> | undefined;
let schemaPromise: Promise<void> | undefined;

export function getDb(): Promise<DbAdapter> {
  if (!adapterPromise) {
    adapterPromise = isRemoteDatabase() ? createTursoAdapter() : createLocalAdapter();
  }
  return adapterPromise;
}

const schema = `
CREATE TABLE IF NOT EXISTS meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Full Stack',
  tags TEXT NOT NULL DEFAULT '[]',
  highlights TEXT NOT NULL DEFAULT '[]',
  features TEXT NOT NULL DEFAULT '[]',
  challenges TEXT NOT NULL DEFAULT '',
  solutions TEXT NOT NULL DEFAULT '',
  imageUrl TEXT NOT NULL DEFAULT '',
  liveUrl TEXT NOT NULL DEFAULT '',
  repoUrl TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'COMPLETED',
  featured INTEGER NOT NULL DEFAULT 0,
  badge TEXT NOT NULL DEFAULT '',
  views INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1,
  sortOrder INTEGER NOT NULL DEFAULT 0,
  createdAt TEXT NOT NULL DEFAULT '',
  updatedAt TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'Code2',
  items TEXT NOT NULL DEFAULT '[]',
  sortOrder INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1,
  createdAt TEXT NOT NULL DEFAULT '',
  updatedAt TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'Layers',
  ctaLabel TEXT NOT NULL DEFAULT 'Start a project',
  sortOrder INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1,
  createdAt TEXT NOT NULL DEFAULT '',
  updatedAt TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Engineering',
  tags TEXT NOT NULL DEFAULT '[]',
  coverUrl TEXT NOT NULL DEFAULT '',
  featured INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 0,
  publishedAt TEXT NOT NULL DEFAULT '',
  views INTEGER NOT NULL DEFAULT 0,
  createdAt TEXT NOT NULL DEFAULT '',
  updatedAt TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS experience (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  role TEXT NOT NULL,
  company TEXT NOT NULL,
  period TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  sortOrder INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1,
  createdAt TEXT NOT NULL DEFAULT '',
  updatedAt TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS education (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  institution TEXT NOT NULL,
  period TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'IN_PROGRESS',
  sortOrder INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1,
  createdAt TEXT NOT NULL DEFAULT '',
  updatedAt TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS certifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  issuer TEXT NOT NULL,
  year TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL DEFAULT '',
  sortOrder INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1,
  createdAt TEXT NOT NULL DEFAULT '',
  updatedAt TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS testimonials (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT '',
  company TEXT NOT NULL DEFAULT '',
  quote TEXT NOT NULL,
  sourceUrl TEXT NOT NULL DEFAULT '',
  sortOrder INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1,
  createdAt TEXT NOT NULL DEFAULT '',
  updatedAt TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  projectType TEXT NOT NULL DEFAULT '',
  budget TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'NEW',
  createdAt TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS analytics_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,
  path TEXT NOT NULL,
  referrerHost TEXT NOT NULL DEFAULT '',
  visitorHash TEXT NOT NULL DEFAULT '',
  createdAt TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_posts_published ON posts (published, publishedAt);
CREATE INDEX IF NOT EXISTS idx_analytics_created ON analytics_events (createdAt);
`;

async function seed(db: DbAdapter) {
  const claimed = await db.run("INSERT OR IGNORE INTO meta (key, value) VALUES ('seeded_v1', '1')");
  if (claimed.rowsAffected === 0) return;

  const stamp = new Date().toISOString();
  for (const project of defaultProjects) {
    await db.run(
      `INSERT OR IGNORE INTO projects
        (slug, title, summary, description, category, tags, highlights, features, challenges, solutions,
         imageUrl, liveUrl, repoUrl, status, featured, badge, views, published, sortOrder, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        project.slug,
        project.title,
        project.summary,
        project.description,
        project.category,
        JSON.stringify(project.tags),
        JSON.stringify(project.highlights),
        JSON.stringify(project.features),
        project.challenges,
        project.solutions,
        project.imageUrl,
        project.liveUrl,
        project.repoUrl,
        project.status,
        project.featured ? 1 : 0,
        project.badge,
        project.views,
        project.published ? 1 : 0,
        project.sortOrder,
        stamp,
        stamp,
      ],
    );
  }

  for (const group of defaultSkills) {
    await db.run(
      `INSERT INTO skills (title, icon, items, sortOrder, published, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [group.title, group.icon, JSON.stringify(group.items), group.sortOrder, group.published ? 1 : 0, stamp, stamp],
    );
  }

  for (const service of defaultServices) {
    await db.run(
      `INSERT INTO services (title, description, icon, ctaLabel, sortOrder, published, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [service.title, service.description, service.icon, service.ctaLabel, service.sortOrder, service.published ? 1 : 0, stamp, stamp],
    );
  }

  for (const item of defaultEducation) {
    await db.run(
      `INSERT INTO education (title, institution, period, description, status, sortOrder, published, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [item.title, item.institution, item.period, item.description, item.status, item.sortOrder, item.published ? 1 : 0, stamp, stamp],
    );
  }

  for (const [key, value] of Object.entries(defaultSettings)) {
    await db.run("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)", [key, JSON.stringify(value)]);
  }
}

export function ensureDb(): Promise<DbAdapter> {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      const db = await getDb();
      await db.exec(schema);
      await seed(db);
    })().catch((error) => {
      schemaPromise = undefined;
      throw error;
    });
  }
  return schemaPromise.then(() => getDb());
}

export class DbUnavailableError extends Error {
  constructor() {
    super("Database is not configured. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.");
    this.name = "DbUnavailableError";
  }
}

export async function withDb<T>(work: (db: DbAdapter) => Promise<T>): Promise<T> {
  if (!hasDatabase()) throw new DbUnavailableError();
  const db = await ensureDb();
  return work(db);
}
