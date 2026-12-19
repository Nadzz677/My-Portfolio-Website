import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Copy,
  FileText,
  Github,
  Layers,
  Linkedin,
  Pause,
  Play,
  Search,
} from 'lucide-react';
import { PORTFOLIO_OWNER, PROJECT_CASE_STUDIES } from '../data/portfolioData';
import type { ProjectCaseStudy } from '../types/portfolio';
import { trapDialogFocus } from '../utils/focusTrap';

interface CommandItem {
  id: string;
  group: string;
  label: string;
  hint?: string;
  href?: string;
  icon: typeof ArrowRight;
  action?: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  orbitPaused: boolean;
  onClose: () => void;
  onSelectProject: (project: ProjectCaseStudy) => void;
  onOpenResume: () => void;
  onCopyEmail: () => void;
  onToggleOrbit: () => void;
}

export function CommandPalette({
  open,
  orbitPaused,
  onClose,
  onSelectProject,
  onOpenResume,
  onCopyEmail,
  onToggleOrbit,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const items: CommandItem[] = useMemo(() => {
    const scrollTo = (id: string) => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    };

    return [
      ...PROJECT_CASE_STUDIES.map((project) => ({
        id: `project-${project.id}`,
        group: 'Pinned Projects',
        label: project.title,
        hint: project.categoryLabel,
        icon: Layers,
        action: () => onSelectProject(project),
      })),
      {
        id: 'nav-work',
        group: 'Navigate',
        label: 'Jump to Pinned Work',
        hint: '#work',
        icon: ArrowRight,
        action: () => scrollTo('work'),
      },
      {
        id: 'nav-stack',
        group: 'Navigate',
        label: 'Jump to Tech Stack Orbit',
        hint: '#stack',
        icon: ArrowRight,
        action: () => scrollTo('stack'),
      },
      {
        id: 'nav-about',
        group: 'Navigate',
        label: 'Jump to About & Process',
        hint: '#about',
        icon: ArrowRight,
        action: () => scrollTo('about'),
      },
      {
        id: 'nav-github',
        group: 'Navigate',
        label: 'Jump to GitHub Activity',
        hint: '#github',
        icon: ArrowRight,
        action: () => scrollTo('github'),
      },
      {
        id: 'action-resume',
        group: 'Actions',
        label: 'Preview & Print Resume / CV',
        hint: 'PDF',
        icon: FileText,
        action: () => onOpenResume(),
      },
      {
        id: 'action-email',
        group: 'Actions',
        label: 'Copy Email Address',
        hint: PORTFOLIO_OWNER.email,
        icon: Copy,
        action: () => onCopyEmail(),
      },
      {
        id: 'action-orbit',
        group: 'Actions',
        label: orbitPaused ? 'Resume Tech Stack Orbit' : 'Pause Tech Stack Orbit',
        hint: 'Motion',
        icon: orbitPaused ? Play : Pause,
        action: () => onToggleOrbit(),
      },
      {
        id: 'link-github',
        group: 'External',
        label: `Open GitHub (@${PORTFOLIO_OWNER.handle})`,
        href: PORTFOLIO_OWNER.githubUrl,
        icon: Github,
      },
      {
        id: 'link-linkedin',
        group: 'External',
        label: 'Open LinkedIn Profile',
        href: PORTFOLIO_OWNER.linkedinUrl,
        icon: Linkedin,
      },
    ];
  }, [onSelectProject, onOpenResume, onCopyEmail, onToggleOrbit, orbitPaused]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.hint ?? '').toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => inputRef.current?.focus(), 15);

    const handleWindowKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      trapDialogFocus(e, dialogRef.current);
    };

    window.addEventListener('keydown', handleWindowKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleWindowKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const runItem = (item?: CommandItem) => {
    if (!item) return;
    if (item.href) {
      const link = document.createElement('a');
      link.href = item.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();
      onClose();
      return;
    }
    onClose();
    item.action?.();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick jump command menu"
      onClick={onClose}
      className="print:hidden animate-backdrop-enter fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-[12vh] backdrop-blur-sm"
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex((i) =>
              filtered.length ? (i - 1 + filtered.length) % filtered.length : 0,
            );
          } else if (e.key === 'Enter') {
            e.preventDefault();
            runItem(filtered[activeIndex]);
          }
        }}
        className="animate-modal-enter w-full max-w-xl overflow-hidden rounded-2xl border border-[#27272A] bg-[#111114] shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-[#27272A] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[#71717A]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a project, section, resume, or action..."
            className="w-full bg-transparent text-sm text-[#F4F4F5] placeholder:text-[#71717A] focus:outline-none"
          />
          <kbd className="rounded border border-[#27272A] bg-[#09090B] px-1.5 py-0.5 font-mono text-[10px] text-[#71717A]">
            ESC
          </kbd>
        </div>

        <ul className="max-h-[340px] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <li className="px-3 py-8 text-center text-sm text-[#71717A]">
              No matching commands found.
            </li>
          ) : (
            filtered.map((item, index) => {
              const Icon = item.icon;
              const isSelected = index === activeIndex;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => runItem(item)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#1E293B]/65 text-white'
                        : 'text-[#D4D4D8] hover:bg-[#18181B]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isSelected ? 'text-[#60A5FA]' : 'text-[#71717A]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate font-medium">{item.label}</span>
                    </span>
                    {item.hint && (
                      <span className="shrink-0 font-mono text-[11px] text-[#71717A]">
                        {item.hint}
                      </span>
                    )}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
