const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQUESTS = 30;
const MAX_RATE_BUCKETS = 1000;
const RATE_BUCKETS = new Map();

export function getClientIp(req) {
  const realIp = req?.headers?.["x-real-ip"];
  if (typeof realIp === "string" && realIp.trim()) return realIp.trim();

  const vercelFwd = req?.headers?.["x-vercel-forwarded-for"];
  if (typeof vercelFwd === "string" && vercelFwd.trim()) {
    return vercelFwd.split(",")[0].trim();
  }

  const forwarded = req?.headers?.["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    const parts = forwarded.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length > 0) return parts[parts.length - 1];
  }

  return req?.socket?.remoteAddress || "unknown";
}

export function checkStatsRateLimit(ip, now = Date.now()) {
  if (RATE_BUCKETS.size >= MAX_RATE_BUCKETS) {
    for (const [k, entry] of RATE_BUCKETS.entries()) {
      if (now >= entry.resetAt) RATE_BUCKETS.delete(k);
    }
  }

  const existing = RATE_BUCKETS.get(ip);
  if (!existing || now >= existing.resetAt) {
    if (!existing && RATE_BUCKETS.size >= MAX_RATE_BUCKETS) {
      const oldestKey = RATE_BUCKETS.keys().next().value;
      if (oldestKey !== undefined) RATE_BUCKETS.delete(oldestKey);
    }
    const resetAt = now + RATE_WINDOW_MS;
    RATE_BUCKETS.set(ip, { count: 1, resetAt });
    return { allowed: true, limit: RATE_MAX_REQUESTS, remaining: RATE_MAX_REQUESTS - 1, resetAt, retryAfterSec: 0 };
  }

  if (existing.count >= RATE_MAX_REQUESTS) {
    return {
      allowed: false,
      limit: RATE_MAX_REQUESTS,
      remaining: 0,
      resetAt: existing.resetAt,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    limit: RATE_MAX_REQUESTS,
    remaining: Math.max(0, RATE_MAX_REQUESTS - existing.count),
    resetAt: existing.resetAt,
    retryAfterSec: 0,
  };
}

export function resetStatsRateLimitBuckets() {
  RATE_BUCKETS.clear();
}

const NPM_PACKAGES = ["nexlogger", "nexbase", "nexbase-ui"];
const GITHUB_REPOS = [
  "tusharsingh3/DayBrief",
  "tusharsingh3/RelayBox",
  "tusharsingh3/ai-usage-tracker",
  "tusharsingh3/portfolio",
];

async function fetchJsonWithTimeout(url, headers = {}, timeoutMs = 5000) {
  const res = await fetch(url, {
    headers: { Accept: "application/json", ...headers },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function fetchNpmDownloads(pkg) {
  try {
    const data = await fetchJsonWithTimeout(
      `https://api.npmjs.org/downloads/point/last-month/${encodeURIComponent(pkg)}`
    );
    return typeof data?.downloads === "number" ? data.downloads : null;
  } catch {
    return null;
  }
}

export async function fetchRepoStars(repo) {
  const headers = {};
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  try {
    const data = await fetchJsonWithTimeout(`https://api.github.com/repos/${repo}`, headers);
    return typeof data?.stargazers_count === "number" ? data.stargazers_count : null;
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const clientIp = getClientIp(req);
  const rl = checkStatsRateLimit(clientIp);
  res.setHeader("X-RateLimit-Limit", String(rl.limit));
  res.setHeader("X-RateLimit-Remaining", String(rl.remaining));
  res.setHeader("X-RateLimit-Reset", String(Math.ceil(rl.resetAt / 1000)));
  if (!rl.allowed) {
    res.setHeader("Retry-After", String(rl.retryAfterSec));
    res.setHeader("Cache-Control", "no-store");
    return res.status(429).json({ error: "Too many requests. Please try again shortly." });
  }

  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");

  const [npmResults, githubResults] = await Promise.all([
    Promise.all(NPM_PACKAGES.map(async (pkg) => [pkg, await fetchNpmDownloads(pkg)])),
    Promise.all(GITHUB_REPOS.map(async (repo) => [repo, await fetchRepoStars(repo)])),
  ]);

  return res.status(200).json({
    updatedAt: new Date().toISOString(),
    npm: Object.fromEntries(npmResults),
    github: Object.fromEntries(githubResults),
  });
}
