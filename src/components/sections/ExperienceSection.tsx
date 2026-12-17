import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SKILL_DOMAINS, TIMELINE_ENTRIES } from '../../data/resumeData';

gsap.registerPlugin(ScrollTrigger);

export function ExperienceSection() {
  const timelineWrapRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = timelineWrapRef.current;
    const beam = beamRef.current;
    if (!wrap || !beam) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        beam,
        { scaleY: 0.04 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 75%',
            end: 'bottom 60%',
            scrub: 0.4,
          },
        }
      );
    }, wrap);

    return () => ctx.revert();
  }, []);

  return (
    <section id="experience" className="relative px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
      <div className="mx-auto max-w-6xl border-t border-white/[0.08] pt-16 sm:pt-24">
        {/* Two-column editorial header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55 }}
          className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-8"
        >
          <div className="lg:col-span-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8E96A4]">
              <span className="text-[#CFA05B]">01</span> / Experience &amp; Stack
            </p>
          </div>
          <div className="lg:col-span-8">
            <h2 className="font-serif text-3xl font-normal leading-[1.08] tracking-[-0.02em] text-[#EDEAE4] sm:text-[2.65rem]">
              Production Systems &amp; Engineering Trajectory
            </h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-[1.65] text-[#8E96A4]">
              Hands-on backend and AI architecture across enterprise banking and startup teams,
              grounded in distributed event pipelines, secure APIs, and automated cloud workflows.
            </p>
          </div>
        </motion.div>

        {/* Hairline Vertical Timeline */}
        <div ref={timelineWrapRef} className="relative mt-14 pl-5 sm:mt-16 sm:pl-9">
          {/* Base 1px hairline spine */}
          <div
            className="absolute bottom-2 left-[3px] top-2 w-px bg-white/[0.08] sm:left-[7px]"
            aria-hidden="true"
          />
          {/* GSAP scroll-scrubbed 1px progress hairline */}
          <div
            ref={beamRef}
            className="absolute bottom-2 left-[3px] top-2 w-px origin-top bg-gradient-to-b from-[#CFA05B] via-[#689CA0] to-[#689CA0]/30 sm:left-[7px]"
            aria-hidden="true"
          />

          <div className="space-y-6">
            {TIMELINE_ENTRIES.map((item, idx) => {
              const isEducation = item.kind === 'education';
              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-70px' }}
                  transition={{ duration: 0.5, delay: idx * 0.06 }}
                  className="relative"
                >
                  {/* Minimal 5px architectural spine marker */}
                  <span
                    className={`absolute -left-[19px] top-8 h-[5px] w-[5px] rounded-full sm:-left-[31px] ${
                      isEducation ? 'bg-[#689CA0]' : 'bg-[#CFA05B]'
                    }`}
                    aria-hidden="true"
                  />

                  <div className="rounded-[3px] border border-white/[0.08] bg-[#0B0F15]/[0.82] p-6 transition-colors duration-300 hover:border-white/[0.15] sm:p-8">
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:gap-8">
                      {/* Left metadata column */}
                      <div className="md:col-span-3">
                        <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#EDEAE4]/85">
                          {item.period}
                        </p>
                        <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.15em] text-[#8E96A4]">
                          {item.location}
                        </p>
                        {item.badge && (
                          <p className="mt-3 border-l border-[#CFA05B]/60 pl-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#8E96A4]">
                            {item.badge}
                          </p>
                        )}
                      </div>

                      {/* Right narrative column */}
                      <div className="md:col-span-9">
                        <div className="flex flex-wrap items-baseline justify-between gap-3">
                          <div>
                            <h3 className="text-[18px] font-medium tracking-[-0.02em] text-[#EDEAE4] sm:text-[20px]">
                              {item.role}
                            </h3>
                            <div className="mt-1 text-[14px] text-[#689CA0]">
                              {item.organizationUrl ? (
                                <a
                                  href={item.organizationUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="transition-colors hover:text-[#EDEAE4]"
                                >
                                  {item.organization}{' '}
                                  <span aria-hidden="true" className="text-[11px] opacity-70">
                                    ↗
                                  </span>
                                </a>
                              ) : (
                                <span>{item.organization}</span>
                              )}
                            </div>
                          </div>

                          {item.repoUrl && (
                            <a
                              href={item.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="border-b border-white/[0.16] pb-0.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#EDEAE4]/85 transition-colors hover:border-[#CFA05B] hover:text-[#EDEAE4]"
                            >
                              {item.repoLabel ?? 'Repository'} ↗
                            </a>
                          )}
                        </div>

                        <ul className="mt-5 space-y-2.5 text-[14.5px] leading-[1.68] text-[#8E96A4]">
                          {item.highlights.map((bullet, bIdx) => (
                            <li key={bIdx} className="flex gap-3">
                              <span
                                aria-hidden="true"
                                className="mt-[11px] h-px w-3 shrink-0 bg-white/[0.22]"
                              />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-6 border-t border-white/[0.06] pt-4 font-mono text-[11px] uppercase leading-[1.8] tracking-[0.1em] text-[#8E96A4]/85">
                          {item.stack.join('  ·  ')}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>

        {/* 4-Column Architectural Technical Capabilities Matrix */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.55 }}
          className="mt-14 grid grid-cols-1 border-l border-t border-white/[0.08] sm:grid-cols-2 lg:grid-cols-4"
        >
          {SKILL_DOMAINS.map((domain, idx) => (
            <div
              key={domain.id}
              className="flex flex-col justify-between border-b border-r border-white/[0.08] bg-[#0A0E14]/[0.78] p-6"
            >
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#CFA05B]/85">
                  0{idx + 1}
                </span>
                <h3 className="mt-2.5 text-[15px] font-medium tracking-[-0.015em] text-[#EDEAE4]">
                  {domain.title}
                </h3>
                <p className="mt-2 text-[13px] leading-[1.58] text-[#8E96A4]">{domain.summary}</p>
              </div>

              <p className="mt-5 border-t border-white/[0.06] pt-3.5 font-mono text-[11px] leading-[1.8] tracking-[0.06em] text-[#EDEAE4]/75">
                {domain.skills.join(' · ')}
              </p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
