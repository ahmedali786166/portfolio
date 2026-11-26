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
} from "../lib/content";
import {
  defaultCertifications,
  defaultEducation,
  defaultExperience,
  defaultProjects,
  defaultServices,
  defaultSettings,
  defaultSkills,
  defaultTestimonials,
} from "../lib/content";
import { collections, type CollectionKey } from "../lib/collections";
import { withDb, type DbAdapter, type Row } from "./db";

type Json = Record<string, unknown>;

function text(value: unknown): string {
  return value === null || value === undefined ? "" : String(value);
}

function num(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function flag(value: unknown): boolean {
  return num(value) === 1;
}

function list(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  try {
    const parsed = JSON.parse(text(value));
    return Array.isArray(parsed) ? parsed.map(String).filter(Boolean) : [];
  } catch {
    return [];
  }
}

function isoDate(value: unknown): string {
  const raw = text(value);
  if (!raw) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return `${raw}T00:00:00.000Z`;
  return raw;
}

function mapProject(row: Row): Project {
  return {
    id: num(row.id),
    slug: text(row.slug),
    title: text(row.title),
    summary: text(row.summary),
    description: text(row.description),
    category: text(row.category),
    tags: list(row.tags),
    highlights: list(row.highlights),
    features: list(row.features),
    challenges: text(row.challenges),
    solutions: text(row.solutions),
    imageUrl: text(row.imageUrl),
    liveUrl: text(row.liveUrl),
    repoUrl: text(row.repoUrl),
    status: (text(row.status) as Project["status"]) || "COMPLETED",
    featured: flag(row.featured),
    badge: text(row.badge),
    views: num(row.views),
    published: flag(row.published),
    sortOrder: num(row.sortOrder),
    updatedAt: text(row.updatedAt),
  };
}

function mapSkill(row: Row): SkillGroup {
  return {
    id: num(row.id),
    title: text(row.title),
    icon: text(row.icon) || "Code2",
    items: list(row.items),
    sortOrder: num(row.sortOrder),
    published: flag(row.published),
  };
}

function mapService(row: Row): Service {
  return {
    id: num(row.id),
    title: text(row.title),
    description: text(row.description),
    icon: text(row.icon) || "Layers",
    ctaLabel: text(row.ctaLabel) || "Start a project",
    sortOrder: num(row.sortOrder),
    published: flag(row.published),
  };
}

function mapPost(row: Row): Post {
  return {
    id: num(row.id),
    slug: text(row.slug),
    title: text(row.title),
    excerpt: text(row.excerpt),
    body: text(row.body),
    category: text(row.category),
    tags: list(row.tags),
    coverUrl: text(row.coverUrl),
    featured: flag(row.featured),
    published: flag(row.published),
    publishedAt: text(row.publishedAt),
    updatedAt: text(row.updatedAt),
    views: num(row.views),
  };
}

function mapExperience(row: Row): Experience {
  return {
    id: num(row.id),
    role: text(row.role),
    company: text(row.company),
    period: text(row.period),
    description: text(row.description),
    sortOrder: num(row.sortOrder),
    published: flag(row.published),
  };
}

function mapEducation(row: Row): Education {
  return {
    id: num(row.id),
    title: text(row.title),
    institution: text(row.institution),
    period: text(row.period),
    description: text(row.description),
    status: text(row.status),
    sortOrder: num(row.sortOrder),
    published: flag(row.published),
  };
}

function mapCertification(row: Row): Certification {
  return {
    id: num(row.id),
    title: text(row.title),
    issuer: text(row.issuer),
    year: text(row.year),
    url: text(row.url),
    sortOrder: num(row.sortOrder),
    published: flag(row.published),
  };
}

function mapTestimonial(row: Row): Testimonial {
  return {
    id: num(row.id),
    name: text(row.name),
    role: text(row.role),
    company: text(row.company),
    quote: text(row.quote),
    sourceUrl: text(row.sourceUrl),
    sortOrder: num(row.sortOrder),
    published: flag(row.published),
  };
}

function mapInquiry(row: Row): Inquiry {
  return {
    id: num(row.id),
    name: text(row.name),
    email: text(row.email),
    projectType: text(row.projectType),
    budget: text(row.budget),
    message: text(row.message),
    status: (text(row.status) as Inquiry["status"]) || "NEW",
    createdAt: text(row.createdAt),
  };
}

async function loadSettings(db: DbAdapter): Promise<PublicSettings> {
  const rows = await db.all<Row>("SELECT key, value FROM settings");
  const values: Row = {};
  for (const row of rows) {
    const key = text(row.key);
    try {
      values[key] = JSON.parse(text(row.value));
    } catch {
      values[key] = text(row.value);
    }
  }
  return {
    resumeUrl: text(values.resumeUrl) || defaultSettings.resumeUrl,
    availability: text(values.availability) || defaultSettings.availability,
    freelance: values.freelance === undefined ? defaultSettings.freelance : Boolean(values.freelance),
    currentlyLearning: Array.isArray(values.currentlyLearning)
      ? values.currentlyLearning.map(String)
      : defaultSettings.currentlyLearning,
    githubUsername: text(values.githubUsername) || defaultSettings.githubUsername,
    featuredRepos: Array.isArray(values.featuredRepos)
      ? values.featuredRepos.map(String)
      : defaultSettings.featuredRepos,
    hiddenRepos: Array.isArray(values["hiddenRepos"])
      ? values["hiddenRepos"].map(String)
      : defaultSettings.hiddenRepos,
  };
}

function fallbackHome(): HomeData {
  return {
    projects: defaultProjects,
    skills: defaultSkills,
    services: defaultServices,
    testimonials: defaultTestimonials,
    settings: defaultSettings,
    source: "default",
  };
}

export type HomeData = {
  projects: Project[];
  skills: SkillGroup[];
  services: Service[];
  testimonials: Testimonial[];
  settings: PublicSettings;
  source: "database" | "default";
};

export async function getHomeData(): Promise<HomeData> {
  try {
    return await withDb(async (db) => {
      const [projects, skills, services, testimonials, settings] = await Promise.all([
        db.all<Row>("SELECT * FROM projects WHERE published = 1 ORDER BY featured DESC, sortOrder ASC, id DESC"),
        db.all<Row>("SELECT * FROM skills WHERE published = 1 ORDER BY sortOrder ASC, id ASC"),
        db.all<Row>("SELECT * FROM services WHERE published = 1 ORDER BY sortOrder ASC, id ASC"),
        db.all<Row>("SELECT * FROM testimonials WHERE published = 1 ORDER BY sortOrder ASC, id ASC"),
        loadSettings(db),
      ]);
      return {
        projects: projects.map(mapProject),
        skills: skills.map(mapSkill),
        services: services.map(mapService),
        testimonials: testimonials.map(mapTestimonial),
        settings,
        source: "database" as const,
      };
    });
  } catch (error) {
    console.warn("[portfolio] Using default content:", error instanceof Error ? error.message : error);
    return fallbackHome();
  }
}

export async function getProjectsPage() {
  try {
    return await withDb(async (db) => {
      const rows = await db.all<Row>("SELECT * FROM projects WHERE published = 1 ORDER BY featured DESC, sortOrder ASC, id DESC");
      return rows.map(mapProject);
    });
  } catch {
    return defaultProjects.filter((project) => project.published);
  }
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  try {
    return await withDb(async (db) => {
      const rows = await db.all<Row>("SELECT * FROM projects WHERE slug = ? AND published = 1 LIMIT 1", [slug]);
      return rows[0] ? mapProject(rows[0]) : null;
    });
  } catch {
    return defaultProjects.find((project) => project.slug === slug && project.published) ?? null;
  }
}

export async function recordProjectView(slug: string): Promise<void> {
  try {
    await withDb(async (db) => {
      await db.run("UPDATE projects SET views = views + 1 WHERE slug = ?", [slug]);
    });
  } catch {
    // The view counter is non-critical; never break a page for it.
  }
}

export async function getPostsPage() {
  try {
    return await withDb(async (db) => {
      const rows = await db.all<Row>("SELECT * FROM posts WHERE published = 1 ORDER BY featured DESC, publishedAt DESC, id DESC");
      return rows.map(mapPost);
    });
  } catch {
    return [] as Post[];
  }
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  try {
    return await withDb(async (db) => {
      const rows = await db.all<Row>("SELECT * FROM posts WHERE slug = ? AND published = 1 LIMIT 1", [slug]);
      return rows[0] ? mapPost(rows[0]) : null;
    });
  } catch {
    return null;
  }
}

export async function recordPostView(slug: string): Promise<void> {
  try {
    await withDb(async (db) => {
      await db.run("UPDATE posts SET views = views + 1 WHERE slug = ?", [slug]);
    });
  } catch {
    // Non-critical counter.
  }
}

export type ResumeData = {
  settings: PublicSettings;
  experience: Experience[];
  education: Education[];
  certifications: Certification[];
  projects: Project[];
  source: "database" | "default";
};

export async function getResumeData(): Promise<ResumeData> {
  try {
    return await withDb(async (db) => {
      const [settings, experience, education, certifications, projects] = await Promise.all([
        loadSettings(db),
        db.all<Row>("SELECT * FROM experience WHERE published = 1 ORDER BY sortOrder ASC, id ASC"),
        db.all<Row>("SELECT * FROM education WHERE published = 1 ORDER BY sortOrder ASC, id ASC"),
        db.all<Row>("SELECT * FROM certifications WHERE published = 1 ORDER BY sortOrder ASC, id ASC"),
        db.all<Row>("SELECT * FROM projects WHERE published = 1 ORDER BY sortOrder ASC, id ASC"),
      ]);
      return {
        settings,
        experience: experience.map(mapExperience),
        education: education.map(mapEducation),
        certifications: certifications.map(mapCertification),
        projects: projects.map(mapProject),
        source: "database" as const,
      };
    });
  } catch {
    return {
      settings: defaultSettings,
      experience: defaultExperience,
      education: defaultEducation,
      certifications: defaultCertifications,
      projects: defaultProjects.filter((project) => project.published),
      source: "default" as const,
    };
  }
}

export async function getSitemapContent() {
  try {
    return await withDb(async (db) => {
      const projects = await db.all<Row>("SELECT slug, updatedAt FROM projects WHERE published = 1");
      const posts = await db.all<Row>("SELECT slug, updatedAt FROM posts WHERE published = 1");
      return {
        projects: projects.map((row) => ({ slug: text(row.slug), updatedAt: text(row.updatedAt) })),
        posts: posts.map((row) => ({ slug: text(row.slug), updatedAt: text(row.updatedAt) })),
      };
    });
  } catch {
    return {
      projects: defaultProjects.filter((project) => project.published).map((project) => ({
        slug: project.slug,
        updatedAt: project.updatedAt ?? "",
      })),
      posts: [] as { slug: string; updatedAt: string }[],
    };
  }
}

export async function saveInquiry(input: {
  name: string;
  email: string;
  projectType: string;
  budget: string;
  message: string;
}): Promise<boolean> {
  try {
    await withDb(async (db) => {
      await db.run(
        "INSERT INTO inquiries (name, email, projectType, budget, message, status, createdAt) VALUES (?, ?, ?, ?, ?, 'NEW', ?)",
        [input.name, input.email, input.projectType, input.budget, input.message, new Date().toISOString()],
      );
    });
    return true;
  } catch (error) {
    console.warn("[portfolio] Inquiry not stored:", error instanceof Error ? error.message : error);
    return false;
  }
}

export async function recordAnalyticsEvent(input: {
  type: string;
  path: string;
  referrerHost: string;
  visitorHash: string;
}): Promise<void> {
  try {
    await withDb(async (db) => {
      await db.run(
        "INSERT INTO analytics_events (type, path, referrerHost, visitorHash, createdAt) VALUES (?, ?, ?, ?, ?)",
        [input.type, input.path, input.referrerHost, input.visitorHash, new Date().toISOString()],
      );
    });
  } catch {
    // Analytics must never affect the visitor.
  }
}

export type AnalyticsSummary = {
  pageViews: number;
  visitors: number;
  projectViews: number;
  inquiries: number;
  posts: number;
  topPages: { path: string; count: number }[];
  sources: { host: string; count: number }[];
  daily: { day: string; count: number }[];
};

const emptyAnalytics: AnalyticsSummary = {
  pageViews: 0,
  visitors: 0,
  projectViews: 0,
  inquiries: 0,
  posts: 0,
  topPages: [],
  sources: [],
  daily: [],
};

export async function getAnalytics(): Promise<AnalyticsSummary> {
  try {
    return await withDb(async (db) => {
      const [total, visitors, projectViews, inquiries, posts, topPages, sources, daily] = await Promise.all([
        db.all<Row>("SELECT COUNT(*) AS count FROM analytics_events WHERE type = 'page_view'"),
        db.all<Row>("SELECT COUNT(DISTINCT visitorHash) AS count FROM analytics_events WHERE visitorHash <> ''"),
        db.all<Row>("SELECT COUNT(*) AS count FROM analytics_events WHERE type = 'project_view'"),
        db.all<Row>("SELECT COUNT(*) AS count FROM inquiries"),
        db.all<Row>("SELECT COUNT(*) AS count FROM posts"),
        db.all<Row>(
          "SELECT path, COUNT(*) AS count FROM analytics_events WHERE type = 'page_view' GROUP BY path ORDER BY count DESC LIMIT 10",
        ),
        db.all<Row>(
          "SELECT referrerHost, COUNT(*) AS count FROM analytics_events WHERE referrerHost <> '' GROUP BY referrerHost ORDER BY count DESC LIMIT 10",
        ),
        db.all<Row>(
          `SELECT substr(createdAt, 1, 10) AS day, COUNT(*) AS count
             FROM analytics_events
            WHERE type = 'page_view' AND createdAt >= ?
            GROUP BY day ORDER BY day ASC`,
          [new Date(Date.now() - 13 * 86400000).toISOString()],
        ),
      ]);
      return {
        pageViews: num(total[0]?.count),
        visitors: num(visitors[0]?.count),
        projectViews: num(projectViews[0]?.count),
        inquiries: num(inquiries[0]?.count),
        posts: num(posts[0]?.count),
        topPages: topPages.map((row) => ({ path: text(row.path), count: num(row.count) })),
        sources: sources.map((row) => ({ host: text(row.referrerHost), count: num(row.count) })),
        daily: daily.map((row) => ({ day: text(row.day), count: num(row.count) })),
      };
    });
  } catch {
    return emptyAnalytics;
  }
}

export type AdminSnapshot = {
  authed: boolean;
  email: string;
  database: boolean;
  projects: Project[];
  skills: SkillGroup[];
  services: Service[];
  posts: Post[];
  experience: Experience[];
  education: Education[];
  certifications: Certification[];
  testimonials: Testimonial[];
  inquiries: Inquiry[];
  settings: PublicSettings;
  analytics: AnalyticsSummary;
};

export async function getAdminSnapshot(email: string, database: boolean): Promise<AdminSnapshot> {
  try {
    return await withDb(async (db) => {
      const [
        projects,
        skills,
        services,
        posts,
        experience,
        education,
        certifications,
        testimonials,
        inquiries,
        settings,
        analytics,
      ] = await Promise.all([
        db.all<Row>("SELECT * FROM projects ORDER BY sortOrder ASC, id DESC"),
        db.all<Row>("SELECT * FROM skills ORDER BY sortOrder ASC, id ASC"),
        db.all<Row>("SELECT * FROM services ORDER BY sortOrder ASC, id ASC"),
        db.all<Row>("SELECT * FROM posts ORDER BY publishedAt DESC, id DESC"),
        db.all<Row>("SELECT * FROM experience ORDER BY sortOrder ASC, id ASC"),
        db.all<Row>("SELECT * FROM education ORDER BY sortOrder ASC, id ASC"),
        db.all<Row>("SELECT * FROM certifications ORDER BY sortOrder ASC, id ASC"),
        db.all<Row>("SELECT * FROM testimonials ORDER BY sortOrder ASC, id ASC"),
        db.all<Row>("SELECT * FROM inquiries ORDER BY createdAt DESC LIMIT 200"),
        loadSettings(db),
        getAnalytics(),
      ]);
      return {
        authed: true,
        email,
        database,
        projects: projects.map(mapProject),
        skills: skills.map(mapSkill),
        services: services.map(mapService),
        posts: posts.map(mapPost),
        experience: experience.map(mapExperience),
        education: education.map(mapEducation),
        certifications: certifications.map(mapCertification),
        testimonials: testimonials.map(mapTestimonial),
        inquiries: inquiries.map(mapInquiry),
        settings,
        analytics,
      };
    });
  } catch (error) {
    console.warn("[portfolio] Admin snapshot failed:", error instanceof Error ? error.message : error);
    return {
      authed: true,
      email,
      database: false,
      projects: [],
      skills: [],
      services: [],
      posts: [],
      experience: [],
      education: [],
      certifications: [],
      testimonials: [],
      inquiries: [],
      settings: defaultSettings,
      analytics: emptyAnalytics,
    };
  }
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

export type SaveResult = { ok: boolean; error?: string; id?: number };

export async function saveCollectionEntry(
  collection: CollectionKey,
  id: number | undefined,
  input: Record<string, unknown>,
): Promise<SaveResult> {
  const definition = collections[collection];
  if (!definition) return { ok: false, error: "Unknown collection." };

  const values: Row = {};
  for (const field of definition.fields) {
    const raw = input[field.key];
    if (field.type === "tags") {
      const items = Array.isArray(raw)
        ? raw.map(String)
        : String(raw ?? "")
            .split(/\r?\n|,/)
            .map((item) => item.trim())
            .filter(Boolean);
      const cleaned = items.map((item) => item.slice(0, 120)).slice(0, 40);
      if (field.required && cleaned.length === 0) return { ok: false, error: `${field.label} is required.` };
      values[field.key] = JSON.stringify(cleaned);
      continue;
    }
    if (field.type === "checkbox") {
      values[field.key] = raw === true || raw === "true" || raw === "on" || raw === 1 || raw === "1" ? 1 : 0;
      continue;
    }
    if (field.type === "number") {
      values[field.key] = Math.max(0, Math.min(9999, Math.round(Number(raw) || 0)));
      continue;
    }
    if (field.type === "select") {
      const value = String(raw ?? "").trim();
      if (field.options && value && !field.options.includes(value)) {
        return { ok: false, error: `${field.label} has an invalid value.` };
      }
      if (field.required && !value) return { ok: false, error: `${field.label} is required.` };
      values[field.key] = value || String(field.defaultValue ?? "");
      continue;
    }
    if (field.type === "date") {
      const value = String(raw ?? "").trim().slice(0, 10);
      values[field.key] = isoDate(value);
      continue;
    }
    const value = String(raw ?? "").trim();
    const limit = field.type === "textarea" ? 20000 : 500;
    if (field.required && !value) return { ok: false, error: `${field.label} is required.` };
    values[field.key] = value.slice(0, limit);
  }

  if (definition.slugFrom) {
    const title = String(values[definition.slugFrom] ?? "");
    let slug = String(values.slug ?? "").trim() || slugify(title);
    if (!slug) return { ok: false, error: "A URL slug is required." };
    slug = slugify(slug);
    values.slug = slug;
  }

  if (collection === "posts") {
    if (values.published === 1 && !values.publishedAt) {
      values.publishedAt = new Date().toISOString();
    }
  }

  const now = new Date().toISOString();
  const columns = definition.fields.map((field) => field.key);
  const params = columns.map((column) => values[column]);

  try {
    return await withDb(async (db) => {
      if (id) {
        const assignments = columns.map((column) => `${column} = ?`).join(", ");
        await db.run(`UPDATE ${definition.table} SET ${assignments}, updatedAt = ? WHERE id = ?`, [...params, now, id]);
        return { ok: true, id };
      }
      if (definition.slugFrom) {
        const existing = await db.all<Row>(`SELECT id FROM ${definition.table} WHERE slug = ? LIMIT 1`, [values.slug]);
        if (existing.length > 0) {
          values.slug = `${values.slug}-${Date.now().toString(36).slice(-4)}`;
          params[columns.indexOf("slug")] = values.slug;
        }
      }
      const placeholders = columns.map(() => "?").join(", ");
      const inserted = await db.all<Row>(
        `INSERT INTO ${definition.table} (${columns.join(", ")}, createdAt, updatedAt) VALUES (${placeholders}, ?, ?) RETURNING id`,
        [...params, now, now],
      );
      return { ok: true, id: num(inserted[0]?.id) };
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save.";
    if (message.toLowerCase().includes("unique")) return { ok: false, error: "That slug is already in use." };
    return { ok: false, error: message };
  }
}

export async function deleteCollectionEntry(collection: CollectionKey, id: number): Promise<SaveResult> {
  const definition = collections[collection];
  if (!definition) return { ok: false, error: "Unknown collection." };
  try {
    return await withDb(async (db) => {
      await db.run(`DELETE FROM ${definition.table} WHERE id = ?`, [id]);
      return { ok: true };
    });
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Could not delete." };
  }
}

export async function updateInquiryStatus(id: number, status: string): Promise<SaveResult> {
  if (!["NEW", "READ", "ARCHIVED"].includes(status)) return { ok: false, error: "Invalid status." };
  try {
    return await withDb(async (db) => {
      await db.run("UPDATE inquiries SET status = ? WHERE id = ?", [status, id]);
      return { ok: true };
    });
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Could not update." };
  }
}

export async function removeInquiry(id: number): Promise<SaveResult> {
  try {
    return await withDb(async (db) => {
      await db.run("DELETE FROM inquiries WHERE id = ?", [id]);
      return { ok: true };
    });
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Could not delete." };
  }
}

export async function savePublicSettings(input: Partial<PublicSettings>): Promise<SaveResult> {
  try {
    return await withDb(async (db) => {
      const next: PublicSettings = {
        resumeUrl: String(input.resumeUrl ?? defaultSettings.resumeUrl).slice(0, 300),
        availability: String(input.availability ?? defaultSettings.availability).slice(0, 200),
        freelance: Boolean(input.freelance),
        currentlyLearning: (input.currentlyLearning ?? defaultSettings.currentlyLearning)
          .map((item) => String(item).slice(0, 120))
          .slice(0, 20),
        githubUsername: String(input.githubUsername ?? defaultSettings.githubUsername)
          .replace(/[^a-zA-Z0-9-]/g, "")
          .slice(0, 40),
        featuredRepos: (input.featuredRepos ?? defaultSettings.featuredRepos)
          .map((item) => String(item).slice(0, 100))
          .slice(0, 12),
        hiddenRepos: (input.hiddenRepos ?? defaultSettings.hiddenRepos)
          .map((item) => String(item).slice(0, 100))
          .slice(0, 50),
      };
      for (const [key, value] of Object.entries(next)) {
        await db.run(
          "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
          [key, JSON.stringify(value)],
        );
      }
      return { ok: true };
    });
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Could not save settings." };
  }
}

export { emptyAnalytics };
