import { useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Printer, X } from 'lucide-react';
import {
  PORTFOLIO_ABOUT,
  PORTFOLIO_OWNER,
  PROJECT_CASE_STUDIES,
} from '../data/portfolioData';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
  onNotify: (message: string) => void;
}

const RESUME_SKILLS = [
  { group: 'Languages', items: 'Rust, TypeScript, JavaScript, SQL, HTML/CSS' },
  { group: 'Frontend & Mobile', items: 'React 19, Svelte 5, Tailwind CSS v4, Tauri v2, Capacitor, Offline PWAs' },
  { group: 'Backend & Runtime', items: 'Axum, Tokio, SQLx, WebAssembly (WASM), TiDB Cloud, Firebase, IndexedDB' },
  { group: 'Design & AI Workflow', items: 'Figma, Google Stitch, Google Antigravity, Vite, Vitest, Git' },
];

export function ResumeModal({ open, onClose, onNotify }: ResumeModalProps) {
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => closeRef.current?.focus(), 20);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const buildPlainText = () => {
    const lines = [
      `${PORTFOLIO_OWNER.brandName} (@${PORTFOLIO_OWNER.handle})`,
      `${PORTFOLIO_OWNER.role} | ${PORTFOLIO_OWNER.location}`,
      `Email: ${PORTFOLIO_OWNER.email}`,
      `GitHub: ${PORTFOLIO_OWNER.githubUrl}`,
      `LinkedIn: ${PORTFOLIO_OWNER.linkedinUrl}`,
      '',
      'SUMMARY',
      PORTFOLIO_ABOUT.story,
      '',
      'SELECTED PINNED PROJECTS',
      ...PROJECT_CASE_STUDIES.flatMap((p) => [
        `${p.title} (${p.timeframe}) | ${p.role}`,
        `Stack: ${p.stack.join(', ')}`,
        `Repo: ${p.githubUrl} | Live: ${p.liveUrl}`,
        `• ${p.summary}`,
        ...p.engineeringHighlights.map((h) => `• ${h}`),
        '',
      ]),
      'TECHNICAL SKILLS',
      ...RESUME_SKILLS.map((s) => `${s.group}: ${s.items}`),
    ];
    return lines.join('\n');
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainText());
      setCopied(true);
      onNotify('Copied plain-text resume to clipboard');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Copy unavailable in this browser');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      onClick={onClose}
      className="animate-backdrop-enter resume-print-root fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6 backdrop-blur-sm print:static print:bg-white print:p-0"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-enter flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#27272A] bg-[#111114] shadow-2xl print:max-h-none print:rounded-none print:border-0 print:bg-white print:shadow-none"
      >
        {/* Modal Actions (hidden on print) */}
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3 border-b border-[#27272A] px-6 py-4">
          <div>
            <h2
              id="resume-modal-title"
              className="font-display text-lg font-semibold text-[#F4F4F5]"
            >
              Resume / CV Preview
            </h2>
            <p className="text-xs text-[#71717A]">
              Compiled directly from verified profile &amp; pinned GitHub work
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopyText()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#09090B] px-3 text-xs font-medium text-[#E4E4E7] hover:border-[#3F3F46] transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy Text'}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#3B82F6] px-3.5 text-xs font-medium text-white hover:bg-[#2563EB] transition-colors cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print / PDF</span>
            </button>

            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Sheet */}
        <div className="resume-sheet flex-1 overflow-y-auto bg-[#F9FAFB] px-7 py-8 text-[#111827] sm:px-10 print:overflow-visible print:bg-white print:px-8 print:py-6">
          <div className="border-b border-[#E5E7EB] pb-5">
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#09090B]">
              {PORTFOLIO_OWNER.brandName}
            </h3>
            <p className="mt-1 text-sm font-medium text-[#2563EB]">
              {PORTFOLIO_OWNER.role}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4B5563] font-mono">
              <a href={`mailto:${PORTFOLIO_OWNER.email}`} className="hover:underline">
                {PORTFOLIO_OWNER.email}
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={PORTFOLIO_OWNER.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 hover:underline"
              >
                github.com/{PORTFOLIO_OWNER.handle}
                <ExternalLink className="h-2.5 w-2.5 print:hidden" aria-hidden="true" />
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={PORTFOLIO_OWNER.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                LinkedIn
              </a>
            </div>
          </div>

          <section className="mt-5">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
              Summary
            </h4>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#1F2937]">
              {PORTFOLIO_ABOUT.story}
            </p>
          </section>

          <section className="mt-6">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
              Selected Pinned Projects
            </h4>
            <div className="mt-3 space-y-4">
              {PROJECT_CASE_STUDIES.map((project) => (
                <div key={project.id} className="break-inside-avoid">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h5 className="font-display text-sm sm:text-base font-semibold text-[#09090B]">
                      {project.title}{' '}
                      <span className="font-sans text-xs font-normal text-[#4B5563]">
                        ({project.role})
                      </span>
                    </h5>
                    <span className="font-mono text-xs text-[#6B7280]">
                      {project.timeframe}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-[#2563EB]">
                    {project.stack.join(' · ')}
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#374151]">
                    {project.engineeringHighlights.slice(0, 2).map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-6">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
              Technical Stack
            </h4>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {RESUME_SKILLS.map((group) => (
                <div key={group.group} className="text-xs leading-relaxed">
                  <span className="font-semibold text-[#111827]">{group.group}:</span>{' '}
                  <span className="text-[#374151]">{group.items}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
