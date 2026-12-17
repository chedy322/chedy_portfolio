import { useState } from 'react';
import { motion } from 'framer-motion';
import { PROFILE, RECOGNITION } from '../../data/resumeData';
import { assetUrl } from '../../utils/assetUrl';

interface ContactSectionProps {
  onNavigate: (selector: string) => void;
}

export function ContactSection({ onNavigate }: ContactSectionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <section
      id="contact"
      className="relative flex min-h-[82vh] flex-col justify-between px-5 pb-12 pt-20 sm:px-8 sm:pt-28 lg:px-12"
    >
      <div className="mx-auto w-full max-w-6xl border-t border-white/[0.08] pt-16 sm:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-70px' }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8E96A4]">
            <span className="text-[#CFA05B]">03</span> / Contact
          </p>

          <h2 className="mt-4 font-serif text-4xl font-normal leading-[1.04] tracking-[-0.02em] text-[#EDEAE4] sm:text-[3.4rem]">
            Open to Backend, AI &amp; Distributed Systems Engineering.
          </h2>

          <p className="mt-5 max-w-xl text-[15px] leading-[1.65] text-[#8E96A4] sm:text-[16px]">
            Available for backend engineering, GraphRAG and LLM platform architecture, and cloud
            DevSecOps opportunities.
          </p>

          {/* Restrained Primary CTA + Hairline Resume Button */}
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href={`mailto:${PROFILE.email}`}
              className="inline-flex items-center gap-2 rounded-[3px] bg-[#EDEAE4] px-5 py-2.5 text-[13px] font-medium tracking-[-0.01em] text-[#080B10] transition-colors duration-200 hover:bg-white"
            >
              <span>{PROFILE.email}</span>
            </a>

            <a
              href={assetUrl('resume.pdf')}
              download="Chadi_Benbououn_Resume.pdf"
              className="inline-flex items-center gap-2 rounded-[3px] border border-white/[0.14] bg-transparent px-5 py-2.5 text-[13px] font-medium text-[#EDEAE4] transition-colors duration-200 hover:border-white/[0.28] hover:bg-white/[0.03]"
            >
              <span>Download Resume (PDF)</span>
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="px-2 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E96A4] transition-colors duration-200 hover:text-[#EDEAE4]"
            >
              {copied ? 'Copied' : 'Copy Address'}
            </button>
          </div>
        </motion.div>

        {/* Clean 3-Column Hairline Directory */}
        <div className="mt-16 grid grid-cols-1 divide-y divide-white/[0.08] border-b border-t border-white/[0.08] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-baseline justify-between py-5 sm:pr-7"
          >
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E96A4]">
                GitHub
              </p>
              <p className="mt-1.5 text-[14px] text-[#EDEAE4] transition-colors group-hover:text-white">
                github.com/chedy322
              </p>
            </div>
            <span
              aria-hidden="true"
              className="text-[12px] text-[#8E96A4] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#EDEAE4]"
            >
              ↗
            </span>
          </a>

          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-baseline justify-between py-5 sm:px-7"
          >
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E96A4]">
                LinkedIn
              </p>
              <p className="mt-1.5 text-[14px] text-[#EDEAE4] transition-colors group-hover:text-white">
                Chadi Benbououn
              </p>
            </div>
            <span
              aria-hidden="true"
              className="text-[12px] text-[#8E96A4] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#EDEAE4]"
            >
              ↗
            </span>
          </a>

          <a
            href={PROFILE.phoneHref}
            className="group flex items-baseline justify-between py-5 sm:pl-7"
          >
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E96A4]">
                Telephone
              </p>
              <p className="mt-1.5 text-[14px] text-[#EDEAE4] transition-colors group-hover:text-white">
                {PROFILE.phone}
              </p>
            </div>
            <span
              aria-hidden="true"
              className="text-[12px] text-[#8E96A4] transition-colors group-hover:text-[#EDEAE4]"
            >
              →
            </span>
          </a>
        </div>
      </div>

      {/* Minimal Architectural Footer */}
      <footer className="mx-auto mt-16 flex w-full max-w-6xl flex-col items-start justify-between gap-4 pt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E96A4] sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <span>{PROFILE.name}</span>
          <span className="text-white/20">/</span>
          <span>{PROFILE.location}</span>
          <span className="text-white/20">/</span>
          <span>{RECOGNITION.languages.slice(0, 2).join(' · ')}</span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('#hero')}
          className="transition-colors duration-200 hover:text-[#EDEAE4]"
        >
          Back to top ↑
        </button>
      </footer>
    </section>
  );
}
