import { useEffect, useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { PORTFOLIO_OWNER } from '../data/portfolioData';

const NAV_LINKS = [
  { label: 'Work', href: '#work', id: 'work' },
  { label: 'Stack', href: '#stack', id: 'stack' },
  { label: 'About', href: '#about', id: 'about' },
  { label: 'GitHub', href: '#github', id: 'github' },
];

interface NavbarProps {
  onOpenCommandPalette: (triggerEl?: HTMLElement | null) => void;
}

export function Navbar({ onOpenCommandPalette }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('');
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const updateScrollMetrics = () => {
      rafId = 0;
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setScrollProgress(progress);

      if (scrollTop < 180) {
        setActiveId('');
        return;
      }

      const probe = scrollTop + window.innerHeight * 0.3;
      const collaborateEl = document.getElementById('collaborate');
      if (collaborateEl && collaborateEl.offsetTop <= probe) {
        setActiveId('');
        return;
      }

      let current = '';
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el && el.offsetTop <= probe) {
          current = link.id;
        }
      }
      setActiveId(current);
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollMetrics);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
      scheduleUpdate();
    };

    updateScrollMetrics();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="print:hidden sticky top-0 z-40 border-b border-[#27272A]/80 bg-[#09090B]/75 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-5 sm:px-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-lg font-semibold tracking-tight text-[#F4F4F5] hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-sm"
        >
          {PORTFOLIO_OWNER.brandName}
        </a>

        {/* Zone 2: 4 concise single-line navigation links with scroll-spy underline */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A1A1AA]"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.href);
                }}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:bg-[#3B82F6] after:transition-transform after:duration-200 after:origin-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-sm ${
                  isActive
                    ? 'text-[#F4F4F5] after:scale-x-100'
                    : 'text-[#A1A1AA] hover:text-[#F4F4F5] after:scale-x-0 hover:after:scale-x-100'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Quick Jump Trigger + Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={(e) => onOpenCommandPalette(e.currentTarget)}
            aria-label="Open quick jump menu (Command K)"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#27272A] bg-[#111114]/80 px-2.5 text-xs font-medium text-[#A1A1AA] hover:border-[#3F3F46] hover:text-[#F4F4F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <kbd className="hidden lg:inline font-mono text-[10px] text-[#71717A]">⌘K</kbd>
          </button>

          <a
            href="#collaborate"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#collaborate');
            }}
            className="hidden sm:inline-flex h-9 items-center justify-center rounded-lg bg-[#3B82F6] px-4 text-sm font-medium text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B]"
          >
            Collaborate
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#27272A] text-[#F4F4F5] hover:bg-[#18181B] transition-colors md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Subtle Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-[1.5px] overflow-hidden"
      >
        <div
          style={{
            transform: `scaleX(${scrollProgress.toFixed(4)})`,
            transformOrigin: 'left center',
          }}
          className="h-full w-full bg-gradient-to-r from-[#3B82F6] via-[#60A5FA] to-[#93C5FD]"
        />
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#27272A] bg-[#09090B]/95 px-5 py-4 backdrop-blur-md md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.href);
                  }}
                  className={`flex h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#18181B] text-[#60A5FA]'
                      : 'text-[#A1A1AA] hover:bg-[#111114] hover:text-[#F4F4F5]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href="#collaborate"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#collaborate');
              }}
              className="mt-2 inline-flex h-11 items-center justify-center rounded-lg bg-[#3B82F6] px-4 text-sm font-medium text-white hover:bg-[#2563EB] transition-colors"
            >
              Collaborate
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
