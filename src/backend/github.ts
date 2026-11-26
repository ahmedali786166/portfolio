import { GITHUB_USERNAME } from "../lib/content";

export type GithubRepo = {
  name: string;
  description: string;
  language: string;
  stars: number;
  url: string;
  forks: number;
  updatedAt: string;
  featured: boolean;
};

export type GithubProfile = {
  login: string;
  name: string;
  bio: string;
  url: string;
  avatarUrl: string;
  publicRepos: number;
  followers: number;
};

export type GithubData = {
  profile: GithubProfile | null;
  repos: GithubRepo[];
  featured: string[];
  available: boolean;
  reason?: string;
};

type GithubProfileRaw = {
  login?: unknown;
  name?: unknown;
  bio?: unknown;
  html_url?: unknown;
  avatar_url?: unknown;
  public_repos?: unknown;
  followers?: unknown;
};

type GithubRepoRaw = {
  name?: unknown;
  description?: unknown;
  language?: unknown;
  stargazers_count?: unknown;
  forks_count?: unknown;
  html_url?: unknown;
  updated_at?: unknown;
  fork?: unknown;
  archived?: unknown;
};

type CacheEntry = { expires: number; key: string; data: GithubData };
let cache: CacheEntry | undefined;

function env(name: string): string | undefined {
  const value = typeof process !== "undefined" ? process.env?.[name] : undefined;
  return value && value.trim() ? value.trim() : undefined;
}

async function githubFetch(path: string): Promise<unknown> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "ahmed-portfolio",
  };
  const token = env("GITHUB_TOKEN");
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const response = await fetch(`https://api.github.com${path}`, {
    headers,
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    throw new Error(`GitHub responded ${response.status}`);
  }
  return response.json();
}

export async function getGithubData(
  username: string,
  featuredRepos: string[],
  hiddenRepos: string[] = [],
): Promise<GithubData> {
  const login = (username || GITHUB_USERNAME).replace(/[^a-zA-Z0-9-]/g, "");
  const hidden = new Set(hiddenRepos.map((name) => name.trim().toLowerCase()).filter(Boolean));
  const cacheKey = `${login}:${featuredRepos.join(",")}:${[...hidden].join(",")}`;
  if (cache && cache.expires > Date.now() && cache.key === cacheKey) {
    return cache.data;
  }

  try {
    const [profileRaw, reposRaw] = await Promise.all([
      githubFetch(`/users/${login}`) as Promise<GithubProfileRaw>,
      githubFetch(`/users/${login}/repos?per_page=100&sort=updated`) as Promise<GithubRepoRaw[]>,
    ]);

    const profile: GithubProfile = {
      login: String(profileRaw.login ?? login),
      name: String(profileRaw.name ?? ""),
      bio: String(profileRaw.bio ?? ""),
      url: String(profileRaw.html_url ?? `https://github.com/${login}`),
      avatarUrl: String(profileRaw.avatar_url ?? ""),
      publicRepos: Number(profileRaw.public_repos ?? 0),
      followers: Number(profileRaw.followers ?? 0),
    };

    const repos: GithubRepo[] = reposRaw
      .filter((repo) => !repo.fork && !repo.archived)
      .filter((repo) => !hidden.has(String(repo.name ?? "").toLowerCase()))
      .map((repo) => ({
        name: String(repo.name ?? ""),
        description: String(repo.description ?? ""),
        language: String(repo.language ?? ""),
        stars: Number(repo.stargazers_count ?? 0),
        forks: Number(repo.forks_count ?? 0),
        url: String(repo.html_url ?? ""),
        updatedAt: String(repo.updated_at ?? ""),
        featured: featuredRepos.includes(String(repo.name ?? "")),
      }))
      .filter((repo) => repo.name);

    const data: GithubData = { profile, repos, featured: featuredRepos, available: true };
    cache = { expires: Date.now() + 10 * 60 * 1000, key: cacheKey, data };
    return data;
  } catch (error) {
    if (cache) return cache.data;
    return {
      profile: null,
      repos: [],
      featured: featuredRepos,
      available: false,
      reason: error instanceof Error ? error.message : "GitHub unavailable",
    };
  }
}
