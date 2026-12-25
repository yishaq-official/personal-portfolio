import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const SKILLS_DATA = {
  Frontend: [
    { name: 'React (18/19)', role: 'UI Libraries', level: 90, badge: 'RX', tone: 'dark' },
    { name: 'TypeScript / JS', role: 'Frontend & Logic', level: 85, badge: 'TS', tone: 'light' },
    { name: 'Tailwind CSS', role: 'Styling Systems', level: 95, badge: 'TW', tone: 'charcoal' },
    { name: 'Next.js / Vite', role: 'Web Frameworks', level: 80, badge: 'NX', tone: 'light' },
  ],
  Backend: [
    { name: 'Node.js / Express', role: 'Server Runtimes', level: 80, badge: 'JS', tone: 'dark' },
    { name: 'PostgreSQL / SQL', role: 'Relational Data', level: 75, badge: 'SQL', tone: 'light' },
    { name: 'REST & GraphQL', role: 'API Design', level: 85, badge: 'API', tone: 'charcoal' },
    { name: 'Python', role: 'Backend & Scripts', level: 80, badge: 'PY', tone: 'light' },
    { name: 'Laravel', role: 'PHP Framework', level: 80, badge: 'LR', tone: 'dark' },
    { name: 'Spring Boot', role: 'Java Backend', level: 75, badge: 'SB', tone: 'light' },
  ],
  Tools: [
    { name: 'Git / GitHub', role: 'Version Control', level: 90, badge: 'GIT', tone: 'dark' },
    { name: 'Docker', role: 'Containers', level: 75, badge: 'DK', tone: 'light' },
    { name: 'Linux / Bash', role: 'Shell & OS', level: 90, badge: 'SH', tone: 'charcoal' },
    { name: 'Figma', role: 'UI Prototyping', level: 85, badge: 'FG', tone: 'light' },
  ],
  Cloud: [
    { name: 'AWS', role: 'EC2, S3 & Lambda', level: 65, badge: 'AWS', tone: 'dark' },
    { name: 'Docker Compose', role: 'Orchestration', level: 75, badge: 'CMP', tone: 'light' },
    { name: 'CI/CD Pipelines', role: 'Automation', level: 70, badge: 'CI', tone: 'charcoal' },
    { name: 'Nginx', role: 'Reverse Proxy', level: 68, badge: 'NGX', tone: 'light' },
  ],
};

const CATEGORIES = Object.keys(SKILLS_DATA);

const BADGE_STYLES = {
  dark: 'bg-[#09090b] text-white border-[#09090b]',
  charcoal: 'bg-[#18181b] text-white border-[#18181b]',
  light: 'bg-[#f4f4f5] text-ink border-border-line',
};

export default function Skills() {
  const [activeCategory, setActiveCategory] = useState('Frontend');

  const handleScrollToProjects = (e) => {
    const element = document.querySelector('#projects');
    if (element) {
      e.preventDefault();
      const offsetPosition = element.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
  };

  return (
    <section id="skills" className="bg-white py-20 lg:py-24">
      <div className="site-container grid grid-cols-1 xl:grid-cols-[310px_1fr] gap-10 xl:gap-12 items-center">
        {/* Left Intro */}
        <div>
          <p className="eyebrow mb-3">TECH STACK</p>
          <h2 className="section-title mb-4">
            Engineering Skills That
            <br />
            Bring Ideas to Life
          </h2>
          <p className="section-desc mb-6">
            I use modern frameworks, clean architecture, and reliable tooling to
            build fast, maintainable, and production-ready software.
          </p>
          <a
            href="#projects"
            onClick={handleScrollToProjects}
            className="btn btn-outline-dark"
          >
            Explore Projects
            <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
          </a>
        </div>

        {/* Right Tabs + 4-Card Grid */}
        <div className="flex flex-col gap-5">
          {/* Category Tabs */}
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Skill categories"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`px-4 py-1.5 rounded-full text-[0.78rem] font-semibold border transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-ink text-white border-ink'
                      : 'bg-white text-ink-muted border-border-line hover:border-ink hover:text-ink'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Skill Cards Grid */}
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 gap-[18px] ${
              SKILLS_DATA[activeCategory].length === 6 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
            }`}
          >
            {SKILLS_DATA[activeCategory].map((skill, idx) => (
              <motion.article
                key={`${activeCategory}-${skill.name}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                className="bg-white border border-border-line rounded-[14px] px-5 py-6 transition-all duration-200 hover:-translate-y-1 hover:border-ink hover:shadow-[0_4px_14px_rgba(0,0,0,0.04)]"
              >
                <div
                  aria-hidden="true"
                  className={`w-11 h-11 rounded-[10px] border grid place-items-center font-mono font-bold text-[0.76rem] mb-5 ${BADGE_STYLES[skill.tone]}`}
                >
                  {skill.badge}
                </div>

                <h3 className="text-[0.95rem] font-bold text-ink mb-[3px]">
                  {skill.name}
                </h3>
                <p className="text-[0.78rem] text-ink-muted mb-5">
                  {skill.role}
                </p>

                <div className="flex items-center gap-2.5">
                  <div className="flex-1 h-1 bg-border-line rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${skill.level}%` }}
                      transition={{ duration: 0.55, ease: 'easeOut', delay: idx * 0.05 }}
                      className="h-full bg-ink rounded-full"
                    />
                  </div>
                  <span className="font-mono text-[0.7rem] font-semibold text-ink-secondary">
                    {skill.level}%
                  </span>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
