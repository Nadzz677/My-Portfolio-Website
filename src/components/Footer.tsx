import { ArrowUpRight, Github, Linkedin } from 'lucide-react';
import { PORTFOLIO_OWNER } from '../data/portfolioData';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#27272A]/80 py-10">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#A1A1AA]">
          <span className="font-display text-sm font-semibold text-[#F4F4F5]">
            {PORTFOLIO_OWNER.brandName}
          </span>
          <span aria-hidden="true" className="text-[#52525B]">
            ·
          </span>
          <span>{PORTFOLIO_OWNER.role}</span>
          <span aria-hidden="true" className="text-[#52525B]">
            ·
          </span>
          <span className="font-mono tabular-nums">© {year}</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#A1A1AA]">
          <a
            href="#work"
            className="hover:text-[#F4F4F5] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-sm"
          >
            Selected Work
          </a>
          <a
            href="#stack"
            className="hover:text-[#F4F4F5] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-sm"
          >
            Tech Stack
          </a>
          <a
            href="#about"
            className="hover:text-[#F4F4F5] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-sm"
          >
            About
          </a>
          <a
            href="#github"
            className="hover:text-[#F4F4F5] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-sm"
          >
            GitHub Activity
          </a>
          <a
            href={PORTFOLIO_OWNER.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#E4E4E7] hover:text-[#60A5FA] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-sm"
          >
            <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>LinkedIn</span>
          </a>
          <a
            href={PORTFOLIO_OWNER.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#F4F4F5] hover:text-[#60A5FA] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-sm"
          >
            <Github className="h-3.5 w-3.5" aria-hidden="true" />
            <span>@{PORTFOLIO_OWNER.handle}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
