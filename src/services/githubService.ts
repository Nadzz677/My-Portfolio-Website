import {
  FALLBACK_GITHUB_PROFILE,
  FALLBACK_PINNED_REPOS,
  FALLBACK_RECENT_COMMITS,
  FALLBACK_REPO_LANGUAGES,
  PINNED_REPO_NAMES,
  PORTFOLIO_OWNER,
  PROJECT_CASE_STUDIES,
} from '../data/portfolioData';
import type {
  GitHubCommitItem,
  GitHubProfile,
  GitHubRepo,
  GitHubSyncSource,
  RepoLanguagesMap,
} from '../types/portfolio';

export interface PinnedGitHubSnapshot {
  profile: GitHubProfile;
  pinnedRepos: Record<string, GitHubRepo>;
  repoLanguages: RepoLanguagesMap;
  recentCommits: GitHubCommitItem[];
  fetchedAt: number;
  isFallback: boolean;
  source: GitHubSyncSource;
  partialWarning?: boolean;
}

const CACHE_KEY = `portfolio_pinned_gh_v4_${PORTFOLIO_OWNER.handle.toLowerCase()}`;
const CACHE_TTL_MS = 60 * 60 * 1000; // 60 minutes to protect GitHub's 60 req/hr IP quota
const RATE_LIMIT_COOLDOWN_MS = 10 * 60 * 1000; // Avoid hammering GitHub API when rate-limited
const COOLDOWN_KEY = `${CACHE_KEY}_cooldown_until`;

interface RawGitHubCommit {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author?: { date?: string };
    committer?: { date?: string };
  };
}

function readCache(): PinnedGitHubSnapshot | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PinnedGitHubSnapshot;
    if (!parsed || typeof parsed.fetchedAt !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(snapshot: PinnedGitHubSnapshot): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors
  }
}

function isInCooldown(): boolean {
  try {
    const until = Number(localStorage.getItem(COOLDOWN_KEY) || 0);
    return Number.isFinite(until) && until > Date.now();
  } catch {
    return false;
  }
}

function setCooldown(): void {
  try {
    localStorage.setItem(COOLDOWN_KEY, String(Date.now() + RATE_LIMIT_COOLDOWN_MS));
  } catch {
    // Ignore storage errors
  }
}

function clearCooldown(): void {
  try {
    localStorage.removeItem(COOLDOWN_KEY);
  } catch {
    // Ignore storage errors
  }
}

const repoTitleMap = new Map<string, string>(
  PROJECT_CASE_STUDIES.map((p) => [p.repoName.toLowerCase(), p.title]),
);

function buildFallbackSnapshot(cached?: PinnedGitHubSnapshot | null): PinnedGitHubSnapshot {
  if (cached && cached.source !== 'fallback') {
    return {
      ...cached,
      isFallback: false,
      source: 'cache',
      partialWarning: true,
    };
  }
  return {
    profile: FALLBACK_GITHUB_PROFILE,
    pinnedRepos: FALLBACK_PINNED_REPOS,
    repoLanguages: FALLBACK_REPO_LANGUAGES,
    recentCommits: FALLBACK_RECENT_COMMITS,
    fetchedAt: Date.now(),
    isFallback: true,
    source: 'fallback',
    partialWarning: false,
  };
}

export async function fetchPinnedGitHubSnapshot(options?: {
  forceRefresh?: boolean;
  signal?: AbortSignal;
}): Promise<PinnedGitHubSnapshot> {
  const cached = readCache();
  const cacheIsFresh =
    cached !== null && Date.now() - cached.fetchedAt < CACHE_TTL_MS;

  if (!options?.forceRefresh && cacheIsFresh && cached) {
    return {
      ...cached,
      source: cached.isFallback ? 'fallback' : 'cache',
    };
  }

  // Respect rate-limit cooldown so repeated refreshes don't burn quota
  if (isInCooldown() && !options?.forceRefresh) {
    return buildFallbackSnapshot(cached);
  }

  const headers: HeadersInit = {
    Accept: 'application/vnd.github+json',
  };

  try {
    const [profileRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(PORTFOLIO_OWNER.handle)}`, {
        headers,
        signal: options?.signal,
      }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(PORTFOLIO_OWNER.handle)}/repos?per_page=30&type=owner`,
        {
          headers,
          signal: options?.signal,
        },
      ),
    ]);

    if (profileRes.status === 403 || reposRes.status === 403) {
      setCooldown();
      return buildFallbackSnapshot(cached);
    }

    if (!profileRes.ok || !reposRes.ok) {
      return buildFallbackSnapshot(cached);
    }

    clearCooldown();
    const profile = (await profileRes.json()) as GitHubProfile;
    const allRepos = (await reposRes.json()) as GitHubRepo[];

    const pinnedMap: Record<string, GitHubRepo> = {
      ...(cached?.pinnedRepos ?? FALLBACK_PINNED_REPOS),
    };
    for (const pinnedName of PINNED_REPO_NAMES) {
      const match = allRepos.find(
        (repo) => repo.name.toLowerCase() === pinnedName.toLowerCase(),
      );
      if (match) {
        pinnedMap[pinnedName] = match;
      }
    }

    // Reuse cached language/commit details unless user explicitly forces refresh
    // or cache is older than 60 min (slashes unauthenticated API requests by 80%)
    const shouldFetchDetails =
      options?.forceRefresh ||
      !cached ||
      Date.now() - cached.fetchedAt >= CACHE_TTL_MS ||
      cached.source === 'fallback';

    const repoLanguages: RepoLanguagesMap = {
      ...(cached?.repoLanguages ?? FALLBACK_REPO_LANGUAGES),
    };
    const collectedCommits: GitHubCommitItem[] = [];
    let anyDetailFailed = false;

    if (shouldFetchDetails) {
      await Promise.all(
        PINNED_REPO_NAMES.map(async (repoName) => {
          try {
            const [langRes, commitRes] = await Promise.all([
              fetch(
                `https://api.github.com/repos/${encodeURIComponent(PORTFOLIO_OWNER.handle)}/${encodeURIComponent(repoName)}/languages`,
                { headers, signal: options?.signal },
              ),
              fetch(
                `https://api.github.com/repos/${encodeURIComponent(PORTFOLIO_OWNER.handle)}/${encodeURIComponent(repoName)}/commits?per_page=2`,
                { headers, signal: options?.signal },
              ),
            ]);

            if (langRes.status === 403 || commitRes.status === 403) {
              setCooldown();
              anyDetailFailed = true;
              return;
            }

            if (langRes.ok) {
              const langData = (await langRes.json()) as Record<string, number>;
              if (Object.keys(langData).length > 0) {
                repoLanguages[repoName] = langData;
              }
            } else {
              anyDetailFailed = true;
            }

            if (commitRes.ok) {
              const commitsData = (await commitRes.json()) as RawGitHubCommit[];
              for (const c of commitsData) {
                const firstLine = (c.commit?.message || '').split('\n')[0].trim();
                const commitDate =
                  c.commit?.author?.date || c.commit?.committer?.date || '';
                if (!firstLine) continue;
                collectedCommits.push({
                  sha: c.sha,
                  shortSha: c.sha.slice(0, 7),
                  repoName,
                  projectTitle: repoTitleMap.get(repoName.toLowerCase()) || repoName,
                  message: firstLine,
                  date: commitDate,
                  htmlUrl: c.html_url,
                });
              }
            } else {
              anyDetailFailed = true;
            }
          } catch (err) {
            if (err instanceof DOMException && err.name === 'AbortError') {
              throw err;
            }
            anyDetailFailed = true;
          }
        }),
      );
    }

    const recentCommits =
      collectedCommits.length > 0
        ? collectedCommits
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 6)
        : cached?.recentCommits ?? FALLBACK_RECENT_COMMITS;

    const snapshot: PinnedGitHubSnapshot = {
      profile,
      pinnedRepos: pinnedMap,
      repoLanguages,
      recentCommits,
      fetchedAt: Date.now(),
      isFallback: false,
      source: 'live',
      partialWarning: anyDetailFailed,
    };

    writeCache(snapshot);
    return snapshot;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    return buildFallbackSnapshot(cached);
  }
}

export function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const diffMs = Date.now() - date.getTime();
  const diffDays = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;

  const months = Math.floor(diffDays / 30);
  if (months < 12) return `${months}mo ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

export function formatLastSynced(timestamp: number): string {
  if (!timestamp) return 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 45) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export interface LanguageShare {
  name: string;
  bytes: number;
  percent: number;
}

export function aggregateLanguageShares(
  languagesMap: RepoLanguagesMap,
  limit = 6,
): LanguageShare[] {
  const totals: Record<string, number> = {};
  let grandTotal = 0;

  for (const repoName of PINNED_REPO_NAMES) {
    const repoLangs = languagesMap[repoName];
    if (!repoLangs) continue;
    for (const [lang, bytes] of Object.entries(repoLangs)) {
      totals[lang] = (totals[lang] ?? 0) + bytes;
      grandTotal += bytes;
    }
  }

  if (grandTotal === 0) return [];

  const sorted = Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .map(([name, bytes]) => ({
      name,
      bytes,
      percent: (bytes / grandTotal) * 100,
    }));

  if (sorted.length <= limit) return sorted;

  const head = sorted.slice(0, limit - 1);
  const otherBytes = sorted.slice(limit - 1).reduce((s, x) => s + x.bytes, 0);
  return [
    ...head,
    {
      name: 'Other',
      bytes: otherBytes,
      percent: (otherBytes / grandTotal) * 100,
    },
  ];
}
