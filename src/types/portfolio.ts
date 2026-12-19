export type ProjectCategory = 'all' | 'mobile-fullstack' | 'privacy-pwa';

export interface ArchitectureDecision {
  title: string;
  choice: string;
  rationale: string;
}

export interface ProjectMetric {
  label: string;
  value: string;
  context: string;
}

export interface ArchitectureNode {
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  width: number;
  height: number;
  accent: string;
  layerIndex: number;
}

export interface ArchitectureEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export type ProjectDemoType = 'burnerqr' | 'exifzero' | 'stoa-preview' | 'ive-preview';

export interface ProjectCaseStudy {
  id: string;
  repoName: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  timeframe: string;
  role: string;
  prominence: 'featured' | 'standard';
  screenFormat: 'desktop' | 'mobile';
  image: string;
  imageAlt: string;
  fallbackAccent: string;
  summary: string;
  problem: string;
  solution: string;
  stack: string[];
  liveUrl: string;
  liveLabel: string;
  liveShortLabel: string;
  githubUrl: string;
  demoType: ProjectDemoType;
  metrics: ProjectMetric[];
  engineeringHighlights: string[];
  architecture: {
    overview: string;
    nodes: ArchitectureNode[];
    edges: ArchitectureEdge[];
    layers: {
      name: string;
      details: string;
    }[];
    decisions: ArchitectureDecision[];
  };
}

export interface GitHubProfile {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  public_repos: number;
  followers: number;
  following: number;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  homepage: string | null;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
  topics?: string[];
}

export interface GitHubCommitItem {
  sha: string;
  shortSha: string;
  repoName: string;
  projectTitle: string;
  message: string;
  date: string;
  htmlUrl: string;
}

export type RepoLanguagesMap = Record<string, Record<string, number>>;

export type GitHubSyncSource = 'live' | 'cache' | 'fallback';

export type TechOrbitCategory =
  | 'all'
  | 'frontend'
  | 'backend'
  | 'mobile'
  | 'database'
  | 'hosting'
  | 'design-ide';

export type TechOrbitDiscipline = Exclude<TechOrbitCategory, 'all'>;

export interface TechCategoryMeta {
  id: TechOrbitDiscipline;
  label: string;
  rimColor: string;
  glowColor: string;
  badgeTextColor: string;
}

export interface TechOrbitItem {
  id: string;
  name: string;
  shortLabel: string;
  category: TechOrbitDiscipline;
  categoryLabel: string;
  ring: 'inner' | 'middle' | 'outer';
  angleDeg: number;
  brief: string;
  projectIds: string[];
}

export type DevelopmentPhaseIconId =
  | 'planning'
  | 'design'
  | 'database'
  | 'hosting'
  | 'confirmation'
  | 'develop'
  | 'testing'
  | 'security'
  | 'iteration';

export interface DevelopmentPhase {
  id: string;
  stepNumber: string;
  title: string;
  shortTitle: string;
  icon: DevelopmentPhaseIconId;
  accentColor: string;
  glowColor: string;
  summary: string;
  deliverable: string;
  tools: string[];
  outcome: string;
}
