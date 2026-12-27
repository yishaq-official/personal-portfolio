import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Loader2 } from 'lucide-react';
import ProjectModal from './ProjectModal.jsx';
import { apiUrl } from '../../lib/api.js';

const fallbackProjects = [
  {
    id: 1,
    title: 'Dev Shell Terminal',
    category: 'CLI',
    description: 'A mock web terminal mimicking interactive Linux shell command consoles with command history buffers.',
    fullDescription: 'An advanced terminal emulation toolkit for web pages. Built to provide a CLI style portfolio interface, complete with command history traversal, custom script parsing, and direct website layout styling command overrides.',
    tags: ['React', 'TypeScript', 'Node.js', 'Tailwind'],
    features: ['Unix-like parsing architecture.', 'History traversers via Up/Down arrow keys.', 'Custom theme & accent style changers.'],
    challenges: 'Managing the continuous keyboard focus loops across various DOM clicks. Solved by binding focus managers to the outer component click wrapper.',
    images: [
      { title: 'CLI Dashboard' },
      { title: 'Command List Output' }
    ]
  },
  {
    id: 2,
    title: 'Cloud Metrics Panel',
    category: 'Frontend',
    description: 'Sleek analytics dashboard displaying server performance statistics and responsive metrics.',
    fullDescription: 'A real-time metrics telemetry dashboard containing clean visual details, responsive grids, and interactive canvas graphics. Features live animations and customized layout widget rearrangement states.',
    tags: ['React', 'Vite', 'Tailwind CSS', 'Framer Motion'],
    features: ['Real-time animations.', 'Clean monochrome card panels.', 'Grid responsiveness indicators.'],
    challenges: 'Preventing excessive re-rendering calculations on canvas statistics logs. Resolved utilizing standard reference values and memoized components.',
    images: [
      { title: 'Metrics Screen' },
      { title: 'Widget Configurator' }
    ]
  },
  {
    id: 3,
    title: 'REST GraphQL Engine',
    category: 'Backend',
    description: 'High performance API server integrating Express frameworks, GraphQL endpoints, and Postgres databases.',
    fullDescription: 'A backend server template offering pre-configured database schema builders, automated authentication models, and unified REST and GraphQL endpoint routes.',
    tags: ['Node.js', 'Express', 'PostgreSQL', 'Docker'],
    features: ['GraphQL API structures.', 'Postgres database connection pools.', 'Containerized Docker settings.'],
    challenges: 'Handling concurrent request pools during heavy database table updates. Solved by optimizing indexing metrics and loading connection pool limits.',
    images: [
      { title: 'API Gateway Logs' },
      { title: 'Schema Model Graph' }
    ]
  },
  {
    id: 4,
    title: 'Agile Kanban Board',
    category: 'Fullstack',
    description: 'Task management dashboard with real-time drag-and-drop actions and collaborative sync properties.',
    fullDescription: 'A kanban project manager web application. Built to coordinate developer issues, status cards, and tasks. Integrates drag-and-drop event animations and live synchronization.',
    tags: ['React', 'Node.js', 'PostgreSQL', 'Tailwind'],
    features: ['Drag & Drop card list handlers.', 'Collab status synchronizations.', 'Priority status logs.'],
    challenges: 'Designing smooth drag operations that sync with local database updates instantly. Solved utilizing optimistic UI state changes.',
    images: [
      { title: 'Board Workspace' },
      { title: 'Detail Card Editor' }
    ]
  }
];

const FILTERS = ['All', 'Frontend', 'Backend', 'Fullstack', 'CLI'];

function ProjectThumbnail({ category, previewImage, title }) {
  if (previewImage?.src) {
    return (
      <div className="h-[170px] border-b border-border-line bg-surface-muted relative overflow-hidden">
        <img
          src={previewImage.src}
          alt={previewImage.title || `${title} screenshot`}
          className="w-full h-full object-cover grayscale-[40%] group-hover:grayscale-0 group-hover:scale-[1.03] transition-all duration-300"
        />
      </div>
    );
  }

  const normalized = (category || '').toLowerCase();

  if (normalized === 'fullstack') {
    return (
      <div className="h-[170px] p-4 bg-[#111113] border-b border-border-line flex items-center justify-center overflow-hidden">
        <div className="w-full h-[114px] grid grid-cols-3 gap-2">
          <div className="bg-[#18181b] border border-[#27272a] rounded-[7px] px-1.5 py-2 flex flex-col gap-[7px]">
            <span className="h-[5px] w-3/5 rounded-[3px] bg-[#71717a]" />
            <span className="h-[26px] rounded-[4px] bg-[#27272a]" />
            <span className="h-[26px] rounded-[4px] bg-[#27272a]" />
          </div>
          <div className="bg-[#18181b] border border-[#27272a] rounded-[7px] px-1.5 py-2 flex flex-col gap-[7px]">
            <span className="h-[5px] w-3/5 rounded-[3px] bg-white" />
            <span className="h-[26px] rounded-[4px] bg-white/[0.08] border border-white" />
            <span className="h-[26px] rounded-[4px] bg-[#27272a]" />
          </div>
          <div className="bg-[#18181b] border border-[#27272a] rounded-[7px] px-1.5 py-2 flex flex-col gap-[7px]">
            <span className="h-[5px] w-3/5 rounded-[3px] bg-[#a1a1aa]" />
            <span className="h-[26px] rounded-[4px] bg-[#27272a]" />
          </div>
        </div>
      </div>
    );
  }

  if (normalized === 'frontend') {
    return (
      <div className="h-[170px] p-4 bg-[#f4f4f5] border-b border-border-line flex items-center justify-center overflow-hidden">
        <div className="w-full h-[118px] bg-white border border-border-strong rounded-[8px] overflow-hidden shadow-[0_8px_18px_rgba(0,0,0,0.06)]">
          <div className="h-[18px] bg-[#fafafa] border-b border-border-line flex items-center gap-1 px-2">
            <i className="w-1.5 h-1.5 rounded-full bg-[#d4d4d8]" />
            <i className="w-1.5 h-1.5 rounded-full bg-[#d4d4d8]" />
            <i className="w-1.5 h-1.5 rounded-full bg-[#d4d4d8]" />
          </div>
          <div className="h-12 bg-[linear-gradient(120deg,#09090b,#27272a_70%,#52525b)]" />
          <div className="grid grid-cols-3 gap-1.5 p-2.5">
            <span className="h-[30px] bg-[#f4f4f5] border border-border-line rounded-[4px]" />
            <span className="h-[30px] bg-[#f4f4f5] border border-border-line rounded-[4px]" />
            <span className="h-[30px] bg-[#f4f4f5] border border-border-line rounded-[4px]" />
          </div>
        </div>
      </div>
    );
  }

  if (normalized === 'backend') {
    return (
      <div className="h-[170px] p-4 bg-[#09090b] border-b border-border-line flex items-center justify-center overflow-hidden">
        <div className="w-full h-[116px] bg-[#111113] border border-[#27272a] rounded-[8px] grid grid-cols-[30px_1fr] overflow-hidden">
          <div className="bg-[#09090b] border-r border-[#27272a]" />
          <div className="p-2.5 flex flex-col justify-between">
            <div className="h-9 rounded-[5px] bg-[linear-gradient(90deg,rgba(255,255,255,0.06),rgba(255,255,255,0.2))]" />
            <div className="h-[46px] flex items-end gap-2">
              <i className="flex-1 bg-[#52525b] rounded-t-[2px]" style={{ height: '45%' }} />
              <i className="flex-1 bg-[#52525b] rounded-t-[2px]" style={{ height: '80%' }} />
              <i className="flex-1 bg-[#52525b] rounded-t-[2px]" style={{ height: '60%' }} />
              <i className="flex-1 bg-white rounded-t-[2px]" style={{ height: '92%' }} />
              <i className="flex-1 bg-[#52525b] rounded-t-[2px]" style={{ height: '70%' }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // CLI / default terminal preview
  return (
    <div className="h-[170px] p-4 bg-[#18181b] border-b border-border-line flex items-center justify-center overflow-hidden">
      <div className="w-full h-[116px] bg-[#09090b] border border-[#27272a] rounded-[8px] overflow-hidden font-mono">
        <div className="h-[22px] bg-[#18181b] border-b border-[#27272a] flex items-center gap-[5px] px-2.5">
          <span className="w-1.5 h-1.5 rounded-full bg-white" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#71717a]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#3f3f46]" />
        </div>
        <div className="px-3 py-2.5 text-[0.68rem] text-[#f4f4f5] leading-[1.75]">
          <p>
            <span className="text-white font-bold">$</span> deploy --prod
          </p>
          <p className="text-[#71717a]">Building bundle...</p>
          <p className="text-[#e4e4e7]">✓ Live in 1.4s</p>
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);
  const [projects, setProjects] = useState(fallbackProjects);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let timedOut = false;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 15000);

    fetch(apiUrl('/api/projects'), { signal: controller.signal, cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch projects API');
        return res.json();
      })
      .then((data) => {
        clearTimeout(timeoutId);
        if (Array.isArray(data) && data.length > 0) {
          setProjects(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        clearTimeout(timeoutId);
        if (timedOut) {
          console.warn('Projects endpoint timed out after 15s, serving local fallback data.');
        } else if (err.name !== 'AbortError') {
          console.warn('Projects endpoint failed, serving local fallback data:', err.message);
        }
        setLoading(false);
      });

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  const filteredProjects = activeFilter === 'All'
    ? projects
    : projects.filter((p) => (p.category || '').toLowerCase() === activeFilter.toLowerCase());

  return (
    <section id="projects" className="bg-white py-20 lg:py-24">
      <div className="site-container">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="eyebrow mb-3">MY PORTFOLIO</p>
            <h2 className="section-title mb-3">Featured Projects</h2>
            <p className="section-desc">
              A selection of production web apps, backend services, and developer
              tools I&apos;ve built from architecture to deployment.
            </p>
          </div>

          {/* Filter Pills */}
          <div
            className="flex flex-wrap gap-2 shrink-0"
            role="group"
            aria-label="Filter projects by category"
          >
            {FILTERS.map((filter) => {
              const isActive = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  aria-pressed={isActive}
                  className={`px-4 py-1.5 rounded-full text-[0.78rem] font-semibold border transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-ink text-white border-ink'
                      : 'bg-white text-ink-muted border-border-line hover:border-ink hover:text-ink'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-ink-muted select-none">
            <Loader2 className="w-7 h-7 animate-spin text-ink" />
            <p className="text-[0.86rem] font-medium">Loading projects...</p>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="py-16 text-center border border-border-line rounded-[14px] bg-surface-soft text-ink-muted text-[0.9rem]">
            No projects found in <strong className="text-ink">{activeFilter}</strong> yet.
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project) => (
                <motion.button
                  layout
                  key={project.id}
                  type="button"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setSelectedProject(project)}
                  aria-label={`Open details for ${project.title}`}
                  className="group bg-white border border-border-line rounded-[14px] overflow-hidden text-left transition-all duration-200 hover:-translate-y-[5px] hover:border-ink hover:shadow-[0_16px_36px_rgba(0,0,0,0.08)] flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  <div className="w-full">
                    <ProjectThumbnail
                      category={project.category}
                      previewImage={project.images?.[0]}
                      title={project.title}
                    />
                  </div>

                  <div className="w-full flex items-center justify-between gap-3 px-[18px] py-4">
                    <div className="min-w-0">
                      <h3 className="text-[0.94rem] font-bold text-ink truncate">
                        {project.title}
                      </h3>
                      <p className="text-[0.76rem] text-ink-muted truncate mt-0.5">
                        {Array.isArray(project.tags) && project.tags.length > 0
                          ? project.tags.slice(0, 3).join(', ')
                          : project.category}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="w-[30px] h-[30px] rounded-full bg-surface-muted text-ink border border-border-line grid place-items-center shrink-0 transition-colors duration-200 group-hover:bg-ink group-hover:text-white group-hover:border-ink"
                    >
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.2} />
                    </span>
                  </div>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Project Detail Modal */}
      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
}
