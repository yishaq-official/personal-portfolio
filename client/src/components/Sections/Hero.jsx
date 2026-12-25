import { motion } from 'framer-motion';
import { Code2, Mail, ArrowRight } from 'lucide-react';

export default function Hero() {
  const handleScrollTo = (e, id) => {
    const element = document.querySelector(id);
    if (element) {
      e.preventDefault();
      const headerOffset = 76;
      const offsetPosition = element.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
  };

  return (
    <section
      id="home"
      className="relative hero-grid-bg border-b border-border-line overflow-hidden pt-8 lg:pt-10"
    >
      <div className="site-container grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] items-center gap-10 lg:gap-11 lg:min-h-[540px]">
        {/* Left Content Column */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="pt-8 pb-2 lg:py-10 lg:pb-[68px]"
        >
          <p className="eyebrow eyebrow-dark mb-3">HELLO, I&apos;M</p>

          <h1 className="text-[clamp(2.6rem,4.8vw,3.85rem)] font-extrabold leading-[1.05] tracking-[-0.04em] text-ink">
            Yishaq <span className="text-ink-muted font-semibold">Damtew</span>
          </h1>

          <p className="text-[clamp(1.3rem,2.2vw,1.75rem)] font-normal text-ink-secondary mt-2 mb-5">
            Software Developer
          </p>

          <p className="text-ink-muted text-[0.96rem] leading-[1.7] max-w-[44ch] mb-[30px]">
            I&apos;m a full-stack software developer passionate about engineering
            fast, scalable web applications, clean APIs, and reliable digital
            products with React, Node.js, and PostgreSQL.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap gap-3.5 mb-8">
            <a
              href="#projects"
              onClick={(e) => handleScrollTo(e, '#projects')}
              className="btn btn-primary"
            >
              View My Projects
              <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
            </a>
            <a
              href="#contact"
              onClick={(e) => handleScrollTo(e, '#contact')}
              className="btn btn-outline"
            >
              Hire Me
              <Code2 className="w-4 h-4" strokeWidth={2} />
            </a>
          </div>

          {/* Social Links */}
          <div className="flex items-center gap-2.5">
            <a
              href="https://github.com/yishaq-official"
              target="_blank"
              rel="noopener noreferrer"
              className="social-btn"
              aria-label="GitHub"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
              </svg>
            </a>
            <a
              href="https://linkedin.com/in/yishaq-damtew-734108361"
              target="_blank"
              rel="noopener noreferrer"
              className="social-btn"
              aria-label="LinkedIn"
            >
              in
            </a>
            <a
              href="mailto:yishaq.official@gmail.com"
              className="social-btn"
              aria-label="Email"
            >
              <Mail className="w-3.5 h-3.5" strokeWidth={2.2} />
            </a>
          </div>
        </motion.div>

        {/* Right Visual Column */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex justify-center items-end min-h-[360px] sm:min-h-[430px] lg:min-h-[460px] pb-12 lg:pb-14 pt-6"
        >
          {/* Skewed Monochrome Backdrop Shape */}
          <div
            aria-hidden="true"
            className="absolute w-[250px] sm:w-[300px] h-[300px] sm:h-[345px] bg-gradient-to-b from-[#18181b] to-[#09090b] rounded-[28px] -skew-y-[10deg] -translate-y-4 shadow-[0_24px_48px_rgba(0,0,0,0.16)] z-[1]"
          />

          {/* Real Portrait Photo */}
          <div className="relative z-[2] w-[min(330px,82%)] aspect-[4/4.35] rounded-[22px] overflow-hidden border border-border-strong bg-surface-muted shadow-[0_20px_44px_rgba(0,0,0,0.14)]">
            <img
              src="/avatar.jpg"
              alt="Portrait of Yishaq Damtew, Software Developer"
              className="w-full h-full object-cover object-top grayscale contrast-[1.06]"
            />
          </div>

          {/* Floating Code Pill */}
          <div
            aria-hidden="true"
            className="hidden sm:flex items-center gap-[7px] absolute left-0 lg:-left-3 bottom-16 z-[3] bg-[#09090b] text-[#f4f4f5] border border-[#27272a] px-3.5 py-[9px] rounded-[10px] shadow-[0_16px_36px_rgba(0,0,0,0.12)] font-mono text-[0.72rem]"
          >
            <span className="w-[7px] h-[7px] rounded-full bg-white" />
            <span className="w-[7px] h-[7px] rounded-full bg-[#a1a1aa]" />
            <span className="w-[7px] h-[7px] rounded-full bg-[#52525b]" />
            <code>const ship = () =&gt; &quot;fast&quot;;</code>
          </div>

          {/* Handwritten Note */}
          <div
            aria-hidden="true"
            className="hidden sm:block handwritten absolute right-0 lg:-right-2 top-6 lg:top-8 text-[1.35rem] lg:text-[1.45rem] -rotate-[8deg] z-[3] select-none pointer-events-none"
          >
            Building
            <br />
            Scalable
            <br />
            Software
            <svg className="w-[96px] mt-0.5" viewBox="0 0 110 16" fill="none">
              <path
                d="M3 13C34 5 74 3 107 6"
                stroke="#09090b"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </motion.div>
      </div>

      {/* Scroll Down Indicator */}
      <a
        href="#skills"
        onClick={(e) => handleScrollTo(e, '#skills')}
        className="hidden lg:flex flex-col items-center gap-1 absolute right-7 bottom-6 font-mono text-[0.65rem] uppercase tracking-[0.08em] text-center text-ink-muted hover:text-ink transition-colors leading-[1.3]"
        aria-label="Scroll down"
      >
        <span>
          Scroll
          <br />
          Down
        </span>
        <span className="text-[0.95rem] text-ink leading-none">↓</span>
      </a>
    </section>
  );
}
