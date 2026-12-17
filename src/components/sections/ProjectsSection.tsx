import { motion } from 'framer-motion';
import { PROJECTS, RECOGNITION } from '../../data/resumeData';

export function ProjectsSection() {
  const flagship = PROJECTS[0];
  const secondaryProjects = PROJECTS.slice(1);

  return (
    <section id="projects" className="relative px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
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
              <span className="text-[#CFA05B]">02</span> / Selected Systems
            </p>
          </div>
          <div className="lg:col-span-8">
            <h2 className="font-serif text-3xl font-normal leading-[1.08] tracking-[-0.02em] text-[#EDEAE4] sm:text-[2.65rem]">
              Architecture &amp; Retrieval Platforms
            </h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-[1.65] text-[#8E96A4]">
              Selected codebases highlighting hybrid GraphRAG pipelines, Domain-Driven Design
              boundaries, asynchronous task processing, and automated cloud deployments.
            </p>
          </div>
        </motion.div>

        {/* Architectural Hairline Bento Grid */}
        <div className="mt-14 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Card 1: Flagship 12-column Architectural Span */}
          <motion.article
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-70px' }}
            transition={{ duration: 0.55 }}
            className="rounded-[3px] border border-white/[0.08] bg-[#0B0F15]/85 p-6 transition-colors duration-300 hover:border-white/[0.16] sm:p-9 lg:col-span-12"
          >
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#689CA0]">
                    01 / {flagship.category}
                  </p>

                  <h3 className="mt-3 text-2xl font-medium tracking-[-0.025em] text-[#EDEAE4] sm:text-[26px]">
                    {flagship.title}
                  </h3>
                  <p className="mt-1.5 text-[14px] text-[#8E96A4]">{flagship.subtitle}</p>

                  <p className="mt-5 text-[15px] leading-[1.68] text-[#EDEAE4]/85">
                    {flagship.description}
                  </p>

                  <ul className="mt-5 space-y-2 text-[14px] leading-[1.65] text-[#8E96A4]">
                    {flagship.highlights.map((item, idx) => (
                      <li key={idx} className="flex gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-[11px] h-px w-3 shrink-0 bg-[#CFA05B]/70"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <a
                    href={flagship.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border-b border-[#EDEAE4]/30 pb-1 text-[13px] font-medium text-[#EDEAE4] transition-colors duration-200 hover:border-[#CFA05B] hover:text-white"
                  >
                    <span>Source Repository</span>
                    <span aria-hidden="true" className="text-[11px] opacity-75">
                      ↗
                    </span>
                  </a>
                </div>
              </div>

              {/* Right Column: Clean System Topology Specification */}
              <div className="flex flex-col justify-between border-t border-white/[0.08] pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-9 lg:pt-0">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E96A4]">
                    System Topology
                  </p>

                  <ol className="mt-3 divide-y divide-white/[0.06] border-b border-t border-white/[0.06]">
                    {flagship.architectureFlow.map((stage, idx) => (
                      <li key={stage} className="flex items-center gap-3.5 py-2.5">
                        <span className="font-mono text-[11px] tracking-[0.12em] text-[#CFA05B]/85">
                          0{idx + 1}
                        </span>
                        <span className="text-[13px] text-[#EDEAE4]/90">{stage}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="mt-6">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E96A4]">
                    Stack
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {flagship.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-[2px] border border-white/[0.08] px-2 py-0.5 font-mono text-[11px] tracking-[0.04em] text-[#8E96A4]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.article>

          {/* Cards 2 & 3: 6-column Architectural Deep-Dive Cells */}
          {secondaryProjects.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.55, delay: (idx + 1) * 0.06 }}
              className="flex flex-col justify-between rounded-[3px] border border-white/[0.08] bg-[#0B0F15]/85 p-6 transition-colors duration-300 hover:border-white/[0.16] sm:p-8 lg:col-span-6"
            >
              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#689CA0]">
                    0{idx + 2} / {project.category}
                  </p>
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title} GitHub repository`}
                    className="whitespace-nowrap text-[13px] text-[#8E96A4] transition-colors duration-200 hover:text-[#EDEAE4]"
                  >
                    GitHub{' '}
                    <span aria-hidden="true" className="text-[11px] opacity-65">
                      ↗
                    </span>
                  </a>
                </div>

                <h3 className="mt-3 text-xl font-medium tracking-[-0.02em] text-[#EDEAE4] sm:text-[22px]">
                  {project.title}
                </h3>
                <p className="mt-1 text-[13.5px] text-[#8E96A4]">{project.subtitle}</p>
                <p className="mt-4 text-[14.5px] leading-[1.65] text-[#EDEAE4]/85">
                  {project.description}
                </p>

                {/* Hairline Architecture Flow */}
                <div className="mt-5 border-b border-t border-white/[0.07] py-3">
                  <p className="font-mono text-[11px] leading-[1.7] tracking-[0.06em] text-[#8E96A4]">
                    {project.architectureFlow.join('  →  ')}
                  </p>
                </div>

                <ul className="mt-4 space-y-2 text-[13.5px] leading-[1.62] text-[#8E96A4]">
                  {project.highlights.map((bullet, bIdx) => (
                    <li key={bIdx} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-[10px] h-px w-2.5 shrink-0 bg-white/[0.22]"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap gap-1.5 border-t border-white/[0.06] pt-4">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-[2px] border border-white/[0.08] px-2 py-0.5 font-mono text-[11px] tracking-[0.04em] text-[#8E96A4]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </motion.article>
          ))}

          {/* Card 4: Recognition, Academic Publication & Certifications Ledger */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.55, delay: 0.16 }}
            className="grid grid-cols-1 divide-y divide-white/[0.08] rounded-[3px] border border-white/[0.08] bg-[#0A0E14]/85 md:grid-cols-3 md:divide-x md:divide-y-0 lg:col-span-12"
          >
            <div className="p-6 sm:p-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#CFA05B]">
                Honours
              </p>
              <h3 className="mt-2.5 text-[15px] font-medium tracking-[-0.01em] text-[#EDEAE4]">
                {RECOGNITION.award.title}
              </h3>
              <p className="mt-1 text-[13px] text-[#689CA0]">{RECOGNITION.award.organization}</p>
              <p className="mt-2 text-[13px] leading-[1.58] text-[#8E96A4]">
                {RECOGNITION.award.detail}
              </p>
            </div>

            <div className="p-6 sm:p-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#689CA0]">
                Publication
              </p>
              <h3 className="mt-2.5 text-[15px] font-medium tracking-[-0.01em] text-[#EDEAE4]">
                {RECOGNITION.publication.title}
              </h3>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#8E96A4]">
                {RECOGNITION.publication.meta}
              </p>
            </div>

            <div className="p-6 sm:p-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E96A4]">
                Certifications
              </p>
              <ul className="mt-2.5 space-y-1.5 text-[13px] leading-[1.55] text-[#EDEAE4]/85">
                {RECOGNITION.certifications.map((cert) => (
                  <li key={cert} className="text-[#8E96A4]">
                    {cert}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
