import { ArrowUpRight, ExternalLink, Github, Layers, Star } from 'lucide-react';
import type { GitHubRepo, ProjectCaseStudy, ProjectCategory } from '../types/portfolio';
import { updateSpotlightPosition } from '../utils/spotlight';
import { Reveal } from './Reveal';
import { StudioImage } from './StudioImage';

interface ProjectShowcaseProps {
  projects: ProjectCaseStudy[];
  pinnedRepos: Record<string, GitHubRepo>;
  activeCategory: ProjectCategory;
  onCategoryChange: (category: ProjectCategory) => void;
  onSelectProject: (project: ProjectCaseStudy, triggerEl?: HTMLElement | null) => void;
}

const FILTER_OPTIONS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Pinned' },
  { id: 'mobile-fullstack', label: 'Mobile & Full-Stack' },
  { id: 'privacy-pwa', label: 'Privacy & PWAs' },
];

export function ProjectShowcase({
  projects,
  pinnedRepos,
  activeCategory,
  onCategoryChange,
  onSelectProject,
}: ProjectShowcaseProps) {
  const filteredProjects =
    activeCategory === 'all'
      ? projects
      : projects.filter((project) => project.category === activeCategory);

  return (
    <section id="work" className="border-t border-[#27272A]/80 py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Section Header + Filter Segmented Controls */}
        <Reveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-medium text-[#60A5FA]">01. Pinned Projects</p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F4F5]">
                Featured work on GitHub
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[#A1A1AA]">
                Launch live builds directly, test interactive demos, or open visual architecture notes.
              </p>
            </div>

            {/* Interactive Filter Controls */}
            <div
              role="tablist"
              aria-label="Filter pinned projects by category"
              className="inline-flex flex-wrap items-center gap-1 self-start rounded-xl border border-[#27272A] bg-[#111114]/78 p-1 backdrop-blur-md lg:self-auto"
            >
              {FILTER_OPTIONS.map((option) => {
                const isActive = activeCategory === option.id;
                return (
                  <button
                    key={option.id}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => onCategoryChange(option.id)}
                    className={`h-9 rounded-lg px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                      isActive
                        ? 'bg-[#3B82F6] text-white'
                        : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#18181B]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Dynamic Bento Grid: Accessible Briefing Cards (no nested interactive role="button") */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {filteredProjects.map((project, index) => {
            const isFeaturedWide =
              activeCategory === 'all' && project.prominence === 'featured' && index === 0;
            const liveRepo = pinnedRepos[project.repoName];

            return (
              <Reveal
                key={project.id}
                delayMs={index * 70}
                className={isFeaturedWide ? 'lg:col-span-2' : 'lg:col-span-1'}
              >
                <article
                  onPointerMove={updateSpotlightPosition}
                  className="spotlight-card group flex h-full flex-col overflow-hidden rounded-2xl border border-[#27272A] bg-[#111114]/78 backdrop-blur-md transition-all duration-200 hover:border-[#3F3F46] hover:bg-[#16161B]/86 hover:-translate-y-0.5"
                >
                  {/* Clickable Artwork Button */}
                  <button
                    type="button"
                    onClick={(e) => onSelectProject(project, e.currentTarget)}
                    aria-label={`Open ${project.title} case study`}
                    className={`relative z-10 block w-full overflow-hidden bg-[#09090B] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3B82F6] ${
                      isFeaturedWide ? 'aspect-[16/9] lg:aspect-[21/10]' : 'aspect-[4/3]'
                    }`}
                  >
                    <StudioImage
                      src={project.image}
                      alt={project.imageAlt}
                      title={project.title}
                      fallbackAccent={project.fallbackAccent}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.035]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111114]/80 via-transparent to-transparent" />
                  </button>

                  {/* Concise Briefing Body */}
                  <div className="relative z-10 flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                        <span className="text-[#60A5FA] font-medium">{project.categoryLabel}</span>
                        <span aria-hidden="true" className="text-[#52525B]">
                          ·
                        </span>
                        <span className="font-mono tabular-nums">{project.timeframe}</span>
                        {liveRepo && (
                          <>
                            <span aria-hidden="true" className="text-[#52525B]">
                              ·
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                              <Star className="h-3 w-3 text-[#71717A]" aria-hidden="true" />
                              {liveRepo.stargazers_count ?? 0}
                            </span>
                          </>
                        )}
                      </div>

                      <h3 className="mt-2 font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#F4F4F5]">
                        <button
                          type="button"
                          onClick={(e) => onSelectProject(project, e.currentTarget)}
                          className="text-left hover:text-white group-hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-sm"
                        >
                          {project.title}
                        </button>
                      </h3>

                      <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">
                        {project.subtitle}
                      </p>

                      <p className="mt-3.5 text-xs font-mono text-[#71717A] truncate">
                        {project.stack.slice(0, 4).join(' · ')}
                      </p>
                    </div>

                    {/* Direct Sibling Action Row: Live / GitHub / Details */}
                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#27272A]/80 pt-4">
                      <div className="flex items-center gap-2">
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#09090B]/85 px-2.5 text-xs font-medium text-[#E4E4E7] hover:border-[#3B82F6] hover:text-[#60A5FA] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                        >
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          <span>{project.liveShortLabel}</span>
                        </a>

                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} GitHub repository`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#09090B]/85 px-2.5 text-xs font-medium text-[#A1A1AA] hover:border-[#3F3F46] hover:text-[#F4F4F5] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                        >
                          <Github className="h-3 w-3" aria-hidden="true" />
                          <span>Repo</span>
                        </a>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => onSelectProject(project, e.currentTarget)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-[#60A5FA] hover:text-[#93C5FD] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                      >
                        <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Details</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
