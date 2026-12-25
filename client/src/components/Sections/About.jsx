import { motion } from 'framer-motion';
import { Code2, ArrowRight } from 'lucide-react';

const STATS = [
  { value: '3+', label: 'Years Experience' },
  { value: '20+', label: 'Projects Completed' },
  { value: '15+', label: 'Contributions' },
];

export default function About() {
  const handleScrollToContact = (e) => {
    const element = document.querySelector('#contact');
    if (element) {
      e.preventDefault();
      const offsetPosition = element.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
  };

  return (
    <section
      id="about"
      className="bg-surface-soft border-y border-border-line py-20 lg:py-24"
    >
      <div className="site-container grid grid-cols-1 lg:grid-cols-[1fr_1.05fr] gap-12 lg:gap-16 items-center">
        {/* Left Visual Column */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex justify-center p-5"
        >
          {/* Handwritten Note */}
          <div
            aria-hidden="true"
            className="hidden sm:block handwritten absolute top-2 left-2 text-[1.3rem] -rotate-[10deg] z-[4] select-none pointer-events-none"
          >
            Problem
            <br />
            Solver
            <svg width="34" height="24" viewBox="0 0 40 30" fill="none" className="mt-0.5">
              <path
                d="M4 4C12 18 24 22 35 19"
                stroke="#09090b"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M29 13L36 19L30 25"
                stroke="#09090b"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Tilted Dark Accent Card */}
          <div
            aria-hidden="true"
            className="absolute right-4 sm:right-6 bottom-12 sm:bottom-14 w-[170px] sm:w-[190px] h-[190px] sm:h-[210px] bg-[#18181b] rounded-[28px] rotate-[10deg] z-[1]"
          />

          {/* Framed Real Photo */}
          <div className="relative z-[2] w-[350px] max-w-full aspect-[1/0.96] rounded-[24px] overflow-hidden border border-border-strong bg-surface-muted shadow-[0_16px_36px_rgba(0,0,0,0.08)]">
            <img
              src="/about-photo.jpg"
              alt="Yishaq Damtew — Software Developer"
              className="w-full h-full object-cover object-top grayscale contrast-[1.06]"
            />
          </div>

          {/* Floating Experience Badge */}
          <div className="absolute left-1 sm:left-4 bottom-4 sm:bottom-6 z-[3] flex items-center gap-3 bg-white border border-border-strong px-4 sm:px-5 py-3 sm:py-3.5 rounded-[14px] shadow-[0_16px_36px_rgba(0,0,0,0.08)]">
            <span
              aria-hidden="true"
              className="w-[38px] h-[38px] rounded-full bg-ink text-white grid place-items-center shrink-0"
            >
              <Code2 className="w-4 h-4" strokeWidth={2.4} />
            </span>
            <div className="leading-tight">
              <strong className="block text-[1.15rem] font-extrabold text-ink">
                3+
              </strong>
              <small className="text-[0.72rem] text-ink-muted">
                Years of Experience
              </small>
            </div>
          </div>
        </motion.div>

        {/* Right Content Column */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          {/* Decorative Dot Pattern */}
          <div
            aria-hidden="true"
            className="hidden sm:block dot-pattern absolute top-0 right-0 w-[66px] h-[52px]"
          />

          <p className="eyebrow eyebrow-dark mb-3">ABOUT ME</p>
          <h2 className="section-title mb-4">
            I&apos;m Yishaq Damtew
            <br />
            <span className="font-normal text-ink-muted">Software Developer</span>
          </h2>

          <p className="section-desc mb-4">
            I am a passionate developer with a strong foundation in frontend and
            backend technologies. I enjoy solving algorithmic challenges, crafting
            clean user experiences, and setting up scalable dev workflows.
          </p>
          <p className="section-desc">
            My journey in software engineering is driven by continuous learning
            and sharing knowledge with the developer community. When I&apos;m not
            coding, I enjoy building mechanical keyboards, photographing
            landscapes, and refining my coffee brewing.
          </p>

          {/* Horizontal Stats Row */}
          <div className="flex flex-wrap gap-8 sm:gap-11 my-8 py-5 border-y border-border-line">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <strong className="block text-[1.55rem] font-extrabold tracking-[-0.02em] text-ink leading-tight">
                  {stat.value}
                </strong>
                <span className="text-[0.76rem] text-ink-muted">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>

          <a
            href="#contact"
            onClick={handleScrollToContact}
            className="btn btn-primary"
          >
            Let&apos;s Work Together
            <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
