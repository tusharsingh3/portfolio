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
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed." });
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
