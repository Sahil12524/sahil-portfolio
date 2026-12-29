import { useCallback, useEffect, useState } from 'react';
import snapshotData from '../../public/data/metrics.json';

export interface RepoMetrics {
  stars: number;
  forks: number;
  openIssues: number;
  downloads: number;
  latestTag: string | null;
  releasesCount: number;
  pushedAt: string | null;
}

export interface NexusModsMetrics {
  configured: boolean;
  profileUrl: string;
  totalDownloads: number | null;
  totalEndorsements: number | null;
  mods: Record<
    string,
    {
      name: string;
      version: string;
      downloads: number;
      endorsements: number;
      updatedAt: string | null;
    }
  >;
}

export interface PortfolioMetrics {
  updatedAt: string;
  source: 'snapshot' | 'github-actions' | 'live' | 'cached';
  profile: {
    publicRepos: number;
    followers: number;
    totalStars: number;
    totalForks: number;
    totalDownloads: number;
  };
  repos: Record<string, RepoMetrics>;
  nexusMods: NexusModsMetrics;
}

const GITHUB_USER = 'Sahil12524';
const CACHE_KEY = 'sahil_portfolio_metrics_v1';
const COOLDOWN_KEY = 'sahil_portfolio_refresh_until_v1';
const RATELIMIT_KEY = 'sahil_portfolio_ratelimit_until_v1';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const MANUAL_COOLDOWN_MS = 60 * 1000; // 60 seconds between manual refreshes

const TRACKED_REPOS = [
  'MailBridge',
  'pihole-doh-wireguard',
  'GTAVC-Classic-ModernFixes',
  'GTAVC-Classic-ModernTrainer',
  'Minecraft-Launch-Script-VB-WinForms',
  'CopyQ-Clipboard-Sanitizer',
  'C_Tutorial',
  'Cpp_Tutorial',
  'nasm-x86_64-windows-cheatsheets',
];

const RELEASE_REPOS = [
  'GTAVC-Classic-ModernFixes',
  'GTAVC-Classic-ModernTrainer',
  'Minecraft-Launch-Script-VB-WinForms',
  'CopyQ-Clipboard-Sanitizer',
];

export const INITIAL_METRICS: PortfolioMetrics = {
  ...(snapshotData as PortfolioMetrics),
  source: 'snapshot',
};

interface GitHubUserResponse {
  public_repos: number;
  followers: number;
}

interface GitHubRepoResponse {
  name: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  pushed_at: string;
}

interface GitHubReleaseResponse {
  draft: boolean;
  prerelease: boolean;
  tag_name: string;
  published_at: string;
  assets: { download_count: number }[];
}

function getStoredTimestamp(key: string): number {
  try {
    const val = Number(window.localStorage.getItem(key) || '0');
    return Number.isFinite(val) ? val : 0;
  } catch {
    return 0;
  }
}

function setStoredTimestamp(key: string, ts: number) {
  try {
    window.localStorage.setItem(key, String(ts));
  } catch {
    // ignore storage errors
  }
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: { Accept: 'application/vnd.github+json' },
  });

  // Track GitHub unauthenticated rate limit headers gracefully
  const remaining = res.headers.get('X-RateLimit-Remaining');
  const reset = res.headers.get('X-RateLimit-Reset');
  if (remaining !== null && Number(remaining) <= 8 && reset !== null) {
    const resetMs = Number(reset) * 1000;
    if (resetMs > Date.now()) {
      setStoredTimestamp(RATELIMIT_KEY, resetMs);
    }
  }

  if (res.status === 403 || res.status === 429) {
    const resetMs = reset ? Number(reset) * 1000 : Date.now() + 15 * 60 * 1000;
    setStoredTimestamp(RATELIMIT_KEY, resetMs);
    throw new Error('rate-limited');
  }

  if (!res.ok) throw new Error(`${res.status}`);
  return res.json() as Promise<T>;
}

async function fetchLiveGitHub(base: PortfolioMetrics): Promise<PortfolioMetrics> {
  const [user, allRepos] = await Promise.all([
    fetchJson<GitHubUserResponse>(`https://api.github.com/users/${GITHUB_USER}`),
    fetchJson<GitHubRepoResponse[]>(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&type=owner`),
  ]);

  const totalStars = allRepos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const totalForks = allRepos.reduce((sum, r) => sum + (r.forks_count || 0), 0);

  const repos: Record<string, RepoMetrics> = { ...base.repos };

  for (const name of TRACKED_REPOS) {
    const found = allRepos.find((r) => r.name.toLowerCase() === name.toLowerCase());
    if (found) {
      repos[name] = {
        ...(repos[name] ?? {
          stars: 0,
          forks: 0,
          openIssues: 0,
          downloads: 0,
          latestTag: null,
          releasesCount: 0,
          pushedAt: null,
        }),
        stars: found.stargazers_count,
        forks: found.forks_count,
        openIssues: found.open_issues_count,
        pushedAt: found.pushed_at,
      };
    }
  }

  const releaseResults = await Promise.allSettled(
    RELEASE_REPOS.map(async (name) => {
      const releases = await fetchJson<GitHubReleaseResponse[]>(
        `https://api.github.com/repos/${GITHUB_USER}/${name}/releases?per_page=100`
      );
      const published = releases.filter((r) => !r.draft && !r.prerelease);
      const downloads = published.reduce(
        (sum, rel) => sum + rel.assets.reduce((a, asset) => a + (asset.download_count || 0), 0),
        0
      );
      published.sort(
        (a, b) => new Date(b.published_at || 0).getTime() - new Date(a.published_at || 0).getTime()
      );
      return {
        name,
        downloads,
        releasesCount: published.length,
        latestTag: published[0]?.tag_name ?? null,
      };
    })
  );

  for (const result of releaseResults) {
    if (result.status === 'fulfilled') {
      const { name, downloads, releasesCount, latestTag } = result.value;
      repos[name] = {
        ...(repos[name] ?? {
          stars: 0,
          forks: 0,
          openIssues: 0,
          downloads: 0,
          latestTag: null,
          releasesCount: 0,
          pushedAt: null,
        }),
        downloads,
        releasesCount,
        latestTag,
      };
    }
  }

  const totalDownloads = Object.values(repos).reduce((sum, r) => sum + (r.downloads || 0), 0);

  return {
    updatedAt: new Date().toISOString(),
    source: 'live',
    profile: {
      publicRepos: user.public_repos ?? allRepos.length,
      followers: user.followers ?? base.profile.followers,
      totalStars,
      totalForks,
      totalDownloads,
    },
    repos,
    nexusMods: base.nexusMods,
  };
}

function readCache(): PortfolioMetrics | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { savedAt: number; data: PortfolioMetrics };
    if (Date.now() - parsed.savedAt > CACHE_TTL_MS) return null;
    return { ...parsed.data, source: 'cached' };
  } catch {
    return null;
  }
}

function writeCache(data: PortfolioMetrics) {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), data }));
  } catch {
    // ignore storage errors
  }
}

export function useLiveMetrics() {
  const [metrics, setMetrics] = useState<PortfolioMetrics>(INITIAL_METRICS);
  const [isSyncing, setIsSyncing] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(() => {
    const rem = Math.ceil((getStoredTimestamp(COOLDOWN_KEY) - Date.now()) / 1000);
    return rem > 0 ? rem : 0;
  });
  const [rateLimited, setRateLimited] = useState(() => getStoredTimestamp(RATELIMIT_KEY) > Date.now());

  // Tick cooldown timer down smoothly every second while active
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const id = window.setInterval(() => {
      const rem = Math.ceil((getStoredTimestamp(COOLDOWN_KEY) - Date.now()) / 1000);
      setCooldownSeconds(rem > 0 ? rem : 0);
      setRateLimited(getStoredTimestamp(RATELIMIT_KEY) > Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldownSeconds]);

  const sync = useCallback(async (force = false) => {
    // Enforce 60s cooldown on manual refreshes so spamming cannot trip GitHub's 60 req/hr limit
    if (force && getStoredTimestamp(COOLDOWN_KEY) > Date.now()) {
      const rem = Math.ceil((getStoredTimestamp(COOLDOWN_KEY) - Date.now()) / 1000);
      setCooldownSeconds(rem > 0 ? rem : 0);
      return;
    }

    setIsSyncing(true);
    let base = INITIAL_METRICS;

    // 1. Always check deployed metrics.json (zero API quota cost)
    try {
      const res = await fetch('/data/metrics.json', { cache: 'no-store' });
      if (res.ok) {
        const remote = (await res.json()) as PortfolioMetrics;
        base = { ...remote, source: remote.source || 'github-actions' };
        setMetrics(base);
      }
    } catch {
      // fall back to bundled snapshot
    }

    // 2. Respect active GitHub rate-limit pause window
    if (getStoredTimestamp(RATELIMIT_KEY) > Date.now()) {
      setRateLimited(true);
      setIsSyncing(false);
      return;
    }
    setRateLimited(false);

    // 3. Use fresh localStorage cache unless user explicitly clicked refresh
    if (!force) {
      const cached = readCache();
      if (cached) {
        setMetrics({ ...cached, nexusMods: base.nexusMods });
        setIsSyncing(false);
        return;
      }
    } else {
      // Start persisted 60s cooldown immediately when manual refresh fires
      setStoredTimestamp(COOLDOWN_KEY, Date.now() + MANUAL_COOLDOWN_MS);
      setCooldownSeconds(Math.ceil(MANUAL_COOLDOWN_MS / 1000));
    }

    // 4. Hydrate directly from public GitHub REST API
    try {
      const live = await fetchLiveGitHub(base);
      setMetrics(live);
      writeCache(live);
    } catch (err) {
      if (err instanceof Error && err.message === 'rate-limited') {
        setRateLimited(true);
      }
      // gracefully keep metrics.json / snapshot
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    void sync(false);
  }, [sync]);

  return {
    metrics,
    isSyncing,
    cooldownSeconds,
    rateLimited,
    refresh: () => void sync(true),
  };
}
