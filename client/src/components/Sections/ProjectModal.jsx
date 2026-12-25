import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, Code2, ChevronLeft, ChevronRight, Check } from 'lucide-react';

export default function ProjectModal({ project, onClose }) {
  const [carousel, setCarousel] = useState({ projectId: null, index: 0 });

  useEffect(() => {
    if (!project) return undefined;

    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose, project]);

  if (!project) return null;

  const images = project.images?.length
    ? project.images
    : [
        { title: 'Application Preview' },
        { title: 'Architecture Overview' },
      ];

  const imgIdx = carousel.projectId === project.id ? carousel.index : 0;
  const setProjectImageIndex = (index) => setCarousel({ projectId: project.id, index });

  const handleNext = (e) => {
    e.stopPropagation();
    setProjectImageIndex((imgIdx + 1) % images.length);
  };

  const handlePrev = (e) => {
    e.stopPropagation();
    setProjectImageIndex((imgIdx - 1 + images.length) % images.length);
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[2000] flex items-center justify-center p-0 sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/45 backdrop-blur-[6px] cursor-pointer"
        />

        {/* Modal Dialog */}
        <motion.div
          initial={{ scale: 0.96, opacity: 0, y: 14 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 14 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="w-full h-[100dvh] sm:h-auto max-w-2xl sm:max-h-[90vh] bg-white border-0 sm:border border-border-line rounded-none sm:rounded-[20px] shadow-[0_28px_60px_rgba(0,0,0,0.18)] overflow-hidden flex flex-col relative z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-border-line bg-surface-soft">
            <div>
              <p className="eyebrow text-[0.66rem] mb-0.5">{project.category}</p>
              <h3
                id="project-modal-title"
                className="text-[1.2rem] font-extrabold tracking-[-0.02em] text-ink"
              >
                {project.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full border border-border-strong bg-white text-ink hover:bg-ink hover:text-white hover:border-ink transition-colors flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-grow overflow-y-auto p-6 sm:p-7 space-y-6 text-left">
            {/* Image / Slide Carousel */}
            <div className="w-full h-48 sm:h-60 rounded-[14px] overflow-hidden relative group bg-surface-soft border border-border-line flex items-center justify-center">
              {images[imgIdx].src ? (
                <div className="w-full h-full relative">
                  <img
                    src={images[imgIdx].src}
                    alt={images[imgIdx].title || `${project.title} screenshot`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/70 to-transparent text-white">
                    <h4 className="text-sm sm:text-base font-bold tracking-[-0.01em]">
                      {images[imgIdx].title || project.title}
                    </h4>
                    <p className="text-[0.7rem] text-white/75 font-mono mt-0.5">
                      Slide {imgIdx + 1} / {images.length}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#18181b] via-[#27272a] to-[#09090b] flex flex-col items-center justify-center p-6 text-center text-white">
                  <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[#a1a1aa] mb-2">
                    {project.category}
                  </p>
                  <h4 className="text-lg sm:text-xl font-extrabold tracking-[-0.02em]">
                    {images[imgIdx].title || project.title}
                  </h4>
                  <p className="text-[0.7rem] text-[#a1a1aa] font-mono mt-2">
                    Slide {imgIdx + 1} / {images.length}
                  </p>
                </div>
              )}

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="absolute left-3 w-8 h-8 rounded-full bg-white/90 text-ink border border-border-line hover:bg-ink hover:text-white hover:border-ink transition flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                    aria-label="Previous slide"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="absolute right-3 w-8 h-8 rounded-full bg-white/90 text-ink border border-border-line hover:bg-ink hover:text-white hover:border-ink transition flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                    aria-label="Next slide"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5">
                    {images.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setProjectImageIndex(idx);
                        }}
                        aria-label={`Go to slide ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                          imgIdx === idx ? 'w-5 bg-white' : 'w-1.5 bg-white/45'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Overview */}
            <div>
              <h4 className="eyebrow text-[0.68rem] mb-2">Overview</h4>
              <p className="text-ink-secondary text-[0.92rem] leading-[1.7]">
                {project.fullDescription || project.description}
              </p>
            </div>

            {/* Features & Challenges */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
              <div className="p-4 rounded-[12px] bg-surface-soft border border-border-line">
                <h4 className="eyebrow eyebrow-dark text-[0.68rem] mb-2.5 flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-ink" strokeWidth={2.5} />
                  Key Features
                </h4>
                <ul className="space-y-1.5 text-[0.86rem] text-ink-secondary leading-[1.55]">
                  {(project.features || [
                    'Clean UI built with reusable components.',
                    'Responsive layouts across desktop and mobile.',
                    'Smooth transitions and keyboard-accessible dialogs.',
                  ]).map((feat, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-ink-muted select-none">•</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-[12px] bg-surface-soft border border-border-line">
                <h4 className="eyebrow eyebrow-dark text-[0.68rem] mb-2.5 flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-ink" strokeWidth={2.2} />
                  Challenges &amp; Solutions
                </h4>
                <p className="text-[0.86rem] text-ink-secondary leading-[1.6]">
                  {project.challenges ||
                    'Optimizing layout filters and modal transitions to run smoothly on mobile viewports.'}
                </p>
              </div>
            </div>

            {/* Stack Tags */}
            {Array.isArray(project.tags) && project.tags.length > 0 && (
              <div>
                <h4 className="eyebrow text-[0.68rem] mb-2.5">Technologies</h4>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 bg-surface-muted border border-border-line text-ink-secondary font-mono text-[0.72rem] font-medium rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="px-6 py-4 bg-surface-soft border-t border-border-line flex flex-wrap items-center justify-end gap-2.5">
            <a
              href={project.sourceUrl || 'https://github.com/yishaq-official'}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm"
            >
              <Code2 className="w-3.5 h-3.5" strokeWidth={2.2} />
              Source Code
            </a>
            <a
              href={project.demoUrl || 'https://example.com'}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm"
            >
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={2.2} />
              Live Demo
            </a>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
