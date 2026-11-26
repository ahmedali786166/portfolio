import { getCookie, setCookie, getRequestHeader, getRequestUrl } from "@tanstack/react-start/server";

const COOKIE_NAME = "portfolio_admin";
const SESSION_TTL_SECONDS = 60 * 60 * 12;

function env(name: string): string | undefined {
  const value = typeof process !== "undefined" ? process.env?.[name] : undefined;
  return value && value.trim() ? value.trim() : undefined;
}

export function adminConfigured(): boolean {
  return Boolean(env("ADMIN_EMAIL") && env("ADMIN_PASSWORD") && env("SESSION_SECRET"));
}

export function adminEmail(): string {
  return env("ADMIN_EMAIL") ?? "";
}

function secret(): string {
  return env("SESSION_SECRET") ?? "";
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

async function digest(value: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

async function sign(payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return toBase64Url(new Uint8Array(signature));
}

export function constantTimeEqual(left: string, right: string): boolean {
  const a = new TextEncoder().encode(left);
  const b = new TextEncoder().encode(right);
  let diff = a.length ^ b.length;
  const length = Math.max(a.length, b.length);
  for (let index = 0; index < length; index += 1) {
    diff |= (a[index] ?? 0) ^ (b[index] ?? 0);
  }
  return diff === 0;
}

export async function passwordMatches(candidate: string): Promise<boolean> {
  const expected = env("ADMIN_PASSWORD");
  if (!expected) return false;
  const [left, right] = await Promise.all([digest(candidate), digest(expected)]);
  return constantTimeEqual(toBase64Url(left), toBase64Url(right));
}

export async function issueSession(): Promise<void> {
  const expires = Date.now() + SESSION_TTL_SECONDS * 1000;
  const payload = toBase64Url(
    new TextEncoder().encode(JSON.stringify({ sub: adminEmail(), exp: expires, iat: Date.now() })),
  );
  const token = `${payload}.${await sign(payload)}`;
  const url = getRequestUrl();
  setCookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: url.protocol === "https:",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSession(): void {
  setCookie(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: getRequestUrl().protocol === "https:",
    path: "/",
    maxAge: 0,
  });
}

export type Session = { email: string; expires: number };

export async function readSession(): Promise<Session | null> {
  if (!adminConfigured()) return null;
  const raw = getCookie(COOKIE_NAME);
  if (!raw) return null;
  const [payload, signature] = raw.split(".");
  if (!payload || !signature) return null;
  try {
    if (!constantTimeEqual(signature, await sign(payload))) return null;
    const parsed = JSON.parse(new TextDecoder().decode(fromBase64Url(payload))) as {
      sub?: unknown;
      exp?: unknown;
    };
    if (typeof parsed.sub !== "string" || typeof parsed.exp !== "number") return null;
    if (parsed.exp < Date.now()) return null;
    return { email: parsed.sub, expires: parsed.exp };
  } catch {
    return null;
  }
}

export async function requireSession(): Promise<Session | null> {
  return readSession();
}

export function clientIp(): string {
  const forwarded = getRequestHeader("x-forwarded-for") ?? "";
  const first = forwarded.split(",")[0]?.trim();
  return first || getRequestHeader("x-real-ip") || "unknown";
}

export async function visitorHash(): Promise<string> {
  const agent = getRequestHeader("user-agent") ?? "";
  const day = new Date().toISOString().slice(0, 10);
  const hash = await digest(`${clientIp()}|${agent}|${day}|${env("SESSION_SECRET") ?? "portfolio"}`);
  return toBase64Url(hash).slice(0, 24);
}

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  bucket.count += 1;
  return bucket.count <= limit;
}

export async function rateLimitKey(action: string): Promise<string> {
  return `${action}:${(await digest(clientIp())).slice(0, 8).join("")}`;
}
