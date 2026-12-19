/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { CollaborationSection } from './components/CollaborationSection';
import { Footer } from './components/Footer';
import { GitHubExplorer } from './components/GitHubExplorer';
import { HeroSection } from './components/HeroSection';
import { InteractiveDotBackground } from './components/InteractiveDotBackground';
import { Navbar } from './components/Navbar';
import { ProjectShowcase } from './components/ProjectShowcase';
import { TechStackOrbit } from './components/TechStackOrbit';
import { Toast } from './components/Toast';
import {
  FALLBACK_GITHUB_PROFILE,
  FALLBACK_PINNED_REPOS,
  FALLBACK_RECENT_COMMITS,
  FALLBACK_REPO_LANGUAGES,
  PORTFOLIO_OWNER,
  PROJECT_CASE_STUDIES,
} from './data/portfolioData';
import { fetchPinnedGitHubSnapshot } from './services/githubService';
import type {
  GitHubCommitItem,
  GitHubProfile,
  GitHubRepo,
  GitHubSyncSource,
  ProjectCaseStudy,
  ProjectCategory,
  RepoLanguagesMap,
} from './types/portfolio';
import { copyTextToClipboard } from './utils/clipboard';

const ProjectDetailModal = lazy(() =>
  import('./components/ProjectDetailModal').then((m) => ({
    default: m.ProjectDetailModal,
  })),
);
const ResumeModal = lazy(() =>
  import('./components/ResumeModal').then((m) => ({
    default: m.ResumeModal,
  })),
);
const CommandPalette = lazy(() =>
  import('./components/CommandPalette').then((m) => ({
    default: m.CommandPalette,
  })),
);

function findProjectFromUrl(): ProjectCaseStudy | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('project');
    if (!id) return null;
    return PROJECT_CASE_STUDIES.find((p) => p.id === id) ?? null;
  } catch {
    return null;
  }
}

function clearProjectQueryParam(): void {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has('project')) {
      url.searchParams.delete('project');
      window.history.replaceState({}, '', url.toString());
    }
  } catch {
    // Ignore history replaceState restrictions
  }
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('all');
  const [selectedProject, setSelectedProject] = useState<ProjectCaseStudy | null>(
    () => (typeof window !== 'undefined' ? findProjectFromUrl() : null),
  );
  const [resumeOpen, setResumeOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [orbitPaused, setOrbitPaused] = useState(false);

  const [githubProfile, setGithubProfile] = useState<GitHubProfile>(FALLBACK_GITHUB_PROFILE);
  const [pinnedRepos, setPinnedRepos] =
    useState<Record<string, GitHubRepo>>(FALLBACK_PINNED_REPOS);
  const [repoLanguages, setRepoLanguages] =
    useState<RepoLanguagesMap>(FALLBACK_REPO_LANGUAGES);
  const [recentCommits, setRecentCommits] =
    useState<GitHubCommitItem[]>(FALLBACK_RECENT_COMMITS);
  const [githubLoading, setGithubLoading] = useState(true);
  const [syncSource, setSyncSource] = useState<GitHubSyncSource>('cache');
  const [fetchedAt, setFetchedAt] = useState<number>(Date.now());
  const [partialWarning, setPartialWarning] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const modalReturnFocusRef = useRef<HTMLElement | null>(null);
  const resumeReturnFocusRef = useRef<HTMLElement | null>(null);
  const paletteReturnFocusRef = useRef<HTMLElement | null>(null);
  const paletteFocusTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  }, []);

  const handleCopyEmail = useCallback(async () => {
    const copied = await copyTextToClipboard(PORTFOLIO_OWNER.email);
    if (copied) {
      showToast(`Copied ${PORTFOLIO_OWNER.email} to clipboard`);
    } else {
      showToast(`Email: ${PORTFOLIO_OWNER.email}`);
    }
  }, [showToast]);

  // Dynamic canonical & og:url resolution per SPA SEO best practice
  useEffect(() => {
    const cleanUrl = `${window.location.origin}${window.location.pathname}`;
    document.getElementById('canonical-link')?.setAttribute('href', cleanUrl);
    document.getElementById('og-url-meta')?.setAttribute('content', cleanUrl);
  }, []);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (paletteFocusTimerRef.current !== null) {
        window.clearTimeout(paletteFocusTimerRef.current);
      }
    };
  }, []);

  // Browser Back/Forward support for ?project=<id> deep-links
  useEffect(() => {
    const handlePopState = () => {
      const nextProject = findProjectFromUrl();
      if (nextProject) {
        setPaletteOpen(false);
        setResumeOpen(false);
      }
      setSelectedProject(nextProject);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const cancelPendingPaletteFocus = useCallback(() => {
    if (paletteFocusTimerRef.current !== null) {
      window.clearTimeout(paletteFocusTimerRef.current);
      paletteFocusTimerRef.current = null;
    }
    paletteReturnFocusRef.current = null;
  }, []);

  const closeCommandPalette = useCallback(() => {
    setPaletteOpen(false);
    const opener = paletteReturnFocusRef.current;
    paletteReturnFocusRef.current = null;
    if (opener) {
      if (paletteFocusTimerRef.current !== null) {
        window.clearTimeout(paletteFocusTimerRef.current);
      }
      paletteFocusTimerRef.current = window.setTimeout(() => {
        paletteFocusTimerRef.current = null;
        opener.focus();
      }, 10);
    }
  }, []);

  const openCommandPalette = useCallback((triggerEl?: HTMLElement | null) => {
    if (paletteFocusTimerRef.current !== null) {
      window.clearTimeout(paletteFocusTimerRef.current);
      paletteFocusTimerRef.current = null;
    }
    paletteReturnFocusRef.current =
      triggerEl ??
      (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    setSelectedProject(null);
    clearProjectQueryParam();
    setResumeOpen(false);
    setPaletteOpen(true);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for quick jump command palette
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (paletteOpen) {
          closeCommandPalette();
        } else {
          openCommandPalette();
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [paletteOpen, openCommandPalette, closeCommandPalette]);

  const openProjectModal = useCallback(
    (project: ProjectCaseStudy, triggerEl?: HTMLElement | null) => {
      cancelPendingPaletteFocus();
      setPaletteOpen(false);
      setResumeOpen(false);
      if (triggerEl) {
        modalReturnFocusRef.current = triggerEl;
      }
      setSelectedProject(project);
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('project', project.id);
        window.history.pushState({ projectId: project.id }, '', url.toString());
      } catch {
        // Ignore history pushState restrictions
      }
    },
    [cancelPendingPaletteFocus],
  );

  const navigateProjectModal = useCallback((project: ProjectCaseStudy) => {
    setSelectedProject(project);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('project', project.id);
      window.history.replaceState({ projectId: project.id }, '', url.toString());
    } catch {
      // Ignore history replaceState restrictions
    }
  }, []);

  const closeProjectModal = useCallback(() => {
    setSelectedProject(null);
    clearProjectQueryParam();
    const opener = modalReturnFocusRef.current;
    if (opener) {
      window.setTimeout(() => opener.focus(), 10);
      modalReturnFocusRef.current = null;
    }
  }, []);

  const openResumeModal = useCallback(
    (triggerEl?: HTMLElement | null) => {
      cancelPendingPaletteFocus();
      setPaletteOpen(false);
      setSelectedProject(null);
      clearProjectQueryParam();
      if (triggerEl) {
        resumeReturnFocusRef.current = triggerEl;
      }
      setResumeOpen(true);
    },
    [cancelPendingPaletteFocus],
  );

  const closeResumeModal = useCallback(() => {
    setResumeOpen(false);
    const opener = resumeReturnFocusRef.current;
    if (opener) {
      window.setTimeout(() => opener.focus(), 10);
      resumeReturnFocusRef.current = null;
    }
  }, []);

  const syncGitHub = useCallback(
    async (forceRefresh = false) => {
      setGithubLoading(true);
      try {
        const snapshot = await fetchPinnedGitHubSnapshot({ forceRefresh });
        setGithubProfile(snapshot.profile);
        setPinnedRepos(snapshot.pinnedRepos);
        setRepoLanguages(snapshot.repoLanguages);
        setRecentCommits(snapshot.recentCommits);
        setSyncSource(snapshot.source);
        setFetchedAt(snapshot.fetchedAt);
        setPartialWarning(Boolean(snapshot.partialWarning));
        if (forceRefresh) {
          showToast(
            snapshot.source === 'fallback'
              ? 'GitHub API is busy, showing a saved snapshot'
              : snapshot.partialWarning
                ? 'Profile updated, reused cached repo details'
                : `Synced live stats for @${PORTFOLIO_OWNER.handle}`,
          );
        }
      } finally {
        setGithubLoading(false);
      }
    },
    [showToast],
  );

  useEffect(() => {
    void syncGitHub(false);
  }, [syncGitHub]);

  return (
    <div className="relative min-h-screen bg-[#09090B] text-[#F4F4F5] print:bg-white print:text-[#111827]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[#3B82F6] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:outline-none focus:ring-2 focus:ring-[#93C5FD]"
      >
        Skip to main content
      </a>

      <InteractiveDotBackground />

      <div className="relative z-10 print:hidden">
        <Navbar onOpenCommandPalette={openCommandPalette} />

        <main id="main-content">
          <HeroSection
            profile={githubProfile}
            pinnedRepos={pinnedRepos}
            onOpenResume={openResumeModal}
            onCopyEmail={() => void handleCopyEmail()}
          />

          <ProjectShowcase
            projects={PROJECT_CASE_STUDIES}
            pinnedRepos={pinnedRepos}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            onSelectProject={openProjectModal}
          />

          <TechStackOrbit
            projects={PROJECT_CASE_STUDIES}
            onSelectProject={(project) => openProjectModal(project)}
            paused={orbitPaused}
            onTogglePause={() => setOrbitPaused((prev) => !prev)}
          />

          <AboutSection onOpenResume={openResumeModal} />

          <GitHubExplorer
            pinnedRepos={pinnedRepos}
            repoLanguages={repoLanguages}
            recentCommits={recentCommits}
            loading={githubLoading}
            syncSource={syncSource}
            fetchedAt={fetchedAt}
            partialWarning={partialWarning}
            onRefresh={() => void syncGitHub(true)}
          />

          <CollaborationSection onNotify={showToast} />
        </main>

        <Footer />
      </div>

      <Suspense fallback={null}>
        {selectedProject && (
          <ProjectDetailModal
            project={selectedProject}
            allProjects={PROJECT_CASE_STUDIES}
            onClose={closeProjectModal}
            onNavigate={navigateProjectModal}
            onNotify={showToast}
          />
        )}

        {resumeOpen && (
          <ResumeModal
            open={resumeOpen}
            onClose={closeResumeModal}
            onNotify={showToast}
          />
        )}

        {paletteOpen && (
          <CommandPalette
            open={paletteOpen}
            orbitPaused={orbitPaused}
            onClose={closeCommandPalette}
            onSelectProject={(project) => openProjectModal(project)}
            onOpenResume={() => openResumeModal()}
            onCopyEmail={() => void handleCopyEmail()}
            onToggleOrbit={() => setOrbitPaused((prev) => !prev)}
          />
        )}
      </Suspense>

      <div className="print:hidden">
        <Toast message={toastMessage} />
      </div>
    </div>
  );
}
