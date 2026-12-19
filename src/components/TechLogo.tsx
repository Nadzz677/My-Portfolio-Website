import {
  siAndroidstudio,
  siCapacitor,
  siCloudflarepages,
  siCss,
  siFirebase,
  siFlutter,
  siGithubactions,
  siGithubpages,
  siHtml5,
  siJavascript,
  siMysql,
  siNodedotjs,
  siPwa,
  siReact,
  siRust,
  siSvelte,
  siTailwindcss,
  siTanstack,
  siTauri,
  siTidb,
  siTokio,
  siTypescript,
  siVite,
  siWebassembly,
  type SimpleIcon,
} from 'simple-icons';

interface TechBrandVisual {
  icon?: SimpleIcon;
  color: string;
  paperColor: string;
  glow: string;
}

const TECH_BRAND_MAP: Record<string, TechBrandVisual> = {
  typescript: {
    icon: siTypescript,
    color: '#3178C6',
    paperColor: '#2563EB',
    glow: 'rgba(49, 120, 198, 0.35)',
  },
  javascript: {
    icon: siJavascript,
    color: '#F7DF1E',
    paperColor: '#CA8A04',
    glow: 'rgba(247, 223, 30, 0.34)',
  },
  html: {
    icon: siHtml5,
    color: '#E34F26',
    paperColor: '#DC2626',
    glow: 'rgba(227, 79, 38, 0.34)',
  },
  css: {
    icon: siCss,
    color: '#663399',
    paperColor: '#6D28D9',
    glow: 'rgba(102, 51, 153, 0.34)',
  },
  vite: {
    icon: siVite,
    color: '#A78BFA',
    paperColor: '#7C3AED',
    glow: 'rgba(100, 108, 255, 0.36)',
  },
  rust: {
    icon: siRust,
    color: '#F4813F',
    paperColor: '#C2410C',
    glow: 'rgba(244, 129, 63, 0.32)',
  },
  nodejs: {
    icon: siNodedotjs,
    color: '#5FA04E',
    paperColor: '#15803D',
    glow: 'rgba(95, 160, 78, 0.34)',
  },
  java: {
    color: '#F89820',
    paperColor: '#DC2626',
    glow: 'rgba(234, 45, 46, 0.34)',
  },
  flutter: {
    icon: siFlutter,
    color: '#54C5F8',
    paperColor: '#0284C7',
    glow: 'rgba(2, 125, 253, 0.34)',
  },
  react: {
    icon: siReact,
    color: '#61DAFB',
    paperColor: '#0284C7',
    glow: 'rgba(97, 218, 251, 0.32)',
  },
  svelte: {
    icon: siSvelte,
    color: '#FF3E00',
    paperColor: '#E13400',
    glow: 'rgba(255, 62, 0, 0.32)',
  },
  tailwind: {
    icon: siTailwindcss,
    color: '#38BDF8',
    paperColor: '#0284C7',
    glow: 'rgba(56, 189, 248, 0.32)',
  },
  tanstack: {
    icon: siTanstack,
    color: '#F59E0B',
    paperColor: '#C2410C',
    glow: 'rgba(245, 158, 11, 0.32)',
  },
  'offline-pwa': {
    icon: siPwa,
    color: '#A78BFA',
    paperColor: '#5B21B6',
    glow: 'rgba(167, 139, 250, 0.34)',
  },
  'axum-sqlx': {
    icon: siTokio,
    color: '#E4E4E7',
    paperColor: '#18181B',
    glow: 'rgba(228, 228, 231, 0.28)',
  },
  wasm: {
    icon: siWebassembly,
    color: '#818CF8',
    paperColor: '#4F46E5',
    glow: 'rgba(129, 140, 248, 0.34)',
  },
  tauri: {
    icon: siTauri,
    color: '#24C8D8',
    paperColor: '#0E7490',
    glow: 'rgba(36, 200, 216, 0.34)',
  },
  capacitor: {
    icon: siCapacitor,
    color: '#38B6FF',
    paperColor: '#0284C7',
    glow: 'rgba(56, 182, 255, 0.34)',
  },
  'github-actions': {
    icon: siGithubactions,
    color: '#60A5FA',
    paperColor: '#1D4ED8',
    glow: 'rgba(32, 136, 255, 0.34)',
  },
  firebase: {
    icon: siFirebase,
    color: '#FFCA28',
    paperColor: '#D97706',
    glow: 'rgba(255, 202, 40, 0.32)',
  },
  mysql: {
    icon: siMysql,
    color: '#38BDF8',
    paperColor: '#00618A',
    glow: 'rgba(0, 117, 143, 0.34)',
  },
  indexeddb: {
    color: '#2DD4BF',
    paperColor: '#0F766E',
    glow: 'rgba(20, 184, 166, 0.34)',
  },
  tidb: {
    icon: siTidb,
    color: '#F04438',
    paperColor: '#DC2626',
    glow: 'rgba(240, 68, 56, 0.32)',
  },
  'github-pages': {
    icon: siGithubpages,
    color: '#E4E4E7',
    paperColor: '#18181B',
    glow: 'rgba(16, 185, 129, 0.3)',
  },
  'firebase-hosting': {
    color: '#FB923C',
    paperColor: '#EA580C',
    glow: 'rgba(249, 115, 22, 0.34)',
  },
  'cloudflare-pages': {
    icon: siCloudflarepages,
    color: '#F38020',
    paperColor: '#EA580C',
    glow: 'rgba(243, 128, 32, 0.34)',
  },
  figma: {
    color: '#A259FF',
    paperColor: '#9333EA',
    glow: 'rgba(162, 89, 255, 0.34)',
  },
  'google-stitch': {
    color: '#4285F4',
    paperColor: '#2563EB',
    glow: 'rgba(66, 133, 244, 0.36)',
  },
  vscode: {
    color: '#38BDF8',
    paperColor: '#007ACC',
    glow: 'rgba(0, 122, 204, 0.36)',
  },
  'android-studio': {
    icon: siAndroidstudio,
    color: '#4ADE80',
    paperColor: '#15803D',
    glow: 'rgba(61, 220, 132, 0.34)',
  },
};

export function getTechBrandGlow(techId: string): string {
  return TECH_BRAND_MAP[techId]?.glow ?? 'rgba(59, 130, 246, 0.35)';
}

export function getTechBrandColor(techId: string): string {
  return TECH_BRAND_MAP[techId]?.color ?? '#60A5FA';
}

interface TechLogoProps {
  techId: string;
  className?: string;
  surface?: 'dark' | 'paper';
}

export function TechLogo({
  techId,
  className = 'h-6 w-6',
  surface = 'dark',
}: TechLogoProps) {
  if (techId === 'java') {
    const steam = surface === 'paper' ? '#DC2626' : '#F87171';
    const cup = surface === 'paper' ? '#1D4ED8' : '#60A5FA';
    return (
      <svg viewBox="0 0 24 24" role="img" aria-hidden="true" className={className}>
        <path
          d="M11.6 2.4c1.3 1.4-.4 2.5-.9 3.6-.5 1 .4 1.9 1.2 2.7-1.6-.6-2.8-1.8-2.3-3.3.4-1.2 2.2-1.9 2-3Z"
          fill={steam}
        />
        <path
          d="M14.7 3.8c1 .9-.2 1.8-.6 2.6-.3.7.3 1.3.9 1.9-1.1-.4-2-1.2-1.6-2.4.3-.9 1.4-1.3 1.3-2.1Z"
          fill={steam}
        />
        <path
          d="M5.5 10.6h10.8v4.2a4.6 4.6 0 0 1-4.6 4.6h-1.6a4.6 4.6 0 0 1-4.6-4.6v-4.2Z"
          fill={cup}
        />
        <path
          d="M16.3 11.7h1.4a2.3 2.3 0 0 1 0 4.6h-1.4"
          fill="none"
          stroke={cup}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M4.5 21h13.5"
          stroke={cup}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (techId === 'figma') {
    return (
      <svg viewBox="0 0 24 24" role="img" aria-hidden="true" className={className}>
        <path d="M8.5 2h3.5v6.67H8.5A3.33 3.33 0 0 1 8.5 2Z" fill="#F24E1E" />
        <path d="M12 2h3.5a3.33 3.33 0 0 1 0 6.67H12V2Z" fill="#FF7262" />
        <path d="M18.83 12a3.33 3.33 0 1 1-6.66 0 3.33 3.33 0 0 1 6.66 0Z" fill="#1ABCFE" />
        <path d="M8.5 8.67H12v6.66H8.5a3.33 3.33 0 1 1 0-6.66Z" fill="#A259FF" />
        <path d="M8.5 15.33H12v3.34a3.33 3.33 0 1 1-3.5-3.34Z" fill="#0ACF83" />
      </svg>
    );
  }

  if (techId === 'google-stitch') {
    const stitchStroke = surface === 'paper' ? '#F5F3EE' : '#09090B';
    return (
      <svg viewBox="0 0 24 24" role="img" aria-hidden="true" className={className}>
        <rect x="2.5" y="3.5" width="8.2" height="8.2" rx="2.2" fill="#4285F4" />
        <rect x="13.3" y="3.5" width="8.2" height="8.2" rx="2.2" fill="#EA4335" />
        <rect x="2.5" y="13.3" width="8.2" height="7.2" rx="2.2" fill="#34A853" />
        <rect x="13.3" y="13.3" width="8.2" height="7.2" rx="2.2" fill="#FBBC05" />
        <path
          d="M9.5 7.6h5M7.6 10.5v4M16.4 10.5v4M9.5 16.9h5"
          stroke={stitchStroke}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (techId === 'vscode') {
    return (
      <svg viewBox="0 0 24 24" role="img" aria-hidden="true" className={className}>
        <path
          d="M17.6 2.3L8.9 10.3 4.6 7 2.8 7.9v8.2l1.8.9 4.3-3.3 8.7 8 3.6-1.7V4l-3.6-1.7Z"
          fill="#0065A9"
        />
        <path
          d="M17.6 2.3L8.9 10.3l-4.3-3.3-1.8.9 5.3 4.1-5.3 4.1 1.8.9 4.3-3.3 8.7 8V2.3Z"
          fill="#007ACC"
        />
        <path d="M17.6 2.3l3.6 1.7v16l-3.6 1.7V2.3Z" fill="#1F9CF0" />
        <path
          d="M17.6 7.5L11.7 12l5.9 4.5V7.5Z"
          fill={surface === 'paper' ? '#F5F3EE' : '#09090B'}
        />
      </svg>
    );
  }

  if (techId === 'indexeddb') {
    const primary = surface === 'paper' ? '#0F766E' : '#2DD4BF';
    const accent = surface === 'paper' ? '#0D9488' : '#5EEAD4';
    return (
      <svg viewBox="0 0 24 24" role="img" aria-hidden="true" className={className}>
        <ellipse cx="12" cy="5.5" rx="7.5" ry="3" fill={accent} />
        <path
          d="M4.5 7.2v4.3c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3V7.2c-1.7 1.3-4.5 2.05-7.5 2.05S6.2 8.5 4.5 7.2Z"
          fill={primary}
        />
        <path
          d="M4.5 13.5v4.3c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3v-4.3c-1.7 1.3-4.5 2.05-7.5 2.05s-5.8-.75-7.5-2.05Z"
          fill={primary}
          opacity="0.88"
        />
        <circle cx="16.5" cy="11.2" r="1.15" fill={surface === 'paper' ? '#F5F3EE' : '#09090B'} />
        <circle cx="16.5" cy="17.2" r="1.15" fill={surface === 'paper' ? '#F5F3EE' : '#09090B'} />
      </svg>
    );
  }

  if (techId === 'firebase-hosting') {
    const flame = surface === 'paper' ? '#EA580C' : '#FB923C';
    const base = surface === 'paper' ? '#047857' : '#34D399';
    return (
      <svg viewBox="0 0 24 24" role="img" aria-hidden="true" className={className}>
        <path
          d="M15.8 3.2c-.3-.5-.9-.5-1.2 0l-2.3 4.3-2.5-3.4c-.3-.4-1-.3-1.1.2L6.5 14.5l5.5 3.1 5.5-3.1-1.7-11.3Z"
          fill={flame}
        />
        <path
          d="M4 18.8h16M7.5 21.3h9"
          stroke={base}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  const entry = TECH_BRAND_MAP[techId];
  if (!entry || !entry.icon) return null;

  return (
    <svg
      viewBox="0 0 24 24"
      role="img"
      aria-hidden="true"
      fill={surface === 'paper' ? entry.paperColor : entry.color}
      className={className}
    >
      <path d={entry.icon.path} />
    </svg>
  );
}
