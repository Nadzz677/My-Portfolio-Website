import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Linkedin,
  Mail,
} from 'lucide-react';
import { PORTFOLIO_OWNER } from '../data/portfolioData';
import { updateSpotlightPosition } from '../utils/spotlight';
import { Reveal } from './Reveal';

interface CollaborationSectionProps {
  onNotify: (message: string) => void;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to textarea copy below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function CollaborationSection({ onNotify }: CollaborationSectionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    const success = await copyTextToClipboard(PORTFOLIO_OWNER.email);
    if (success) {
      setCopied(true);
      onNotify(`Copied ${PORTFOLIO_OWNER.email} to clipboard`);
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      onNotify(`Email: ${PORTFOLIO_OWNER.email}`);
    }
  };

  return (
    <section id="collaborate" className="border-t border-[#27272A]/80 py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#60A5FA]">05. Collaborate</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F4F5]">
              Let&apos;s build something together
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
              Open to full-stack web builds, Rust/WASM tools, mobile apps, and open-source
              collaborations. Reach me directly through any channel below.
            </p>
          </div>
        </Reveal>

        {/* Sleek 3-Column Direct Contact Hub (Zero Fake Form) */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* Card 1: Email with Copy + Mailto */}
          <Reveal delayMs={40}>
            <div
              onPointerMove={updateSpotlightPosition}
              className="spotlight-card flex h-full flex-col justify-between rounded-2xl border border-[#27272A] bg-[#111114]/78 p-6 backdrop-blur-md transition-all duration-200 hover:border-[#3F3F46] hover:-translate-y-0.5"
            >
              <div className="relative z-10">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#27272A] bg-[#09090B]/90">
                  <Mail className="h-5 w-5 text-[#60A5FA]" aria-hidden="true" />
                </div>

                <h3 className="mt-5 font-display text-lg font-semibold text-[#F4F4F5]">
                  Email
                </h3>
                <p className="mt-1.5 font-mono text-xs sm:text-sm text-[#A1A1AA] truncate">
                  {PORTFOLIO_OWNER.email}
                </p>
              </div>

              <div className="relative z-10 mt-7 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#3B82F6] px-4 text-xs font-medium text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>

                <a
                  href={`mailto:${PORTFOLIO_OWNER.email}`}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[#27272A] bg-[#09090B]/85 px-3.5 text-xs font-medium text-[#E4E4E7] hover:border-[#3F3F46] hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                >
                  <span>Open</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </Reveal>

          {/* Card 2: GitHub */}
          <Reveal delayMs={100}>
            <a
              href={PORTFOLIO_OWNER.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onPointerMove={updateSpotlightPosition}
              className="spotlight-card group flex h-full flex-col justify-between rounded-2xl border border-[#27272A] bg-[#111114]/78 p-6 backdrop-blur-md transition-all duration-200 hover:border-[#3F3F46] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
            >
              <div className="relative z-10">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#27272A] bg-[#09090B]/90">
                  <Github className="h-5 w-5 text-[#F4F4F5]" aria-hidden="true" />
                </div>

                <h3 className="mt-5 font-display text-lg font-semibold text-[#F4F4F5] group-hover:text-white transition-colors">
                  GitHub
                </h3>
                <p className="mt-1.5 font-mono text-xs sm:text-sm text-[#A1A1AA]">
                  @{PORTFOLIO_OWNER.handle}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-[#71717A]">
                  Browse source code, open issues, or collaborate on repositories.
                </p>
              </div>

              <span className="relative z-10 mt-7 inline-flex items-center gap-1.5 text-xs font-medium text-[#60A5FA] group-hover:text-[#93C5FD] transition-colors">
                <span>Visit GitHub Profile</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </span>
            </a>
          </Reveal>

          {/* Card 3: LinkedIn */}
          <Reveal delayMs={160}>
            <a
              href={PORTFOLIO_OWNER.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              onPointerMove={updateSpotlightPosition}
              className="spotlight-card group flex h-full flex-col justify-between rounded-2xl border border-[#27272A] bg-[#111114]/78 p-6 backdrop-blur-md transition-all duration-200 hover:border-[#3F3F46] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
            >
              <div className="relative z-10">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#27272A] bg-[#09090B]/90">
                  <Linkedin className="h-5 w-5 text-[#60A5FA]" aria-hidden="true" />
                </div>

                <h3 className="mt-5 font-display text-lg font-semibold text-[#F4F4F5] group-hover:text-white transition-colors">
                  LinkedIn
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-[#A1A1AA]">
                  {PORTFOLIO_OWNER.brandName}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-[#71717A]">
                  Connect for internships, project partnerships, or quick intros.
                </p>
              </div>

              <span className="relative z-10 mt-7 inline-flex items-center gap-1.5 text-xs font-medium text-[#60A5FA] group-hover:text-[#93C5FD] transition-colors">
                <span>Connect on LinkedIn</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </span>
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
