import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Cloud,
  Code2,
  Compass,
  Database,
  FileText,
  FlaskConical,
  PenTool,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { DEVELOPMENT_PHASES, PORTFOLIO_ABOUT } from '../data/portfolioData';
import type { DevelopmentPhaseIconId } from '../types/portfolio';
import { updateSpotlightPosition } from '../utils/spotlight';
import { Reveal } from './Reveal';

interface AboutSectionProps {
  onOpenResume: (triggerEl?: HTMLElement | null) => void;
}

const PHASE_ICONS: Record<DevelopmentPhaseIconId, typeof Compass> = {
  planning: Compass,
  design: PenTool,
  database: Database,
  hosting: Cloud,
  confirmation: CheckCircle2,
  develop: Code2,
  testing: FlaskConical,
  security: ShieldCheck,
  iteration: RefreshCw,
};

export function AboutSection({ onOpenResume }: AboutSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const pillarRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const activePhase = DEVELOPMENT_PHASES[activeIndex] ?? DEVELOPMENT_PHASES[0];
  const ActiveIcon = PHASE_ICONS[activePhase.icon];

  const selectPhase = (nextIndex: number, focusButton = false) => {
    const wrapped = (nextIndex + DEVELOPMENT_PHASES.length) % DEVELOPMENT_PHASES.length;
    setActiveIndex(wrapped);
    if (focusButton) {
      pillarRefs.current[wrapped]?.focus();
    }
  };

  return (
    <section
      id="about"
      style={{ overflowAnchor: 'none' }}
      className="border-t border-[#27272A]/80 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Top Band: Personal Briefing Split */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-start">
          <Reveal className="lg:col-span-7">
            <div>
              <p className="text-xs font-medium text-[#60A5FA]">03. About &amp; Process</p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F4F5]">
                {PORTFOLIO_ABOUT.headline}
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#D4D4D8]">
                {PORTFOLIO_ABOUT.story}
              </p>
              <p className="mt-3.5 text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
                {PORTFOLIO_ABOUT.secondaryStory}
              </p>

              <p className="mt-5 text-xs font-medium text-[#D4D4D8]">
                {PORTFOLIO_ABOUT.availability}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={(e) => onOpenResume(e.currentTarget)}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#27272A] bg-[#111114]/78 px-4 text-xs font-medium text-[#F4F4F5] backdrop-blur-md hover:border-[#3F3F46] hover:bg-[#18181B] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                >
                  <FileText className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                  <span>Preview &amp; Print CV</span>
                </button>

                <a
                  href="#collaborate"
                  className="inline-flex h-10 items-center gap-1.5 px-2 text-xs font-medium text-[#60A5FA] hover:text-[#93C5FD] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Get in touch</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </Reveal>

          {/* Right Guiding Principles */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-3.5">
            {PORTFOLIO_ABOUT.principles.map((item, idx) => (
              <Reveal key={item.label} delayMs={idx * 65}>
                <div
                  onPointerMove={updateSpotlightPosition}
                  className="spotlight-card rounded-2xl border border-[#27272A] bg-[#111114]/78 p-5 backdrop-blur-md transition-colors hover:border-[#3F3F46]"
                >
                  <div className="relative z-10 flex items-start gap-3.5">
                    <span className="font-mono text-xs font-medium tabular-nums text-[#60A5FA] mt-0.5">
                      0{idx + 1}.
                    </span>
                    <div>
                      <h3 className="font-display text-sm sm:text-base font-semibold text-[#F4F4F5]">
                        {item.label}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#A1A1AA]">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Middle & Bottom Band: 9 Interactive Colorful Vertical Pillars + Synchronized Inspector */}
        <Reveal delayMs={100} className="mt-14 sm:mt-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#F4F4F5]">
                Full-stack engineering lifecycle
              </h3>
              <p className="mt-1.5 text-sm text-[#A1A1AA]">
                Nine technical pillars I follow to design, architect, secure, and ship reliable
                software. Click any pillar to inspect its deliverable, tools, and outcome.
              </p>
            </div>
            <p className="font-mono text-xs tabular-nums text-[#71717A] whitespace-nowrap shrink-0">
              Step {activePhase.stepNumber} / 0{DEVELOPMENT_PHASES.length}
            </p>
          </div>

          {/* 9 Colorful Vertical Pillars Colonnade */}
          <div
            role="tablist"
            aria-label="Nine full-stack development phases"
            className="mt-7 grid grid-cols-3 gap-2.5 sm:gap-3 lg:grid-cols-9"
          >
            {DEVELOPMENT_PHASES.map((phase, idx) => {
              const Icon = PHASE_ICONS[phase.icon];
              const isActive = idx === activeIndex;

              return (
                <button
                  key={phase.id}
                  ref={(el) => {
                    pillarRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`phase-tab-${phase.id}`}
                  aria-selected={isActive}
                  aria-controls={`phase-panel-${phase.id}`}
                  onClick={() => selectPhase(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight') {
                      e.preventDefault();
                      selectPhase(idx + 1, true);
                    } else if (e.key === 'ArrowLeft') {
                      e.preventDefault();
                      selectPhase(idx - 1, true);
                    } else if (e.key === 'Home') {
                      e.preventDefault();
                      selectPhase(0, true);
                    } else if (e.key === 'End') {
                      e.preventDefault();
                      selectPhase(DEVELOPMENT_PHASES.length - 1, true);
                    }
                  }}
                  style={{
                    borderColor: isActive ? phase.accentColor : undefined,
                    boxShadow: isActive ? `0 12px 32px -12px ${phase.glowColor}` : undefined,
                    backgroundImage: isActive
                      ? `linear-gradient(180deg, ${phase.glowColor} 0%, rgba(17, 17, 20, 0.9) 58%, rgba(17, 17, 20, 0.95) 100%)`
                      : `linear-gradient(180deg, ${phase.accentColor}16 0%, rgba(17, 17, 20, 0.78) 42%, rgba(17, 17, 20, 0.82) 100%)`,
                  }}
                  className={`group relative flex min-h-[104px] lg:min-h-[168px] flex-col items-center justify-between overflow-hidden rounded-2xl border px-2.5 py-4 text-center backdrop-blur-md transition-[transform,border-color,box-shadow,background-color] duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] ${
                    isActive
                      ? '-translate-y-1.5'
                      : 'border-[#27272A] hover:-translate-y-0.5 hover:border-[#3F3F46]'
                  }`}
                >
                  {/* Luminous Top Spectrum Cap */}
                  <span
                    aria-hidden="true"
                    style={{
                      backgroundColor: phase.accentColor,
                      opacity: isActive ? 1 : 0.72,
                    }}
                    className="pointer-events-none absolute inset-x-0 top-0 h-1.5 transition-opacity duration-200 group-hover:opacity-100"
                  />

                  {/* Phase Step Number */}
                  <span
                    style={{ color: phase.accentColor }}
                    className="font-mono text-[11px] font-medium tabular-nums"
                  >
                    {phase.stepNumber}
                  </span>

                  {/* Tinted Pillar Icon */}
                  <div
                    style={{
                      borderColor: `${phase.accentColor}${isActive ? '70' : '38'}`,
                      backgroundColor: `${phase.accentColor}${isActive ? '22' : '12'}`,
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105"
                  >
                    <Icon
                      style={{ color: phase.accentColor }}
                      className="h-4.5 w-4.5"
                      aria-hidden="true"
                    />
                  </div>

                  {/* Phase Label */}
                  <span
                    className={`font-display text-xs font-semibold leading-tight tracking-tight transition-colors ${
                      isActive ? 'text-white' : 'text-[#D4D4D8] group-hover:text-white'
                    }`}
                  >
                    {phase.shortTitle}
                  </span>

                  {/* Bottom Subtle Color Foot Indicator */}
                  <span
                    aria-hidden="true"
                    style={{
                      backgroundColor: phase.accentColor,
                      opacity: isActive ? 0.95 : 0,
                    }}
                    className="hidden lg:block h-1 w-6 rounded-full transition-opacity duration-200"
                  />
                </button>
              );
            })}
          </div>

          {/* Synchronized Phase Architectural Inspector (stabilized height prevents scroll jump) */}
          <div
            role="tabpanel"
            id={`phase-panel-${activePhase.id}`}
            aria-labelledby={`phase-tab-${activePhase.id}`}
            onPointerMove={updateSpotlightPosition}
            style={{
              borderColor: `${activePhase.accentColor}45`,
            }}
            className="spotlight-card mt-5 min-h-[268px] rounded-2xl border bg-[#111114]/82 p-6 sm:p-8 backdrop-blur-md transition-colors duration-200"
          >
            <div key={activePhase.id} className="relative z-10 animate-panel-fade">
              {/* Inspector Header + Prev/Next Stepper */}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    style={{
                      borderColor: `${activePhase.accentColor}55`,
                      backgroundColor: `${activePhase.accentColor}1A`,
                      boxShadow: `0 0 24px ${activePhase.glowColor}`,
                    }}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border"
                  >
                    <ActiveIcon
                      style={{ color: activePhase.accentColor }}
                      className="h-5 w-5"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                      <span
                        style={{ color: activePhase.accentColor }}
                        className="font-mono font-medium tabular-nums"
                      >
                        Phase {activePhase.stepNumber} of 0{DEVELOPMENT_PHASES.length}
                      </span>
                      <span aria-hidden="true" className="text-[#52525B]">
                        ·
                      </span>
                      <span>Full-Stack Architecture</span>
                    </div>
                    <h4 className="mt-1 font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#F4F4F5]">
                      {activePhase.title}
                    </h4>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => selectPhase(activeIndex - 1)}
                    aria-label="Previous engineering phase"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#09090B]/85 px-3 text-xs font-medium text-[#D4D4D8] hover:border-[#3F3F46] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => selectPhase(activeIndex + 1)}
                    aria-label="Next engineering phase"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#09090B]/85 px-3 text-xs font-medium text-[#D4D4D8] hover:border-[#3F3F46] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                  >
                    <span>Next</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Phase Narrative */}
              <p className="mt-4 max-w-3xl text-sm sm:text-base leading-relaxed text-[#D4D4D8]">
                {activePhase.summary}
              </p>

              {/* 3-Column Technical Breakdown: Deliverable, Real Tools Used, Architectural Outcome */}
              <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#27272A]/80 pt-6 md:grid-cols-3">
                <div>
                  <p className="text-xs font-medium text-[#A1A1AA]">Key Deliverable</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#F4F4F5]">
                    {activePhase.deliverable}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-[#A1A1AA]">Real Tools Used</p>
                  <p
                    style={{ color: activePhase.accentColor }}
                    className="mt-1.5 font-mono text-xs sm:text-[13px] leading-relaxed"
                  >
                    {activePhase.tools.join(' · ')}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-[#A1A1AA]">Architectural Outcome</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#F4F4F5]">
                    {activePhase.outcome}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
