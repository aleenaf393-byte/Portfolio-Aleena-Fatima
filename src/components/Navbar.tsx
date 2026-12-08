import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface NavbarProps {
  onNavigateSection: (sectionId: string) => void;
}

const NAV_LINKS = [
  { label: 'Depot', target: 'section-depot' },
  { label: 'Capabilities', target: 'section-skills' },
  { label: 'Projects', target: 'section-projects' },
  { label: 'Experience', target: 'section-experience' },
  { label: 'Contact', target: 'section-contact' },
];

export default function Navbar({ onNavigateSection }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (target: string) => {
    setMobileOpen(false);
    onNavigateSection(target);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#D8C3A5]/15 bg-[#18050E]/95">
      <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#section-depot"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('section-depot');
          }}
          className="font-display text-xl font-bold tracking-tight text-[#F7F3EC] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8C3A5]"
        >
          Aleena Fatima
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <a
              key={link.target}
              href={`#${link.target}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(link.target);
              }}
              className="text-sm font-medium text-[#D8C3A5] hover:text-[#F7F3EC] transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8C3A5]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('section-contact')}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#D8C3A5] px-4 py-2 text-xs font-semibold text-[#240714] hover:bg-[#F7F3EC] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F3EC]"
          >
            Start a Project
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden items-center justify-center rounded-lg border border-[#D8C3A5]/25 p-2 text-[#F7F3EC] hover:bg-[#4A102A] transition-colors cursor-pointer min-h-[40px] min-w-[40px]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#D8C3A5]/15 bg-[#1C0610] px-6 py-4">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.target}
                href={`#${link.target}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.target);
                }}
                className="py-2 text-sm font-medium text-[#F7F3EC] hover:text-[#D8C3A5] border-b border-[#D8C3A5]/10"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => handleLinkClick('section-contact')}
              className="mt-2 w-full rounded-lg bg-[#D8C3A5] px-4 py-2.5 text-sm font-semibold text-[#240714] cursor-pointer"
            >
              Start a Project
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
