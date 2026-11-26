import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, getRequestUrl } from "@tanstack/react-start/server";
import { z } from "zod";
import {
  adminConfigured,
  adminEmail,
  clearSession,
  clientIp,
  constantTimeEqual,
  issueSession,
  passwordMatches,
  rateLimit,
  requireSession,
  visitorHash,
} from "./auth";
import { hasDatabase } from "./db";
import { getGithubData } from "./github";
import {
  deleteCollectionEntry,
  getAdminSnapshot,
  getHomeData,
  getPostBySlug,
  getPostsPage,
  getProjectBySlug,
  getProjectsPage,
  getResumeData,
  recordAnalyticsEvent,
  recordPostView,
  recordProjectView,
  removeInquiry,
  saveCollectionEntry,
  saveInquiry,
  savePublicSettings,
  updateInquiryStatus,
} from "./repository";
import { collections, type CollectionKey } from "../lib/collections";
import { budgetOptions } from "../lib/content";

const unauthorized = { ok: false as const, error: "Please sign in again." };

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function sendInquiryEmail(input: {
  name: string;
  email: string;
  projectType: string;
  budget: string;
  message: string;
}): Promise<boolean> {
  const apiKey = process.env["RESEND_API_KEY"];
  const to = process.env["CONTACT_TO_EMAIL"] || process.env["ADMIN_EMAIL"];
  const from = process.env["RESEND_FROM"] || "Portfolio <onboarding@resend.dev>";
  if (!apiKey || !to) return false;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: input.email,
        subject: `Portfolio inquiry — ${input.projectType || "General"} from ${input.name}`,
        html: `<h2>New portfolio inquiry</h2>
          <p><strong>Name:</strong> ${escapeHtml(input.name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(input.email)}</p>
          <p><strong>Project type:</strong> ${escapeHtml(input.projectType || "Not specified")}</p>
          <p><strong>Budget:</strong> ${escapeHtml(input.budget || "Not specified")}</p>
          <p><strong>Message:</strong></p>
          <p>${escapeHtml(input.message).replace(/\n/g, "<br />")}</p>`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export const getHome = createServerFn({ method: "GET" }).handler(async () => getHomeData());

export const getProjects = createServerFn({ method: "GET" }).handler(async () => getProjectsPage());

export const getProject = createServerFn({ method: "GET" })
  .validator((slug: unknown) => z.string().min(1).max(120).parse(slug))
  .handler(async ({ data: slug }) => getProjectBySlug(slug));

export const getPosts = createServerFn({ method: "GET" }).handler(async () => getPostsPage());

export const getPost = createServerFn({ method: "GET" })
  .validator((slug: unknown) => z.string().min(1).max(120).parse(slug))
  .handler(async ({ data: slug }) => getPostBySlug(slug));

export const getResume = createServerFn({ method: "GET" }).handler(async () => getResumeData());

export const getGithub = createServerFn({ method: "GET" }).handler(async () => {
  const home = await getHomeData();
  return getGithubData(home.settings.githubUsername, home.settings.featuredRepos, home.settings.hiddenRepos);
});

export const trackProjectView = createServerFn({ method: "POST" })
  .validator((slug: unknown) => z.string().min(1).max(120).parse(slug))
  .handler(async ({ data: slug }) => {
    await recordProjectView(slug);
    await recordAnalyticsEvent({
      type: "project_view",
      path: `/work/${slug}`.slice(0, 300),
      referrerHost: "",
      visitorHash: await visitorHash(),
    });
    return { ok: true };
  });

export const trackPostView = createServerFn({ method: "POST" })
  .validator((slug: unknown) => z.string().min(1).max(120).parse(slug))
  .handler(async ({ data: slug }) => {
    await recordPostView(slug);
    await recordAnalyticsEvent({
      type: "post_view",
      path: `/blog/${slug}`.slice(0, 300),
      referrerHost: "",
      visitorHash: await visitorHash(),
    });
    return { ok: true };
  });

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(200),
  projectType: z.string().trim().max(120).default(""),
  budget: z.string().trim().max(60).default(""),
  message: z.string().trim().min(10).max(4000),
  website: z.string().max(200).default(""),
  startedAt: z.number().optional(),
});

export const submitContact = createServerFn({ method: "POST" })
  .validator((input: unknown) => contactSchema.parse(input))
  .handler(async ({ data }) => {
    if (!rateLimit(`contact:${clientIp()}`, 5, 10 * 60 * 1000)) {
      return { ok: false as const, error: "Too many messages from this connection. Please try again in a few minutes." };
    }
    if (data.website) {
      return { ok: true as const, stored: false, emailed: false, message: "Message received." };
    }
    if (data.startedAt && Date.now() - data.startedAt < 1500) {
      return { ok: false as const, error: "Please take a moment to fill in the form, then send again." };
    }
    if (data.budget && !budgetOptions.includes(data.budget)) {
      return { ok: false as const, error: "Please pick a valid budget range." };
    }

    const stored = await saveInquiry({
      name: data.name,
      email: data.email,
      projectType: data.projectType,
      budget: data.budget,
      message: data.message,
    });
    const emailed = await sendInquiryEmail(data);

    return {
      ok: true as const,
      stored,
      emailed,
      message: stored || emailed ? "Message received. I'll reply within 24 hours." : "Message could not be saved right now.",
    };
  });

export const adminSession = createServerFn({ method: "GET" }).handler(async () => {
  const session = await requireSession();
  return {
    authed: Boolean(session),
    configured: adminConfigured(),
    database: hasDatabase(),
    email: session?.email ?? "",
  };
});

const loginSchema = z.object({
  email: z.string().trim().min(3).max(200),
  password: z.string().min(1).max(200),
});

export const adminLogin = createServerFn({ method: "POST" })
  .validator((input: unknown) => loginSchema.parse(input))
  .handler(async ({ data }) => {
    if (!adminConfigured()) {
      return {
        ok: false as const,
        error:
          "Admin access is not configured yet. Add ADMIN_EMAIL, ADMIN_PASSWORD and SESSION_SECRET to your environment.",
      };
    }
    if (!rateLimit(`login:${clientIp()}`, 6, 15 * 60 * 1000)) {
      return { ok: false as const, error: "Too many attempts. Please wait 15 minutes and try again." };
    }
    const emailOk = constantTimeEqual(data.email.toLowerCase(), adminEmail().toLowerCase());
    const passwordOk = await passwordMatches(data.password);
    if (!emailOk || !passwordOk) {
      return { ok: false as const, error: "Email or password is incorrect." };
    }
    await issueSession();
    return { ok: true as const, email: adminEmail() };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  clearSession();
  return { ok: true as const };
});

export const adminSnapshot = createServerFn({ method: "GET" }).handler(async () => {
  const session = await requireSession();
  if (!session) return { ...unauthorized, authed: false as const };
  return getAdminSnapshot(session.email, hasDatabase());
});

const saveSchema = z.object({
  collection: z.string().min(1).max(40),
  id: z.number().int().positive().optional(),
  values: z.record(z.unknown()),
});

export const adminSave = createServerFn({ method: "POST" })
  .validator((input: unknown) => saveSchema.parse(input))
  .handler(async ({ data }) => {
    const session = await requireSession();
    if (!session) return unauthorized;
    if (!(data.collection in collections)) return { ok: false as const, error: "Unknown collection." };
    const origin = getRequestHeader("origin");
    if (origin && new URL(origin).host !== new URL(getRequestUrl()).host) {
      return { ok: false as const, error: "Request blocked." };
    }
    return saveCollectionEntry(data.collection as CollectionKey, data.id, data.values);
  });

const deleteSchema = z.object({
  collection: z.string().min(1).max(40),
  id: z.number().int().positive(),
});

export const adminDelete = createServerFn({ method: "POST" })
  .validator((input: unknown) => deleteSchema.parse(input))
  .handler(async ({ data }) => {
    const session = await requireSession();
    if (!session) return unauthorized;
    if (!(data.collection in collections)) return { ok: false as const, error: "Unknown collection." };
    return deleteCollectionEntry(data.collection as CollectionKey, data.id);
  });

const inquirySchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["NEW", "READ", "ARCHIVED"]),
});

export const adminUpdateInquiry = createServerFn({ method: "POST" })
  .validator((input: unknown) => inquirySchema.parse(input))
  .handler(async ({ data }) => {
    const session = await requireSession();
    if (!session) return unauthorized;
    return updateInquiryStatus(data.id, data.status);
  });

export const adminDeleteInquiry = createServerFn({ method: "POST" })
  .validator((id: unknown) => z.number().int().positive().parse(id))
  .handler(async ({ data: id }) => {
    const session = await requireSession();
    if (!session) return unauthorized;
    return removeInquiry(id);
  });

const settingsSchema = z.object({
  resumeUrl: z.string().max(300),
  availability: z.string().max(200),
  freelance: z.boolean(),
  currentlyLearning: z.array(z.string().max(120)).max(20),
  githubUsername: z.string().max(40),
  featuredRepos: z.array(z.string().max(100)).max(12),
  hiddenRepos: z.array(z.string().max(100)).max(50),
});

export const adminSaveSettings = createServerFn({ method: "POST" })
  .validator((input: unknown) => settingsSchema.parse(input))
  .handler(async ({ data }) => {
    const session = await requireSession();
    if (!session) return unauthorized;
    return savePublicSettings(data);
  });
