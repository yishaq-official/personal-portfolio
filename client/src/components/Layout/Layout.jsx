import Header from './Header.jsx';
import Footer from './Footer.jsx';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-ink overflow-x-hidden">
      {/* Navigation Header */}
      <Header />

      {/* Full-bleed Main Content Area (each section owns its inner .site-container) */}
      <main className="flex-grow w-full">
        {children}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
