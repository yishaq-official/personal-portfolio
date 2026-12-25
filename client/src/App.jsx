import { useEffect } from 'react';
import Layout from './components/Layout/Layout.jsx';
import Hero from './components/Sections/Hero.jsx';
import Skills from './components/Sections/Skills.jsx';
import About from './components/Sections/About.jsx';
import Experience from './components/Sections/Experience.jsx';
import Projects from './components/Sections/Projects.jsx';
import Contact from './components/Sections/Contact.jsx';

function App() {
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    if (!window.location.hash) {
      window.requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: 'auto' }));
    }
  }, []);

  return (
    <Layout>
      {/* Hero Section (Full-bleed) */}
      <Hero />

      {/* Skills Section (Full-bleed) */}
      <Skills />

      {/* About Section */}
      <div className="site-container">
        <About />
      </div>

      {/* Experience Section */}
      <div className="site-container">
        <Experience />
      </div>

      {/* Projects Gallery Section */}
      <div className="site-container">
        <Projects />
      </div>

      {/* Contact Form Section */}
      <div className="site-container">
        <Contact />
      </div>
    </Layout>
  );
}

export default App;
