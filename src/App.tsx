/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { StoreAssistantWidget } from './components/StoreAssistantWidget';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { PageRoute, PillarId } from './types/store';

const VALID_PAGES: PageRoute[] = ['home', 'products', 'about', 'contact'];

function getInitialPage(): PageRoute {
  const hash = window.location.hash.replace('#', '').toLowerCase() as PageRoute;
  return VALID_PAGES.includes(hash) ? hash : 'home';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>(getInitialPage);
  const [selectedCategory, setSelectedCategory] = useState<PillarId | 'all'>(
    'all'
  );

  useEffect(() => {
    const handleHashChange = () => {
      const next = window.location.hash
        .replace('#', '')
        .toLowerCase() as PageRoute;
      if (VALID_PAGES.includes(next)) {
        setCurrentPage(next);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = (page: PageRoute, category?: PillarId) => {
    if (page === 'products') {
      setSelectedCategory(category ?? 'all');
    } else {
      setSelectedCategory('all');
    }
    setCurrentPage(page);
    window.location.hash = page === 'home' ? '' : `#${page}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8F6] text-[#0F1F16]">
      <Header currentPage={currentPage} onNavigate={handleNavigate} />

      <main className="flex-1">
        {currentPage === 'home' && <HomePage onNavigate={handleNavigate} />}
        {currentPage === 'products' && (
          <ProductsPage
            initialCategory={selectedCategory}
            onNavigate={handleNavigate}
          />
        )}
        {currentPage === 'about' && <AboutPage onNavigate={handleNavigate} />}
        {currentPage === 'contact' && <ContactPage />}
      </main>

      <Footer onNavigate={handleNavigate} />
      <StoreAssistantWidget onNavigate={handleNavigate} />
    </div>
  );
}
