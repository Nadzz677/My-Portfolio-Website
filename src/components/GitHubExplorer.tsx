import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  GitCommitHorizontal,
  GitFork,
  RefreshCw,
  Star,
} from 'lucide-react';
import {
  LANGUAGE_COLORS,
  PORTFOLIO_OWNER,
  PROJECT_CASE_STUDIES,
} from '../data/portfolioData';
import {
  aggregateLanguageShares,
  formatLastSynced,
  formatRelativeDate,
} from '../services/githubService';
import type {
  GitHubCommitItem,
  GitHubRepo,
  GitHubSyncSource,
  RepoLanguagesMap,
} from '../types/portfolio';
import { updateSpotlightPosition } from '../utils/spotlight';
import { Reveal } from './Reveal';

interface GitHubExplorerProps {
  pinnedRepos: Record<string, GitHubRepo>;
  repoLanguages: RepoLanguagesMap;
  recentCommits: GitHubCommitItem[];
  loading: boolean;
  syncSource: GitHubSyncSource;
  fetchedAt: number;
  partialWarning?: boolean;
  onRefresh: () => void;
}

function getRepoMiniLanguages(
  langs?: Record<string, number>,
): { name: string; percent: number }[] {
  if (!langs) return [];
  const entries = Object.entries(langs).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((sum, [, bytes]) => sum + bytes, 0);
  if (total === 0) return [];
  return entries.slice(0, 4).map(([name, bytes]) => ({
    name,
    percent: (bytes / total) * 100,
  }));
}

export function GitHubExplorer({
  pinnedRepos,
  repoLanguages,
  recentCommits,
  loading,
  syncSource,
  fetchedAt,
  partialWarning,
  onRefresh,
}: GitHubExplorerProps) {
  const [hoveredLang, setHoveredLang] = useState<string | null>(null);

  const languageShares = useMemo(
    () => aggregateLanguageShares(repoLanguages, 6),
    [repoLanguages],
  );

  const sourceLabel =
    syncSource === 'live'
      ? `Synced ${formatLastSynced(fetchedAt)}`
      : syncSource === 'cache'
        ? `Cached · ${formatLastSynced(fetchedAt)}`
        : 'Verified snapshot';

  return (
    <section id="github" className="border-t border-[#27272A]/80 py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Section Header */}
        <Reveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-medium text-[#60A5FA]">04. GitHub Activity</p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F4F5]">
                Languages &amp; recent commits
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[#A1A1AA]">
                Code breakdown and commit pulse across my four pinned repositories.{' '}
                <span className="font-mono text-xs text-[#71717A]">
                  {sourceLabel}
                  {partialWarning ? ' (partial)' : ''}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex h-10 items-center gap-2 self-start rounded-lg border border-[#27272A] bg-[#111114]/78 px-4 text-xs font-medium text-[#E4E4E7] backdrop-blur-md hover:border-[#3F3F46] hover:bg-[#18181B]/90 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Syncing...' : 'Refresh Activity'}</span>
            </button>
          </div>
        </Reveal>

        {/* Aggregate Language Breakdown Bar */}
        <Reveal delayMs={60}>
          <div
            onPointerMove={updateSpotlightPosition}
            className="spotlight-card mt-8 rounded-2xl border border-[#27272A] bg-[#111114]/78 p-6 sm:p-7 backdrop-blur-md"
          >
            <div className="relative z-10">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-[#F4F4F5]">
                  Language breakdown across pinned repos
                </h3>
                <span className="font-mono text-xs text-[#71717A]">
                  {hoveredLang
                    ? `${hoveredLang} · ${(languageShares.find((l) => l.name === hoveredLang)?.percent ?? 0).toFixed(1)}%`
                    : 'Hover a segment for share'}
                </span>
              </div>

              <div
                role="img"
                aria-label={`Language share across pinned repositories: ${languageShares
                  .map((l) => `${l.name} ${l.percent.toFixed(1)}%`)
                  .join(', ')}`}
                className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-[#09090B]"
              >
                {languageShares.map((share) => {
                  const color = LANGUAGE_COLORS[share.name] ?? '#71717A';
                  const isDimmed = hoveredLang !== null && hoveredLang !== share.name;
                  return (
                    <div
                      key={share.name}
                      onMouseEnter={() => setHoveredLang(share.name)}
                      onMouseLeave={() => setHoveredLang(null)}
                      style={{
                        width: `${Math.max(share.percent, 0.8)}%`,
                        backgroundColor: color,
                      }}
                      title={`${share.name}: ${share.percent.toFixed(1)}%`}
                      className={`h-full transition-opacity duration-150 ${
                        isDimmed ? 'opacity-25' : 'opacity-100'
                      }`}
                    />
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                {languageShares.map((share) => {
                  const color = LANGUAGE_COLORS[share.name] ?? '#71717A';
                  const isDimmed = hoveredLang !== null && hoveredLang !== share.name;
                  return (
                    <button
                      key={share.name}
                      type="button"
                      onMouseEnter={() => setHoveredLang(share.name)}
                      onMouseLeave={() => setHoveredLang(null)}
                      onFocus={() => setHoveredLang(share.name)}
                      onBlur={() => setHoveredLang(null)}
                      className={`inline-flex items-center gap-2 transition-opacity cursor-pointer focus-visible:outline-none ${
                        isDimmed ? 'opacity-35' : 'opacity-100'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: color }}
                        className="h-2 w-2 rounded-full shrink-0"
                      />
                      <span className="font-medium text-[#E4E4E7]">{share.name}</span>
                      <span className="font-mono tabular-nums text-[#A1A1AA]">
                        {share.percent.toFixed(1)}%
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Reveal>

        {/* Two-Column Split: Recent Commits Feed + 4 Pinned Repo Mini Bars */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Compact Recent Commits Feed */}
          <Reveal delayMs={100} className="lg:col-span-7">
            <div
              onPointerMove={updateSpotlightPosition}
              className="spotlight-card h-full rounded-2xl border border-[#27272A] bg-[#111114]/78 p-6 backdrop-blur-md"
            >
              <div className="relative z-10 flex h-full flex-col">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#27272A]/80">
                  <h3 className="inline-flex items-center gap-2 font-display text-base font-semibold text-[#F4F4F5]">
                    <GitCommitHorizontal className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />
                    <span>Recent commits</span>
                  </h3>
                  <a
                    href={PORTFOLIO_OWNER.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#A1A1AA] hover:text-[#60A5FA] transition-colors"
                  >
                    <span>@{PORTFOLIO_OWNER.handle}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>

                <ul className="divide-y divide-[#27272A]/70 flex-1">
                  {recentCommits.map((commit) => (
                    <li key={`${commit.repoName}-${commit.sha}`}>
                      <a
                        href={commit.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-start justify-between gap-4 py-3.5 transition-colors hover:bg-[#18181B]/40 rounded-lg px-2 -mx-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-[#E4E4E7] group-hover:text-white transition-colors truncate">
                            {commit.message}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#A1A1AA]">
                            <span className="text-[#60A5FA] font-medium">
                              {commit.projectTitle}
                            </span>
                            <span aria-hidden="true" className="text-[#52525B]">
                              ·
                            </span>
                            <span className="font-mono text-[#71717A]">
                              {commit.shortSha}
                            </span>
                            <span aria-hidden="true" className="text-[#52525B]">
                              ·
                            </span>
                            <span className="tabular-nums">
                              {formatRelativeDate(commit.date)}
                            </span>
                          </div>
                        </div>

                        <ArrowUpRight
                          className="mt-1 h-4 w-4 shrink-0 text-[#52525B] group-hover:text-[#60A5FA] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>

          {/* Right: 4 Pinned Repo Mini Telemetry Tiles with Language Bars */}
          <Reveal delayMs={140} className="lg:col-span-5">
            <div className="flex h-full flex-col gap-3.5">
              {PROJECT_CASE_STUDIES.map((project) => {
                const repo = pinnedRepos[project.repoName];
                const miniLangs = getRepoMiniLanguages(repoLanguages[project.repoName]);
                const topLang = miniLangs[0];

                return (
                  <a
                    key={project.id}
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onPointerMove={updateSpotlightPosition}
                    className="spotlight-card group flex flex-1 flex-col justify-between rounded-xl border border-[#27272A] bg-[#111114]/78 p-4 backdrop-blur-md transition-colors hover:border-[#3F3F46] hover:bg-[#16161B]/86 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                  >
                    <div className="relative z-10">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-mono text-sm font-medium text-[#F4F4F5] group-hover:text-[#60A5FA] transition-colors truncate">
                            {project.repoName}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs font-mono tabular-nums text-[#A1A1AA]">
                            <span className="text-[#D4D4D8]">
                              {topLang
                                ? `${topLang.name} ${topLang.percent.toFixed(0)}%`
                                : repo?.language || project.stack[0]}
                            </span>
                            <span aria-hidden="true" className="text-[#52525B]">
                              ·
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Star className="h-3 w-3 text-[#71717A]" aria-hidden="true" />
                              {repo?.stargazers_count ?? 0}
                            </span>
                            <span aria-hidden="true" className="text-[#52525B]">
                              ·
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <GitFork className="h-3 w-3 text-[#71717A]" aria-hidden="true" />
                              {repo?.forks_count ?? 0}
                            </span>
                          </div>
                        </div>

                        <ArrowUpRight
                          className="h-4 w-4 shrink-0 text-[#71717A] group-hover:text-[#60A5FA] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </div>

                      {miniLangs.length > 0 && (
                        <div
                          aria-hidden="true"
                          className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full bg-[#09090B]"
                        >
                          {miniLangs.map((lang) => (
                            <div
                              key={lang.name}
                              style={{
                                width: `${Math.max(lang.percent, 2)}%`,
                                backgroundColor: LANGUAGE_COLORS[lang.name] ?? '#71717A',
                              }}
                              title={`${lang.name}: ${lang.percent.toFixed(1)}%`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </a>
                );
              })}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
