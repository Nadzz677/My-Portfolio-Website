import { useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  FileText,
  Github,
  Linkedin,
  Mail,
} from 'lucide-react';
import { PORTFOLIO_OWNER, PROJECT_CASE_STUDIES } from '../data/portfolioData';
import type { GitHubProfile, GitHubRepo } from '../types/portfolio';
import { updateSpotlightPosition } from '../utils/spotlight';

interface HeroSectionProps {
  profile: GitHubProfile;
  pinnedRepos: Record<string, GitHubRepo>;
  onOpenResume: (triggerEl?: HTMLElement | null) => void;
  onCopyEmail: () => void;
}

export function HeroSection({
  profile,
  pinnedRepos,
  onOpenResume,
  onCopyEmail,
}: HeroSectionProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  const scrollToWork = () => {
    const workSection = document.getElementById('work');
    if (workSection) {
      workSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const totalPinnedStars = PROJECT_CASE_STUDIES.reduce((sum, project) => {
    const repo = pinnedRepos[project.repoName];
    return sum + (repo?.stargazers_count ?? 0);
  }, 0);

  // Avoid showing identical bio text in both columns
  const cardBio =
    profile.bio &&
    profile.bio.trim().toLowerCase() !== PORTFOLIO_OWNER.bio.trim().toLowerCase()
      ? profile.bio
      : 'Shipping Rust APIs, zero-upload WebAssembly utilities, and offline-first mobile apps from scratch.';

  return (
    <section id="top" className="pt-12 pb-16 sm:pt-20 sm:pb-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Typographic Column */}
          <div className="flex flex-col justify-between lg:col-span-7 py-1">
            <div>
              <p className="text-sm text-[#A1A1AA] flex flex-wrap items-center gap-2">
                <span className="text-[#F4F4F5] font-medium">{PORTFOLIO_OWNER.role}</span>
                <span aria-hidden="true" className="text-[#52525B]">
                  ·
                </span>
                <span>{PORTFOLIO_OWNER.location}</span>
              </p>

              <h1 className="mt-5 font-display text-[clamp(2.4rem,4.4vw,3.9rem)] font-semibold leading-[1.06] tracking-tight text-[#F4F4F5]">
                {PORTFOLIO_OWNER.headline}
              </h1>

              <p className="mt-5 max-w-lg text-base sm:text-[17px] leading-[1.65] text-[#A1A1AA]">
                {PORTFOLIO_OWNER.bio}
              </p>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={scrollToWork}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#3B82F6] px-5 text-sm font-medium text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B]"
              >
                <span>Explore Pinned Work</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={(e) => onOpenResume(e.currentTarget)}
                className="inline-flex h-11 items-center gap-2.5 rounded-lg border border-[#27272A] bg-[#111114]/78 px-5 text-sm font-medium text-[#F4F4F5] backdrop-blur-md hover:border-[#3F3F46] hover:bg-[#18181B]/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
              >
                <FileText className="h-4 w-4 text-[#A1A1AA]" aria-hidden="true" />
                <span>Resume / CV</span>
              </button>
            </div>
          </div>

          {/* Right Live GitHub Identity Card */}
          <div className="lg:col-span-5 flex">
            <div
              onPointerMove={updateSpotlightPosition}
              className="spotlight-card flex w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#27272A] bg-[#111114]/80 p-6 sm:p-8 backdrop-blur-md transition-colors duration-200 hover:border-[#3F3F46]"
            >
              <div className="relative z-10 flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-center gap-4">
                    {!avatarFailed && profile.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt={`${PORTFOLIO_OWNER.brandName} GitHub avatar`}
                        width={72}
                        height={72}
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarFailed(true)}
                        className="h-16 w-16 sm:h-[72px] sm:w-[72px] shrink-0 rounded-2xl border border-[#27272A] object-cover shadow-lg"
                      />
                    ) : (
                      <div className="flex h-16 w-16 sm:h-[72px] sm:w-[72px] shrink-0 items-center justify-center rounded-2xl border border-[#27272A] bg-[#18181B]">
                        <Github className="h-7 w-7 text-[#A1A1AA]" aria-hidden="true" />
                      </div>
                    )}

                    <div className="min-w-0">
                      <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#F4F4F5] truncate">
                        {PORTFOLIO_OWNER.brandName}
                      </h2>
                      <p className="mt-0.5 font-mono text-xs text-[#60A5FA] truncate">
                        @{profile.login}
                      </p>
                      <p className="mt-1 text-xs text-[#A1A1AA]">
                        Rust · TypeScript · React 19 · Svelte 5
                      </p>
                    </div>
                  </div>

                  <p className="mt-6 text-sm leading-relaxed text-[#D4D4D8]">{cardBio}</p>
                </div>

                {/* Live Counters */}
                <div className="mt-7 grid grid-cols-3 gap-4 border-t border-b border-[#27272A]/80 py-5">
                  <div>
                    <p className="font-mono text-2xl font-medium tabular-nums text-[#F4F4F5]">
                      {profile.public_repos}
                    </p>
                    <p className="mt-0.5 text-xs text-[#A1A1AA]">Public repos</p>
                  </div>
                  <div>
                    <p className="font-mono text-2xl font-medium tabular-nums text-[#F4F4F5]">
                      {profile.followers}
                    </p>
                    <p className="mt-0.5 text-xs text-[#A1A1AA]">Followers</p>
                  </div>
                  <div>
                    <p className="font-mono text-2xl font-medium tabular-nums text-[#F4F4F5]">
                      {totalPinnedStars}
                    </p>
                    <p className="mt-0.5 text-xs text-[#A1A1AA]">Pinned stars</p>
                  </div>
                </div>

                {/* Direct Identity Links */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs font-medium">
                  <div className="flex items-center gap-4">
                    <a
                      href={PORTFOLIO_OWNER.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#F4F4F5] hover:text-[#60A5FA] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Github className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
                      <span>GitHub</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#71717A]" aria-hidden="true" />
                    </a>

                    <a
                      href={PORTFOLIO_OWNER.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#F4F4F5] hover:text-[#60A5FA] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Linkedin className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
                      <span>LinkedIn</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#71717A]" aria-hidden="true" />
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={onCopyEmail}
                    className="inline-flex items-center gap-1.5 text-[#60A5FA] hover:text-[#93C5FD] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy Email</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
