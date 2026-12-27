import { useState, useEffect } from 'react';
import { ArrowUp, Mail } from 'lucide-react';

const FOOTER_LINKS = [
  { name: 'Home', href: '#home' },
  { name: 'About', href: '#about' },
  { name: 'Skills', href: '#skills' },
  { name: 'Experience', href: '#experience' },
  { name: 'Projects', href: '#projects' },
  { name: 'Contact', href: '#contact' },
];

export default function Footer() {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const checkScrollTop = () => setShowScrollTop(window.scrollY > 300);
    window.addEventListener('scroll', checkScrollTop, { passive: true });
    return () => window.removeEventListener('scroll', checkScrollTop);
  }, []);

  const handleLinkClick = (e, href) => {
    const element = document.querySelector(href);
    if (element) {
      e.preventDefault();
      const offsetPosition = element.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-border-line pt-10 pb-7">
      <div className="site-container">
        {/* Top Row */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-7 border-b border-border-line text-center md:text-left">
          <a
            href="#home"
            onClick={(e) => handleLinkClick(e, '#home')}
            className="group flex items-center gap-3 shrink-0"
            aria-label="Yishaq Damtew — Back to top"
          >
            <span className="w-9 h-9 rounded-[10px] overflow-hidden border border-border-line bg-black shrink-0 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
              <img
                src="/logo.jpg"
                alt="YD logo"
                className="w-full h-full object-cover scale-[1.45] grayscale contrast-125 group-hover:grayscale-0 transition-all duration-300"
              />
            </span>
            <span className="flex flex-col leading-[1.15] text-left">
              <strong className="text-[0.9rem] font-bold text-ink">Yishaq Damtew</strong>
              <small className="text-[0.7rem] text-ink-muted">Software Developer</small>
            </span>
          </a>

          <nav className="flex flex-wrap items-center justify-center gap-x-[26px] gap-y-2" aria-label="Footer">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className="text-[0.84rem] text-ink-muted hover:text-ink transition-colors duration-200"
              >
                {link.name}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href="https://github.com/yishaq-official"
              target="_blank"
              rel="noopener noreferrer"
              className="social-btn"
              aria-label="GitHub"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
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
        </div>

        {/* Bottom Row */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-2 pt-5 text-[0.78rem] text-ink-muted text-center">
          <p>© {currentYear} Yishaq Damtew. All rights reserved.</p>
          <p>
            Built with <span className="text-ink">♥</span> and clean code.
          </p>
        </div>
      </div>

      {/* Back to Top Button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-40 w-10 h-10 rounded-full bg-ink text-white hover:bg-[#27272a] shadow-md hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center cursor-pointer"
          aria-label="Back to top"
          title="Back to top"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </footer>
  );
}
