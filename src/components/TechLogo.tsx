import {
  siCapacitor,
  siFirebase,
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
  siWebassembly,
  type SimpleIcon,
} from 'simple-icons';

interface TechBrandVisual {
  icon?: SimpleIcon;
  color: string;
  glow: string;
}

const TECH_BRAND_MAP: Record<string, TechBrandVisual> = {
  typescript: {
    icon: siTypescript,
    color: '#3178C6',
    glow: 'rgba(49, 120, 198, 0.35)',
  },
  rust: {
    icon: siRust,
    color: '#F4813F',
    glow: 'rgba(244, 129, 63, 0.32)',
  },
  react: {
    icon: siReact,
    color: '#61DAFB',
    glow: 'rgba(97, 218, 251, 0.32)',
  },
  svelte: {
    icon: siSvelte,
    color: '#FF3E00',
    glow: 'rgba(255, 62, 0, 0.32)',
  },
  tailwind: {
    icon: siTailwindcss,
    color: '#38BDF8',
    glow: 'rgba(56, 189, 248, 0.32)',
  },
  figma: {
    color: '#A259FF',
    glow: 'rgba(162, 89, 255, 0.34)',
  },
  'google-stitch': {
    color: '#4285F4',
    glow: 'rgba(66, 133, 244, 0.36)',
  },
  'google-antigravity': {
    color: '#3186FF',
    glow: 'rgba(49, 134, 255, 0.36)',
  },
  wasm: {
    icon: siWebassembly,
    color: '#818CF8',
    glow: 'rgba(129, 140, 248, 0.34)',
  },
  'axum-sqlx': {
    icon: siTokio,
    color: '#E4E4E7',
    glow: 'rgba(228, 228, 231, 0.28)',
  },
  tauri: {
    icon: siTauri,
    color: '#24C8D8',
    glow: 'rgba(36, 200, 216, 0.34)',
  },
  capacitor: {
    icon: siCapacitor,
    color: '#38B6FF',
    glow: 'rgba(56, 182, 255, 0.34)',
  },
  tanstack: {
    icon: siTanstack,
    color: '#F59E0B',
    glow: 'rgba(245, 158, 11, 0.32)',
  },
  tidb: {
    icon: siTidb,
    color: '#F04438',
    glow: 'rgba(240, 68, 56, 0.32)',
  },
  firebase: {
    icon: siFirebase,
    color: '#FFCA28',
    glow: 'rgba(255, 202, 40, 0.32)',
  },
  'offline-pwa': {
    icon: siPwa,
    color: '#A78BFA',
    glow: 'rgba(167, 139, 250, 0.34)',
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
}

export function TechLogo({ techId, className = 'h-6 w-6' }: TechLogoProps) {
  if (techId === 'figma') {
    return (
      <svg viewBox="0 0 24 24" role="img" aria-hidden="true" className={className}>
        <path
          d="M8.5 2h3.5v6.67H8.5A3.33 3.33 0 0 1 8.5 2Z"
          fill="#F24E1E"
        />
        <path
          d="M12 2h3.5a3.33 3.33 0 0 1 0 6.67H12V2Z"
          fill="#FF7262"
        />
        <path
          d="M18.83 12a3.33 3.33 0 1 1-6.66 0 3.33 3.33 0 0 1 6.66 0Z"
          fill="#1ABCFE"
        />
        <path
          d="M8.5 8.67H12v6.66H8.5a3.33 3.33 0 1 1 0-6.66Z"
          fill="#A259FF"
        />
        <path
          d="M8.5 15.33H12v3.34a3.33 3.33 0 1 1-3.5-3.34Z"
          fill="#0ACF83"
        />
      </svg>
    );
  }

  if (techId === 'google-stitch') {
    return (
      <svg viewBox="0 0 24 24" role="img" aria-hidden="true" className={className}>
        <rect x="2.5" y="3.5" width="8.2" height="8.2" rx="2.2" fill="#4285F4" />
        <rect x="13.3" y="3.5" width="8.2" height="8.2" rx="2.2" fill="#EA4335" />
        <rect x="2.5" y="13.3" width="8.2" height="7.2" rx="2.2" fill="#34A853" />
        <rect x="13.3" y="13.3" width="8.2" height="7.2" rx="2.2" fill="#FBBC05" />
        <path
          d="M9.5 7.6h5M7.6 10.5v4M16.4 10.5v4M9.5 16.9h5"
          stroke="#09090B"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (techId === 'google-antigravity') {
    return (
      <svg viewBox="0 0 24 24" role="img" aria-hidden="true" className={className}>
        <defs>
          <linearGradient id="ag-arch-a" x1="2" y1="20" x2="22" y2="4" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3186FF" />
            <stop offset="38%" stopColor="#00B95C" />
            <stop offset="68%" stopColor="#FFE432" />
            <stop offset="100%" stopColor="#FC413D" />
          </linearGradient>
        </defs>
        <path
          d="M12 3.2c-2.6 0-4.4 2.4-6.4 7.7L2.8 18.8c-.4 1.1.3 2 1.4 2 1 0 1.8-.6 2.3-1.8 1.6-3.7 3.2-6.1 5.5-6.1s3.9 2.4 5.5 6.1c.5 1.2 1.3 1.8 2.3 1.8 1.1 0 1.8-.9 1.4-2l-2.8-7.9c-2-5.3-3.8-7.7-6.4-7.7Z"
          fill="url(#ag-arch-a)"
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
      fill={entry.color}
      className={className}
    >
      <path d={entry.icon.path} />
    </svg>
  );
}
