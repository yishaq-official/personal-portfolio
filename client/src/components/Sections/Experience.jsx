import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, GraduationCap, ChevronDown, ChevronUp, Calendar, Loader2 } from 'lucide-react';
import { apiUrl } from '../../lib/api.js';

const fallbackExperiences = [
  {
    id: 1,
    type: 'work',
    role: 'Full Stack Developer',
    company: 'Self',
    duration: '2025 - Present',
    description: [
      'Design and maintain scalable React applications, utilizing React 19 and modern Vite bundling configurations.',
      'Develop PostgreSQL database schemas and write optimized SQL queries for Express API servers.',
      'Implement Docker containers for local staging and automate CI/CD pipeline deployments.'
    ]
  },
  {
    id: 2,
    type: 'work',
    role: 'Frontend Developer Intern',
    company: 'Codveda technologies',
    duration: '2025',
    description: [
      'Developed responsive landing pages and interactive data dashboard widgets for client applications.',
      'Refactored legacy design files into highly reusable Tailwind CSS classes, increasing page performance.',
      'Collaborated with design teams in Figma to translate mockups directly into pixel-perfect React components.'
    ]
  },
  {
    id: 3,
    type: 'education',
    role: 'B.S. Software Engineering',
    company: 'Debre Berhan University',
    duration: '2023/24 - 2027/28',
    description: [
      'Specialized in Software Engineering and Database Design systems.',
      'Build scalable and AI integrated software solutions.',
      'Real world projects in different fields like AI, desktop app development, and scalable web development.'
    ]
  }
];

const oldPlaceholderCompanies = new Set([
  'Velo Tech Solutions',
  'Apex Code Labs',
  'Apex Code Studio',
  'State Tech University'
]);

const isOldPlaceholderTimeline = (items) => (
  items.some((item) => oldPlaceholderCompanies.has(item.company))
);

export default function Experience() {
  const [experiences, setExperiences] = useState(fallbackExperiences);
  const [loading, setLoading] = useState(true);
  const [expandedIds, setExpandedIds] = useState({ 1: true });

  useEffect(() => {
    let timedOut = false;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 15000);

    fetch(apiUrl('/api/experience'), { signal: controller.signal, cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch experiences API');
        return res.json();
      })
      .then((data) => {
        clearTimeout(timeoutId);
        if (Array.isArray(data) && data.length > 0 && !isOldPlaceholderTimeline(data)) {
          setExperiences(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        clearTimeout(timeoutId);
        if (timedOut) {
          console.warn('Experience endpoint timed out after 15s, serving local fallback data.');
        } else if (err.name !== 'AbortError') {
          console.warn('Experience endpoint failed, serving local fallback data:', err.message);
        }
        setLoading(false);
      });

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  return (
    <section
      id="experience"
      className="bg-white border-b border-border-line py-20 lg:py-24"
    >
      <div className="site-container flex flex-col gap-12">
        {/* Section Header */}
        <div className="max-w-xl">
          <p className="eyebrow mb-3">JOURNEY</p>
          <h2 className="section-title mb-3">Work &amp; Education</h2>
          <p className="section-desc">
            Roles, internships, and academic milestones shaping how I design and
            ship production software.
          </p>
        </div>

        {/* Timeline */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-ink-muted select-none">
            <Loader2 className="w-7 h-7 animate-spin text-ink" />
            <p className="text-[0.86rem] font-medium">Loading timeline...</p>
          </div>
        ) : (
          <div className="relative border-l border-border-line ml-4 sm:ml-5 pl-8 sm:pl-10 space-y-6 max-w-4xl">
            {experiences.map((exp, idx) => {
              const isExpanded = !!expandedIds[exp.id];
              return (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, x: -18 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="relative"
                >
                  {/* Node Anchor */}
                  <div
                    aria-hidden="true"
                    className={`absolute -left-[49px] sm:-left-[61px] top-5 w-8 h-8 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center transition-colors duration-200 z-10 ${
                      isExpanded
                        ? 'bg-ink border-ink text-white shadow-[0_6px_16px_rgba(0,0,0,0.14)]'
                        : 'bg-white border-border-strong text-ink'
                    }`}
                  >
                    {exp.type === 'work' ? (
                      <Briefcase className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={2.2} />
                    ) : (
                      <GraduationCap className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={2.2} />
                    )}
                  </div>

                  {/* Accordion Card */}
                  <article
                    className={`bg-white border rounded-[14px] transition-all duration-200 ${
                      isExpanded
                        ? 'border-ink shadow-[0_12px_28px_rgba(0,0,0,0.06)]'
                        : 'border-border-line hover:border-ink hover:shadow-[0_4px_14px_rgba(0,0,0,0.04)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleExpand(exp.id)}
                      aria-expanded={isExpanded}
                      className="w-full text-left p-5 sm:p-6 flex flex-col gap-3 cursor-pointer"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div>
                          <h3 className="text-[1.05rem] sm:text-[1.15rem] font-bold text-ink tracking-[-0.015em]">
                            {exp.role}
                          </h3>
                          <p className="text-[0.86rem] font-medium text-ink-muted mt-0.5">
                            {exp.company}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="inline-flex items-center gap-1.5 font-mono text-[0.72rem] font-semibold text-ink-secondary bg-surface-muted border border-border-line py-1 px-3 rounded-full">
                            <Calendar className="w-3 h-3" strokeWidth={2.2} />
                            {exp.duration}
                          </span>
                          <span
                            aria-hidden="true"
                            className="w-7 h-7 rounded-full border border-border-line bg-surface-soft text-ink grid place-items-center"
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </span>
                        </div>
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: 'easeInOut' }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 sm:px-6 pb-6 pt-1 border-t border-border-line">
                            <ul className="list-disc pl-5 pt-4 space-y-2 text-ink-secondary text-[0.9rem] leading-[1.65]">
                              {exp.description.map((bullet, bIdx) => (
                                <li key={bIdx} className="marker:text-ink pl-1">
                                  {bullet}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </article>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
