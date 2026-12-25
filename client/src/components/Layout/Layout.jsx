import Header from './Header.jsx';
import Footer from './Footer.jsx';

export default function Layout({ children }) {
  return (
    <div className="relative min-h-screen flex flex-col bg-bg-site text-text-primary overflow-x-hidden">
      <div className="app-atmosphere" />

      {/* Navigation Header */}
      <Header />

      {/* Main Content Area */}
      <main className="flex-grow relative z-10 w-full max-w-7xl mx-auto px-6">
        {children}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
