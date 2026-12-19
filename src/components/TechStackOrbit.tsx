import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { TECH_ORBIT_ITEMS } from '../data/portfolioData';
import type {
  ProjectCaseStudy,
  TechOrbitCategory,
  TechOrbitItem,
} from '../types/portfolio';
import { getTechBrandColor, getTechBrandGlow, TechLogo } from './TechLogo';
import { updateSpotlightPosition } from '../utils/spotlight';
import { Reveal } from './Reveal';

interface TechStackOrbitProps {
  projects: ProjectCaseStudy[];
  onSelectProject: (project: ProjectCaseStudy) => void;
  paused?: boolean;
  onTogglePause?: () => void;
}

const STACK_FILTERS: { id: TechOrbitCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'web-ui', label: 'Web & UI' },
  { id: 'rust-systems', label: 'Rust & Systems' },
  { id: 'mobile-data', label: 'Mobile & Data' },
  { id: 'design-ai', label: 'Design & AI' },
];

const INNER_DEG_PER_SEC = 16; // Clockwise continuous orbital speed
const OUTER_DEG_PER_SEC = -11; // Counter-clockwise continuous orbital speed

export function TechStackOrbit({
  projects,
  onSelectProject,
  paused,
  onTogglePause,
}: TechStackOrbitProps) {
  const [activeTechId, setActiveTechId] = useState<string>(TECH_ORBIT_ITEMS[0].id);
  const [activeFilter, setActiveFilter] = useState<TechOrbitCategory>('all');
  const [internalPaused, setInternalPaused] = useState(false);

  const manualPaused = paused !== undefined ? paused : internalPaused;
  const togglePause = onTogglePause ?? (() => setInternalPaused((prev) => !prev));

  const stageRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const pausedRef = useRef(manualPaused);
  const radiiRef = useRef({ inner: 118, outer: 196 });
  const anglesRef = useRef({ inner: 0, outer: 0 });

  useEffect(() => {
    pausedRef.current = manualPaused;
  }, [manualPaused]);

  const activeTech: TechOrbitItem = useMemo(
    () => TECH_ORBIT_ITEMS.find((item) => item.id === activeTechId) ?? TECH_ORBIT_ITEMS[0],
    [activeTechId],
  );

  const linkedProjects = useMemo(
    () => projects.filter((project) => activeTech.projectIds.includes(project.id)),
    [projects, activeTech],
  );

  // Measure orbital stage and run guaranteed nonstop 60fps delta-time orbit loop
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const updateRadii = () => {
      const size = stageEl.clientWidth || 464;
      radiiRef.current = {
        inner: size * 0.255,
        outer: size * 0.422,
      };
    };

    const positionNodes = () => {
      const { inner: innerR, outer: outerR } = radiiRef.current;
      const { inner: innerOffset, outer: outerOffset } = anglesRef.current;

      for (const item of TECH_ORBIT_ITEMS) {
        const el = nodeRefs.current[item.id];
        if (!el) continue;
        const radius = item.ring === 'inner' ? innerR : outerR;
        const deg = item.angleDeg + (item.ring === 'inner' ? innerOffset : outerOffset);
        const rad = (deg * Math.PI) / 180;
        const x = Math.cos(rad) * radius;
        const y = Math.sin(rad) * radius;
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      }
    };

    updateRadii();
    positionNodes();

    const resizeObserver = new ResizeObserver(() => {
      updateRadii();
      positionNodes();
    });
    resizeObserver.observe(stageEl);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!pausedRef.current) {
        anglesRef.current.inner = (anglesRef.current.inner + INNER_DEG_PER_SEC * dt) % 360;
        anglesRef.current.outer = (anglesRef.current.outer + OUTER_DEG_PER_SEC * dt) % 360;
        positionNodes();
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, []);

  const handleFilterChange = (category: TechOrbitCategory) => {
    setActiveFilter(category);
    if (category !== 'all' && activeTech.category !== category) {
      const firstMatch = TECH_ORBIT_ITEMS.find((item) => item.category === category);
      if (firstMatch) {
        setActiveTechId(firstMatch.id);
      }
    }
  };

  const activeGlow = getTechBrandGlow(activeTech.id);
  const activeColor = getTechBrandColor(activeTech.id);

  return (
    <section
      id="stack"
      style={{ overflowAnchor: 'none' }}
      className="border-t border-[#27272A]/80 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Centered Header + Centered Filter & Orbit Controls Above the Orbit */}
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-medium text-[#60A5FA]">02. Interactive Stack</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F4F5]">
              Tech stack in motion
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#A1A1AA]">
              The languages, frameworks, design tools, and AI workflow platforms behind my work.
              Hover or click any logo to inspect it.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {/* Category Spotlight Filters */}
            <div
              role="tablist"
              aria-label="Highlight technologies by layer"
              className="inline-flex flex-wrap items-center justify-center gap-1 rounded-xl border border-[#27272A] bg-[#111114]/78 p-1 backdrop-blur-md"
            >
              {STACK_FILTERS.map((filter) => {
                const isActive = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => handleFilterChange(filter.id)}
                    className={`h-9 rounded-lg px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                      isActive
                        ? 'bg-[#3B82F6] text-white'
                        : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#18181B]'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            {/* Optional Pause / Play Orbit Button */}
            <button
              type="button"
              onClick={togglePause}
              aria-pressed={manualPaused}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#27272A] bg-[#111114]/78 px-4 text-xs font-medium text-[#E4E4E7] backdrop-blur-md hover:border-[#3F3F46] hover:bg-[#18181B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
            >
              {manualPaused ? (
                <>
                  <Play className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                  <span>Play Orbit</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
                  <span>Pause</span>
                </>
              )}
            </button>
          </div>
        </Reveal>

        {/* Center: Nonstop Concentric Circular Orbit Stage */}
        <div className="mt-10 flex items-center justify-center">
          <div
            ref={stageRef}
            className="relative h-[336px] w-[336px] sm:h-[468px] sm:w-[468px] select-none"
          >
            {/* Subtle Ambient Center Glow Tinted to Active Brand */}
            <div
              aria-hidden="true"
              style={{ backgroundColor: activeGlow }}
              className="pointer-events-none absolute inset-[26%] rounded-full opacity-35 blur-3xl transition-colors duration-300"
            />

            {/* Outer Hairline Track (diameter = 84.4% of stage) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[84.4%] w-[84.4%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#27272A]"
            />

            {/* Inner Hairline Track (diameter = 51% of stage) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[51%] w-[51%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#27272A]"
            />

            {/* Center Focal Hub with Active Official Brand Logo */}
            <div
              style={{
                borderColor: `${activeColor}55`,
                boxShadow: `0 0 32px ${activeGlow}`,
              }}
              className="absolute left-1/2 top-1/2 z-10 flex h-24 w-24 sm:h-28 sm:w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border bg-[#09090B]/92 px-2 text-center backdrop-blur-md transition-all duration-300"
            >
              <TechLogo techId={activeTech.id} className="h-7 w-7 sm:h-8 sm:w-8" />
              <span className="mt-1.5 font-display text-[11px] sm:text-xs font-semibold text-[#F4F4F5] leading-tight">
                {activeTech.name}
              </span>
            </div>

            {/* Orbiting Tech Logo Nodes (GPU translate3d, upright natively, playing by default) */}
            {TECH_ORBIT_ITEMS.map((item) => {
              const isSelected = item.id === activeTech.id;
              const isDimmed = activeFilter !== 'all' && item.category !== activeFilter;
              const brandColor = getTechBrandColor(item.id);
              const brandGlow = getTechBrandGlow(item.id);

              return (
                <div
                  key={item.id}
                  ref={(el) => {
                    nodeRefs.current[item.id] = el;
                  }}
                  className="pointer-events-none absolute left-1/2 top-1/2 z-20 -ml-7 -mt-7 sm:-ml-8 sm:-mt-8 h-14 w-14 sm:h-16 sm:w-16 will-change-transform"
                >
                  <button
                    type="button"
                    title={item.name}
                    onClick={() => setActiveTechId(item.id)}
                    onMouseEnter={() => setActiveTechId(item.id)}
                    onFocus={() => setActiveTechId(item.id)}
                    aria-label={`${item.name}, ${item.categoryLabel}`}
                    aria-pressed={isSelected}
                    style={
                      isSelected
                        ? {
                            borderColor: brandColor,
                            boxShadow: `0 0 24px ${brandGlow}`,
                          }
                        : undefined
                    }
                    className={`group pointer-events-auto relative flex h-full w-full items-center justify-center rounded-full border backdrop-blur-md transition-[border-color,background-color,opacity,transform,box-shadow] duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] ${
                      isSelected
                        ? 'bg-[#14141A]/95 scale-112'
                        : 'border-[#27272A] bg-[#111114]/90 hover:border-[#3F3F46] hover:bg-[#18181B]/95'
                    } ${isDimmed ? 'opacity-25 scale-90' : 'opacity-100'}`}
                  >
                    <TechLogo
                      techId={item.id}
                      className="h-6 w-6 sm:h-7 sm:w-7 transition-transform duration-200"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 rounded-md border border-[#27272A] bg-[#09090B]/95 px-2 py-0.5 font-mono text-[10px] font-medium text-[#F4F4F5] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 whitespace-nowrap"
                    >
                      {item.shortLabel}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Below Orbit: Horizontal Explanation Panel (locked min-height prevents layout shift) */}
        <Reveal delayMs={80} className="mt-10 mx-auto max-w-5xl">
          <div
            onPointerMove={updateSpotlightPosition}
            className="spotlight-card rounded-2xl border border-[#27272A] bg-[#111114]/80 p-6 sm:p-8 backdrop-blur-md transition-colors hover:border-[#3F3F46]"
          >
            <div className="relative z-10">
              <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:gap-8 items-start">
                {/* Left Column: Active Technology Summary */}
                <div className="lg:col-span-5">
                  <div className="flex items-center gap-4">
                    <div
                      style={{
                        borderColor: `${activeColor}44`,
                        boxShadow: `0 0 20px ${activeGlow}`,
                      }}
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border bg-[#09090B]/90"
                    >
                      <TechLogo techId={activeTech.id} className="h-6 w-6" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                        <span className="text-[#60A5FA] font-medium">
                          {activeTech.categoryLabel}
                        </span>
                        <span aria-hidden="true" className="text-[#52525B]">
                          ·
                        </span>
                        <span>
                          {activeTech.ring === 'inner' ? 'Core Stack' : 'Platform & Tooling'}
                        </span>
                      </div>

                      <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F4F5] truncate">
                        {activeTech.name}
                      </h3>
                    </div>
                  </div>

                  <p className="mt-4 min-h-[3.5rem] text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
                    {activeTech.brief}
                  </p>
                </div>

                {/* Right Column: Horizontal 2-Up Linked Projects Grid */}
                <div className="lg:col-span-7 lg:border-l lg:border-[#27272A]/80 lg:pl-8">
                  <p className="text-xs font-medium text-[#A1A1AA]">
                    {activeTech.category === 'design-ai'
                      ? 'Where it fits in my workflow'
                      : 'Used in pinned work'}
                  </p>

                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 min-h-[140px] content-start">
                    {linkedProjects.length > 0 ? (
                      linkedProjects.map((project) => (
                        <button
                          key={project.id}
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="group flex items-center justify-between gap-3 rounded-xl border border-[#27272A]/80 bg-[#09090B]/65 px-3.5 py-3 text-left transition-colors hover:border-[#3F3F46] hover:bg-[#18181B]/75 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                        >
                          <div className="min-w-0">
                            <p className="font-display text-sm font-semibold text-[#F4F4F5] group-hover:text-[#60A5FA] transition-colors truncate">
                              {project.title}
                            </p>
                            <p className="mt-0.5 text-xs text-[#A1A1AA] truncate">
                              {project.subtitle}
                            </p>
                          </div>
                          <ArrowUpRight
                            className="h-4 w-4 shrink-0 text-[#71717A] group-hover:text-[#60A5FA] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </button>
                      ))
                    ) : (
                      <div className="sm:col-span-2 rounded-xl border border-[#27272A]/80 bg-[#09090B]/65 p-4">
                        <p className="text-sm leading-relaxed text-[#D4D4D8]">
                          Part of my day-to-day toolkit for wireframing interfaces, exploring
                          layouts, and building faster from first sketch to shipped code.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Horizontal Quick-Pick Index with Real Logos */}
              <div className="mt-6 border-t border-[#27272A]/80 pt-5">
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {TECH_ORBIT_ITEMS.map((item) => {
                    const selected = item.id === activeTech.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveTechId(item.id)}
                        className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                          selected
                            ? 'bg-[#3B82F6]/20 border border-[#3B82F6] text-white'
                            : 'border border-[#27272A] bg-[#09090B]/80 text-[#A1A1AA] hover:border-[#3F3F46] hover:text-[#F4F4F5]'
                        }`}
                      >
                        <TechLogo techId={item.id} className="h-3.5 w-3.5 shrink-0" />
                        <span>{item.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
