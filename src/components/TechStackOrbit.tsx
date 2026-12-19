import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { TECH_CATEGORY_META, TECH_ORBIT_ITEMS } from '../data/portfolioData';
import type {
  ProjectCaseStudy,
  TechOrbitCategory,
  TechOrbitItem,
} from '../types/portfolio';
import { TechLogo } from './TechLogo';
import { updateSpotlightPosition } from '../utils/spotlight';
import { Reveal } from './Reveal';

interface TechStackOrbitProps {
  projects: ProjectCaseStudy[];
  onSelectProject: (project: ProjectCaseStudy) => void;
  paused?: boolean;
  onTogglePause?: () => void;
}

interface PositionedOrbitNode {
  item: TechOrbitItem;
  track: 'inner' | 'middle' | 'outer' | 'focused';
  baseAngleDeg: number;
}

const STACK_FILTERS: { id: TechOrbitCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'database', label: 'Database' },
  { id: 'hosting', label: 'Hosting' },
  { id: 'design-ide', label: 'Design & IDE' },
];

const INNER_DEG_PER_SEC = 16; // Clockwise inner core orbit
const MIDDLE_DEG_PER_SEC = -11; // Counter-clockwise middle ring
const OUTER_DEG_PER_SEC = 8; // Clockwise outer ecosystem ring
const FOCUSED_DEG_PER_SEC = 13; // Smooth single-ring speed for isolated discipline

const PAPER_SURFACE_STYLE =
  'radial-gradient(circle at 34% 26%, #FAF8F3 0%, #F2EFE7 64%, #E6E1D5 100%)';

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

  const isFocusedMode = activeFilter !== 'all';

  const orbitNodes: PositionedOrbitNode[] = useMemo(() => {
    if (activeFilter === 'all') {
      return TECH_ORBIT_ITEMS.map((item) => ({
        item,
        track: item.ring,
        baseAngleDeg: item.angleDeg,
      }));
    }

    const filtered = TECH_ORBIT_ITEMS.filter((item) => item.category === activeFilter);
    const step = filtered.length > 0 ? 360 / filtered.length : 360;
    return filtered.map((item, index) => ({
      item,
      track: 'focused',
      baseAngleDeg: index * step - 90,
    }));
  }, [activeFilter]);

  const activeTech: TechOrbitItem = useMemo(() => {
    const exactMatch = orbitNodes.find((node) => node.item.id === activeTechId)?.item;
    if (exactMatch) return exactMatch;
    return orbitNodes[0]?.item ?? TECH_ORBIT_ITEMS[0];
  }, [activeTechId, orbitNodes]);

  const activeCategoryMeta = TECH_CATEGORY_META[activeTech.category];
  const focusedCategoryMeta =
    activeFilter !== 'all' ? TECH_CATEGORY_META[activeFilter] : activeCategoryMeta;

  const linkedProjects = useMemo(
    () => projects.filter((project) => activeTech.projectIds.includes(project.id)),
    [projects, activeTech],
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const pausedRef = useRef(manualPaused);
  const orbitNodesRef = useRef<PositionedOrbitNode[]>(orbitNodes);
  const radiiRef = useRef({ inner: 116, middle: 181, outer: 244, focused: 197 });
  const anglesRef = useRef({ inner: 0, middle: 0, outer: 0, focused: 0 });
  const positionNodesRef = useRef<() => void>(() => {});

  useEffect(() => {
    pausedRef.current = manualPaused;
  }, [manualPaused]);

  orbitNodesRef.current = orbitNodes;

  // Measure orbital stage and run guaranteed nonstop 60fps delta-time orbit loop
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const updateRadii = () => {
      const size = stageEl.clientWidth || 540;
      radiiRef.current = {
        inner: size * 0.215,
        middle: size * 0.335,
        outer: size * 0.452,
        focused: size * 0.365,
      };
    };

    const positionNodes = () => {
      const {
        inner: innerR,
        middle: middleR,
        outer: outerR,
        focused: focusedR,
      } = radiiRef.current;
      const {
        inner: innerOffset,
        middle: middleOffset,
        outer: outerOffset,
        focused: focusedOffset,
      } = anglesRef.current;

      for (const node of orbitNodesRef.current) {
        const el = nodeRefs.current[node.item.id];
        if (!el) continue;

        let radius = outerR;
        let offset = outerOffset;
        if (node.track === 'inner') {
          radius = innerR;
          offset = innerOffset;
        } else if (node.track === 'middle') {
          radius = middleR;
          offset = middleOffset;
        } else if (node.track === 'focused') {
          radius = focusedR;
          offset = focusedOffset;
        }

        const deg = node.baseAngleDeg + offset;
        const rad = (deg * Math.PI) / 180;
        const x = Math.cos(rad) * radius;
        const y = Math.sin(rad) * radius;
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      }
    };

    positionNodesRef.current = positionNodes;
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
        anglesRef.current.middle = (anglesRef.current.middle + MIDDLE_DEG_PER_SEC * dt) % 360;
        anglesRef.current.outer = (anglesRef.current.outer + OUTER_DEG_PER_SEC * dt) % 360;
        anglesRef.current.focused = (anglesRef.current.focused + FOCUSED_DEG_PER_SEC * dt) % 360;
        positionNodes();
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, []);

  // Synchronously position newly mounted or re-orbited category nodes before paint
  useLayoutEffect(() => {
    positionNodesRef.current();
  }, [orbitNodes]);

  const handleFilterChange = (category: TechOrbitCategory) => {
    setActiveFilter(category);
    if (category !== 'all') {
      anglesRef.current.focused = 0;
      const firstMatch = TECH_ORBIT_ITEMS.find((item) => item.category === category);
      if (firstMatch && activeTech.category !== category) {
        setActiveTechId(firstMatch.id);
      }
    }
  };

  return (
    <section
      id="stack"
      style={{ overflowAnchor: 'none' }}
      className="border-t border-[#27272A]/80 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Centered Header + Centered 6-Discipline Filter & Motion Controls Above the Orbit */}
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-medium text-[#60A5FA]">02. Interactive Stack</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F4F5] [text-wrap:balance]">
              Tech stack in motion
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#A1A1AA]">
              Organized by layer across frontend, backend, mobile CI/CD, databases, hosting, and
              daily tools. Pick a discipline to re-orbit it cleanly, or inspect any badge.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {/* Six-Discipline Category Filters */}
            <div
              role="tablist"
              aria-label="Filter orbiting technologies by engineering layer"
              className="inline-flex flex-wrap items-center justify-center gap-1 rounded-xl border border-[#27272A] bg-[#111114]/82 p-1 backdrop-blur-md"
            >
              {STACK_FILTERS.map((filter) => {
                const isActive = activeFilter === filter.id;
                const categoryMeta =
                  filter.id === 'all' ? null : TECH_CATEGORY_META[filter.id];

                return (
                  <button
                    key={filter.id}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => handleFilterChange(filter.id)}
                    style={
                      isActive && categoryMeta
                        ? {
                            backgroundColor: `${categoryMeta.rimColor}24`,
                            borderColor: categoryMeta.rimColor,
                          }
                        : undefined
                    }
                    className={`h-9 rounded-lg border px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                      isActive
                        ? categoryMeta
                          ? 'text-white'
                          : 'border-[#3B82F6] bg-[#3B82F6] text-white'
                        : 'border-transparent text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#18181B]'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            {/* Pause / Play Orbit Button */}
            <button
              type="button"
              onClick={togglePause}
              aria-pressed={manualPaused}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#27272A] bg-[#111114]/82 px-4 text-xs font-medium text-[#E4E4E7] backdrop-blur-md hover:border-[#3F3F46] hover:bg-[#18181B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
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

        {/* Center: Dynamic 3-Ring / Focused Single-Ring Orbit Stage with Warm Matte Paper Medallions */}
        <div className="mt-10 flex items-center justify-center">
          <div
            ref={stageRef}
            className="relative h-[364px] w-[364px] sm:h-[540px] sm:w-[540px] select-none"
          >
            {/* Subtle Ambient Center Glow Tinted to Active Category Rim */}
            <div
              aria-hidden="true"
              style={{ backgroundColor: activeCategoryMeta.glowColor }}
              className="pointer-events-none absolute inset-[26%] rounded-full opacity-35 blur-3xl transition-colors duration-300"
            />

            {/* Orbital Hairline Tracks: 3 Rings in All View, Single Focal Ring in Category View */}
            {isFocusedMode ? (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 h-[90%] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#27272A]/50"
                />
                <div
                  aria-hidden="true"
                  style={{ borderColor: `${focusedCategoryMeta.rimColor}55` }}
                  className="pointer-events-none absolute left-1/2 top-1/2 h-[73%] w-[73%] -translate-x-1/2 -translate-y-1/2 rounded-full border transition-colors duration-300"
                />
              </>
            ) : (
              <>
                {/* Outer Hairline Track (diameter = 90.4% of stage) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 h-[90.4%] w-[90.4%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#27272A]"
                />
                {/* Middle Hairline Track (diameter = 67% of stage) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 h-[67%] w-[67%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#27272A]/85"
                />
                {/* Inner Hairline Track (diameter = 43% of stage) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 h-[43%] w-[43%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#27272A]"
                />
              </>
            )}

            {/* Center Focal Hub Echoing Active Paper Medallion & Category Rim */}
            <div
              style={{
                borderColor: `${activeCategoryMeta.rimColor}88`,
                boxShadow: `0 0 34px ${activeCategoryMeta.glowColor}`,
              }}
              className="absolute left-1/2 top-1/2 z-10 flex h-24 w-24 sm:h-28 sm:w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 bg-[#09090B]/94 px-2.5 text-center backdrop-blur-md transition-all duration-300"
            >
              <div
                style={{
                  background: PAPER_SURFACE_STYLE,
                  borderColor: activeCategoryMeta.rimColor,
                }}
                className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border-2 shadow-sm"
              >
                <TechLogo
                  techId={activeTech.id}
                  surface="paper"
                  className="h-5 w-5 sm:h-5.5 sm:w-5.5"
                />
              </div>
              <span className="mt-1.5 font-display text-[10px] sm:text-xs font-semibold text-[#F4F4F5] leading-tight line-clamp-1">
                {activeTech.shortLabel}
              </span>
              <span
                style={{ color: activeCategoryMeta.badgeTextColor }}
                className="mt-0.5 text-[9px] sm:text-[10px] font-medium leading-none"
              >
                {activeCategoryMeta.label}
              </span>
            </div>

            {/* Orbiting Warm Matte Paper Medallions with Category-Colored Outer Rims */}
            {orbitNodes.map(({ item }) => {
              const isSelected = item.id === activeTech.id;
              const categoryMeta = TECH_CATEGORY_META[item.category];

              return (
                <div
                  key={item.id}
                  ref={(el) => {
                    nodeRefs.current[item.id] = el;
                  }}
                  className={`pointer-events-none absolute left-1/2 top-1/2 z-20 will-change-transform ${
                    isFocusedMode
                      ? '-ml-6 -mt-6 h-12 w-12 sm:-ml-[30px] sm:-mt-[30px] sm:h-[60px] sm:w-[60px]'
                      : '-ml-[18px] -mt-[18px] h-9 w-9 sm:-ml-6 sm:-mt-6 sm:h-12 sm:w-12'
                  }`}
                >
                  <button
                    type="button"
                    title={`${item.name} (${categoryMeta.label})`}
                    onClick={() => setActiveTechId(item.id)}
                    onMouseEnter={() => setActiveTechId(item.id)}
                    onFocus={() => setActiveTechId(item.id)}
                    aria-label={`${item.name}, ${categoryMeta.label}, ${item.categoryLabel}`}
                    aria-pressed={isSelected}
                    style={{
                      background: PAPER_SURFACE_STYLE,
                      borderColor: categoryMeta.rimColor,
                      boxShadow: isSelected
                        ? `0 0 24px ${categoryMeta.glowColor}, 0 8px 20px rgba(0, 0, 0, 0.55), inset 0 1px 1px rgba(255, 255, 255, 0.95)`
                        : '0 6px 16px rgba(0, 0, 0, 0.48), inset 0 1px 1px rgba(255, 255, 255, 0.9), 0 0 0 1px rgba(9, 9, 11, 0.5)',
                    }}
                    className={`group pointer-events-auto relative flex h-full w-full items-center justify-center rounded-full border-[2.5px] transition-[transform,box-shadow] duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B] ${
                      isSelected ? 'scale-115 z-30' : 'hover:scale-110'
                    }`}
                  >
                    <TechLogo
                      techId={item.id}
                      surface="paper"
                      className={`transition-transform duration-200 ${
                        isFocusedMode
                          ? 'h-5.5 w-5.5 sm:h-7 sm:w-7'
                          : 'h-4 w-4 sm:h-5.5 sm:w-5.5'
                      }`}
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
            className="spotlight-card rounded-2xl border border-[#27272A] bg-[#111114]/82 p-6 sm:p-8 backdrop-blur-md transition-colors hover:border-[#3F3F46]"
          >
            <div className="relative z-10">
              <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:gap-8 items-start">
                {/* Left Column: Active Technology Summary with Warm Paper Badge */}
                <div className="lg:col-span-5">
                  <div className="flex items-center gap-4">
                    <div
                      style={{
                        background: PAPER_SURFACE_STYLE,
                        borderColor: activeCategoryMeta.rimColor,
                        boxShadow: `0 0 22px ${activeCategoryMeta.glowColor}`,
                      }}
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2"
                    >
                      <TechLogo
                        techId={activeTech.id}
                        surface="paper"
                        className="h-6 w-6"
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#A1A1AA]">
                        <span
                          style={{ color: activeCategoryMeta.badgeTextColor }}
                          className="font-medium"
                        >
                          {activeCategoryMeta.label}
                        </span>
                        <span aria-hidden="true" className="text-[#52525B]">
                          ·
                        </span>
                        <span>{activeTech.categoryLabel}</span>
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
                    {activeTech.category === 'design-ide'
                      ? 'Used across these builds'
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
                          Part of my core engineering stack for building responsive interfaces,
                          cross-platform mobile apps, and scalable backend services.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Horizontal Quick-Pick Index Synchronized with Active Filter */}
              <div className="mt-6 border-t border-[#27272A]/80 pt-5">
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {orbitNodes.map(({ item }) => {
                    const selected = item.id === activeTech.id;
                    const categoryMeta = TECH_CATEGORY_META[item.category];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveTechId(item.id)}
                        style={
                          selected
                            ? {
                                borderColor: categoryMeta.rimColor,
                                backgroundColor: `${categoryMeta.rimColor}22`,
                              }
                            : undefined
                        }
                        className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                          selected
                            ? 'text-white'
                            : 'border-[#27272A] bg-[#09090B]/80 text-[#A1A1AA] hover:border-[#3F3F46] hover:text-[#F4F4F5]'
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
