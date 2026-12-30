import { useState, useEffect } from 'react';
import { Menu, X, Download } from 'lucide-react';

const NAV_LINKS = [
  { name: 'Home', href: '#home' },
  { name: 'About', href: '#about' },
  { name: 'Skills', href: '#skills' },
  { name: 'Experience', href: '#experience' },
  { name: 'Projects', href: '#projects' },
  { name: 'Contact', href: '#contact' },
];

const RESUME_HREF = '/Yishaq_Damtew_CV.pdf';
const RESUME_FILENAME = 'Yishaq_Damtew_CV.pdf';

export default function Header() {
  const [activeHref, setActiveHref] = useState('#home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const updateActiveSection = () => {
      const scrollY = window.scrollY + 140;
      let current = '#home';

      for (const link of NAV_LINKS) {
        const el = document.querySelector(link.href);
        if (el && el.offsetTop <= scrollY) {
          current = link.href;
        }
      }

      setActiveHref(current);
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    return () => window.removeEventListener('scroll', updateActiveSection);
  }, []);

  const handleLinkClick = (e, href) => {
    const element = document.querySelector(href);
    setMobileMenuOpen(false);

    if (element) {
      e.preventDefault();
      const headerOffset = 76;
      const offsetPosition = element.getBoundingClientRect().top + window.scrollY - headerOffset;
      setActiveHref(href);
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/88 backdrop-blur-md border-b border-border-line">
      <div className="site-container h-[76px] flex items-center justify-between gap-5">
        {/* Brand */}
        <a
          href="#home"
          onClick={(e) => handleLinkClick(e, '#home')}
          className="group flex items-center gap-3 shrink-0"
          aria-label="Yishaq Damtew — Home"
        >
          <span className="w-9 h-9 rounded-[10px] overflow-hidden border border-border-line bg-black shrink-0 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            <img
              src="/logo.jpg"
              alt="YD logo"
              className="w-full h-full object-cover scale-[1.45] grayscale contrast-125 group-hover:grayscale-0 transition-all duration-300"
            />
          </span>
          <span className="flex flex-col leading-[1.15]">
            <strong className="text-[0.9rem] font-bold text-ink">Yishaq Damtew</strong>
            <small className="text-[0.7rem] text-ink-muted">Software Developer</small>
          </span>
        </a>

        {/* Primary Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-[30px]" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const isActive = activeHref === link.href;
            return (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className={`relative py-1.5 text-[0.86rem] transition-colors duration-200 ${
                  isActive
                    ? 'text-ink font-semibold'
                    : 'text-ink-muted font-medium hover:text-ink'
                }`}
              >
                {link.name}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[2px] h-[1.5px] bg-ink"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={RESUME_HREF}
            download={RESUME_FILENAME}
            className="btn btn-primary btn-sm hidden sm:inline-flex"
          >
            Download Resume
            <Download className="w-3.5 h-3.5" strokeWidth={2.4} />
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden w-9 h-9 rounded-full border border-border-strong bg-white flex items-center justify-center text-ink hover:bg-ink hover:text-white hover:border-ink transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-border-line shadow-md">
          <nav className="site-container py-5 flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => {
              const isActive = activeHref === link.href;
              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className={`py-2.5 px-3 rounded-lg text-[0.92rem] transition-colors ${
                    isActive
                      ? 'bg-surface-muted text-ink font-semibold'
                      : 'text-ink-muted hover:bg-surface-soft hover:text-ink font-medium'
                  }`}
                >
                  {link.name}
                </a>
              );
            })}

            <a
              href={RESUME_HREF}
              download={RESUME_FILENAME}
              className="btn btn-primary btn-sm mt-3 w-full sm:hidden"
            >
              Download Resume
              <Download className="w-3.5 h-3.5" strokeWidth={2.4} />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
