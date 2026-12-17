import { motion } from 'framer-motion';
import { PROFILE } from '../../data/resumeData';

interface HeroSectionProps {
  onNavigate: (selector: string) => void;
}

export function HeroSection({ onNavigate }: HeroSectionProps) {
  return (
    <section
      id="hero"
      className="relative flex min-h-screen flex-col justify-center px-5 pb-16 pt-28 sm:px-8 lg:px-12"
    >
      <div className="mx-auto w-full max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-[465px]"
        >
          {/* Layer 1: Understated plain-text uppercase eyebrow */}
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8E96A4]">
            {PROFILE.role} <span className="mx-2 text-[#CFA05B]/80">/</span> {PROFILE.location}
          </p>

          {/* Layer 2: Large editorial display name */}
          <h1 className="mt-4 font-serif text-[3.45rem] font-normal leading-[0.96] tracking-[-0.02em] text-[#EDEAE4] sm:text-[4.65rem] lg:text-[5.25rem]">
            {PROFILE.name}
          </h1>

          {/* Layer 3: Crisp 2-line architectural value proposition */}
          <p className="mt-6 max-w-[430px] text-[15px] leading-[1.65] text-[#8E96A4] sm:text-[16px]">
            Architecting cloud-native GraphRAG retrieval systems, event-driven backend APIs, and
            automated DevSecOps infrastructure.
          </p>

          {/* Single high-contrast minimal primary CTA + quiet external links */}
          <div className="mt-9 flex flex-wrap items-center gap-7">
            <button
              type="button"
              onClick={() => onNavigate('#projects')}
              className="group inline-flex items-center gap-2.5 rounded-[3px] bg-[#EDEAE4] px-5 py-2.5 text-[13px] font-medium tracking-[-0.01em] text-[#080B10] transition-colors duration-200 hover:bg-white"
            >
              <span>Selected Systems</span>
              <span
                aria-hidden="true"
                className="text-[12px] transition-transform duration-200 group-hover:translate-x-0.5"
              >
                →
              </span>
            </button>

            <div className="flex items-center gap-5 text-[13px] text-[#8E96A4]">
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors duration-200 hover:text-[#EDEAE4]"
              >
                GitHub{' '}
                <span aria-hidden="true" className="text-[11px] opacity-60">
                  ↗
                </span>
              </a>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors duration-200 hover:text-[#EDEAE4]"
              >
                LinkedIn{' '}
                <span aria-hidden="true" className="text-[11px] opacity-60">
                  ↗
                </span>
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
