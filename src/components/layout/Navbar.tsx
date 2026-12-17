import type { SectionId } from '../../types/portfolio';
import { assetUrl } from '../../utils/assetUrl';

interface NavbarProps {
  activeSection: SectionId;
  onNavigate: (selector: string) => void;
}

const NAV_ITEMS: { id: SectionId; label: string; href: string }[] = [
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export function Navbar({ activeSection, onNavigate }: NavbarProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-[#080B10]/[0.78] backdrop-blur-md">
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8 sm:py-5 lg:px-12"
      >
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('#hero');
          }}
          className="whitespace-nowrap text-[13px] font-medium tracking-[-0.01em] text-[#EDEAE4] transition-opacity duration-200 hover:opacity-75 sm:text-[14px]"
        >
          Chadi<span className="hidden min-[430px]:inline"> Benbououn</span>
        </a>

        <div className="flex items-center gap-3.5 sm:gap-8">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.href);
                }}
                className={`relative whitespace-nowrap py-1 text-[12px] transition-colors duration-200 sm:text-[13px] ${
                  isActive ? 'text-[#EDEAE4]' : 'text-[#8E96A4] hover:text-[#EDEAE4]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-px bg-[#CFA05B]/75"
                  />
                )}
              </a>
            );
          })}

          <a
            href={assetUrl('resume.pdf')}
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap py-1 text-[12px] text-[#8E96A4] transition-colors duration-200 hover:text-[#EDEAE4] sm:text-[13px]"
          >
            Resume
          </a>
        </div>
      </nav>
    </header>
  );
}
