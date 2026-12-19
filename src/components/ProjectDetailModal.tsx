import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ExternalLink,
  Github,
  Layers,
  Link2,
  Play,
  X,
} from 'lucide-react';
import type { ProjectCaseStudy } from '../types/portfolio';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { ProjectInteractiveDemo } from './ProjectInteractiveDemo';
import { ProjectScreenPreview } from './ProjectScreenPreview';

interface ProjectDetailModalProps {
  project: ProjectCaseStudy | null;
  allProjects: ProjectCaseStudy[];
  onClose: () => void;
  onNavigate: (project: ProjectCaseStudy) => void;
  onNotify: (message: string) => void;
}

type ModalTab = 'overview' | 'architecture' | 'demo';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ProjectDetailModal({
  project,
  allProjects,
  onClose,
  onNavigate,
  onNotify,
}: ProjectDetailModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>('overview');
  const [activeLayerIndex, setActiveLayerIndex] = useState<number | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setActiveTab('overview');
    setActiveLayerIndex(null);
    setLinkCopied(false);
  }, [project?.id]);

  useEffect(() => {
    setActiveLayerIndex(null);
  }, [activeTab]);

  // Body scroll lock, initial focus, Tab focus trap, Escape & ArrowLeft/ArrowRight navigation
  useEffect(() => {
    if (!project) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 20);

    const currentIndex = allProjects.findIndex((item) => item.id === project.id);
    const prevProject =
      allProjects[(currentIndex - 1 + allProjects.length) % allProjects.length];
    const nextProject = allProjects[(currentIndex + 1) % allProjects.length];

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      // Skip arrow navigation when typing in form controls
      const tag = (event.target as HTMLElement | null)?.tagName;
      const isEditing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (!isEditing && event.key === 'ArrowLeft') {
        event.preventDefault();
        onNavigate(prevProject);
        return;
      }

      if (!isEditing && event.key === 'ArrowRight') {
        event.preventDefault();
        onNavigate(nextProject);
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            event.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, allProjects, onClose, onNavigate]);

  if (!project) return null;

  const currentIndex = allProjects.findIndex((item) => item.id === project.id);
  const prevProject =
    allProjects[(currentIndex - 1 + allProjects.length) % allProjects.length];
  const nextProject = allProjects[(currentIndex + 1) % allProjects.length];

  const isLiveUtilityDemo =
    project.demoType === 'burnerqr' || project.demoType === 'exifzero';

  const handleCopyDeepLink = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?project=${encodeURIComponent(project.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      onNotify(`Copied direct link to ${project.title}`);
      window.setTimeout(() => setLinkCopied(false), 1800);
    } catch {
      onNotify(shareUrl);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-modal-title"
      className="print:hidden animate-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-enter flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#27272A] bg-[#111114] shadow-2xl"
      >
        {/* Top Modal Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[#27272A] px-6 py-4">
          <div className="min-w-0">
            <p className="text-xs text-[#A1A1AA] flex items-center gap-2 truncate">
              <span className="text-[#60A5FA] font-medium">{project.categoryLabel}</span>
              <span aria-hidden="true" className="text-[#52525B]">
                ·
              </span>
              <span className="font-mono tabular-nums">{project.timeframe}</span>
              <span aria-hidden="true" className="text-[#52525B]">
                ·
              </span>
              <span className="truncate">{project.role}</span>
            </p>
            <h2
              id="case-study-modal-title"
              className="mt-1 font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#F4F4F5] truncate"
            >
              {project.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleCopyDeepLink()}
              aria-label={`Copy shareable link to ${project.title}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#09090B] px-3 text-xs font-medium text-[#A1A1AA] hover:border-[#3F3F46] hover:text-[#F4F4F5] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
            >
              {linkCopied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              ) : (
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{linkCopied ? 'Copied' : 'Copy Link'}</span>
            </button>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close case study details"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:border-[#3F3F46] hover:text-[#F4F4F5] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tab Bar + Direct Project Links */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#27272A] bg-[#09090B]/60 px-6 py-3">
          <div
            role="tablist"
            aria-label="Case study sections"
            className="inline-flex items-center gap-1 rounded-lg border border-[#27272A] bg-[#09090B] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'overview'}
              onClick={() => setActiveTab('overview')}
              className={`h-8 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                activeTab === 'overview'
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
              }`}
            >
              Overview
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'architecture'}
              onClick={() => setActiveTab('architecture')}
              className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                activeTab === 'architecture'
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
              }`}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Architecture</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'demo'}
              onClick={() => setActiveTab('demo')}
              className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                activeTab === 'demo'
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
              }`}
            >
              <Play className="h-3 w-3" aria-hidden="true" />
              <span>{isLiveUtilityDemo ? 'Try Live' : 'App Tour'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#60A5FA] hover:text-[#93C5FD] transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{project.liveLabel}</span>
            </a>

            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#F4F4F5] hover:text-[#60A5FA] transition-colors whitespace-nowrap shrink-0"
            >
              <Github className="h-3.5 w-3.5" aria-hidden="true" />
              <span>GitHub Repo</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {activeTab === 'overview' && (
            <div key={`${project.id}-overview`} className="animate-panel-fade space-y-8">
              <div className="overflow-hidden rounded-xl border border-[#27272A] bg-[#09090B]">
                <ProjectScreenPreview
                  src={project.image}
                  alt={project.imageAlt}
                  title={project.title}
                  screenFormat={project.screenFormat}
                  fallbackAccent={project.fallbackAccent}
                  variant="modal"
                  priority
                />
              </div>

              <div className="grid grid-cols-1 gap-6 border-t border-b border-[#27272A] py-5 sm:grid-cols-3">
                {project.metrics.map((metric) => (
                  <div key={metric.label}>
                    <p className="font-mono text-2xl font-medium tabular-nums text-[#F4F4F5]">
                      {metric.value}
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#E4E4E7]">{metric.label}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">{metric.context}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#F4F4F5]">
                    The Problem
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">
                    {project.problem}
                  </p>
                </div>

                <div>
                  <h3 className="font-display text-base font-semibold text-[#F4F4F5]">
                    Solution
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">
                    {project.solution}
                  </p>
                </div>
              </div>

              {/* Engineering Highlights */}
              <div className="rounded-xl border border-[#27272A] bg-[#09090B]/80 p-5">
                <h3 className="font-display text-sm font-semibold text-[#F4F4F5]">
                  Engineering Highlights
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {project.engineeringHighlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#D4D4D8]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-[#27272A] pt-5">
                <p className="text-xs font-medium text-[#A1A1AA]">Core Technologies</p>
                <p className="mt-2 font-mono text-sm text-[#F4F4F5]">
                  {project.stack.join(' · ')}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'architecture' && (
            <div key={`${project.id}-arch`} className="animate-panel-fade space-y-8">
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-[#F4F4F5]">
                    System Topology &amp; Data Flow
                  </h3>
                  <p className="text-xs text-[#71717A]">
                    Hover or click any node to highlight its layer
                  </p>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                  {project.architecture.overview}
                </p>

                <div className="mt-5">
                  <ArchitectureDiagram
                    nodes={project.architecture.nodes}
                    edges={project.architecture.edges}
                    activeLayerIndex={activeLayerIndex}
                    onSelectLayer={setActiveLayerIndex}
                  />
                </div>
              </div>

              <div className="border-t border-[#27272A] pt-6">
                <h3 className="font-display text-lg font-semibold text-[#F4F4F5]">
                  Layer Breakdown
                </h3>
                <div className="mt-4 divide-y divide-[#27272A]/80">
                  {project.architecture.layers.map((layer, index) => {
                    const isHighlighted = activeLayerIndex === index;
                    return (
                      <div
                        key={layer.name}
                        onMouseEnter={() => setActiveLayerIndex(index)}
                        onMouseLeave={() => setActiveLayerIndex(null)}
                        onClick={() =>
                          setActiveLayerIndex(isHighlighted ? null : index)
                        }
                        className={`grid grid-cols-1 gap-2 rounded-lg px-3 py-4 transition-colors sm:grid-cols-12 sm:gap-6 cursor-pointer ${
                          isHighlighted ? 'bg-[#18181B]/90' : 'hover:bg-[#18181B]/45'
                        }`}
                      >
                        <div className="sm:col-span-4">
                          <p className="text-sm font-medium text-[#F4F4F5]">
                            <span
                              className={`mr-2 font-mono text-xs tabular-nums transition-colors ${
                                isHighlighted ? 'text-[#93C5FD]' : 'text-[#60A5FA]'
                              }`}
                            >
                              0{index + 1}.
                            </span>
                            {layer.name}
                          </p>
                        </div>
                        <p className="text-sm leading-relaxed text-[#A1A1AA] sm:col-span-8">
                          {layer.details}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[#27272A] pt-6">
                <h3 className="font-display text-lg font-semibold text-[#F4F4F5]">
                  Key Technical Decisions &amp; Trade-Offs
                </h3>
                <div className="mt-4 space-y-4">
                  {project.architecture.decisions.map((decision) => (
                    <div
                      key={decision.title}
                      className="rounded-xl border border-[#27272A] bg-[#09090B]/80 p-5"
                    >
                      <h4 className="font-display text-sm font-semibold text-[#F4F4F5]">
                        {decision.title}
                      </h4>
                      <p className="mt-1.5 text-xs font-mono text-[#60A5FA]">
                        Chosen: {decision.choice}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                        {decision.rationale}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'demo' && (
            <div key={`${project.id}-demo`} className="animate-panel-fade">
              <ProjectInteractiveDemo
                demoType={project.demoType}
                projectTitle={project.title}
              />
            </div>
          )}
        </div>

        {/* Footer Navigation Between Case Studies */}
        <div className="flex items-center justify-between gap-4 border-t border-[#27272A] bg-[#09090B]/70 px-6 py-4">
          <button
            type="button"
            onClick={() => onNavigate(prevProject)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#27272A] px-3.5 text-xs font-medium text-[#E4E4E7] hover:bg-[#18181B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{prevProject.title}</span>
          </button>

          <span className="hidden sm:inline font-mono text-xs tabular-nums text-[#71717A]">
            {currentIndex + 1} / {allProjects.length} · ← / → keys
          </span>

          <button
            type="button"
            onClick={() => onNavigate(nextProject)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#27272A] px-3.5 text-xs font-medium text-[#E4E4E7] hover:bg-[#18181B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
          >
            <span>{nextProject.title}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
