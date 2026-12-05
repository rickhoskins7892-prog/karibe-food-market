/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { StoreAssistantWidget } from './components/StoreAssistantWidget';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { PageRoute, PillarId } from './types/store';

const VALID_PAGES: PageRoute[] = [
  'home',
  'products',
  'about',
  'contact',
  'admin',
];

function getPageFromLocation(): PageRoute {
  const cleanPath = window.location.pathname
    .replace(/\/+$/, '')
    .toLowerCase();
  if (cleanPath === '/admin') {
    return 'admin';
  }
  const cleanHash = window.location.hash
    .replace(/^#\/?/, '')
    .toLowerCase() as PageRoute;
  return VALID_PAGES.includes(cleanHash) ? cleanHash : 'home';
}

export default function App() {
  const [currentPage, setCurrentPage] =
    useState<PageRoute>(getPageFromLocation);
  const [selectedCategory, setSelectedCategory] = useState<PillarId | 'all'>(
    'all'
  );

  useEffect(() => {
    const syncFromLocation = () => {
      setCurrentPage(getPageFromLocation());
    };
    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, []);

  const handleNavigate = (page: PageRoute, category?: PillarId) => {
    if (page === 'products') {
      setSelectedCategory(category ?? 'all');
    } else {
      setSelectedCategory('all');
    }
    setCurrentPage(page);

    if (page === 'admin') {
      window.history.pushState(null, '', '/admin');
    } else {
      const targetUrl = page === 'home' ? '/' : `/#${page}`;
      if (window.location.pathname !== '/') {
        window.history.pushState(null, '', targetUrl);
      } else {
        window.location.hash = page === 'home' ? '' : `#${page}`;
      }
    }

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
        {currentPage === 'admin' && <AdminPage onNavigate={handleNavigate} />}
      </main>

      <Footer onNavigate={handleNavigate} />
      {currentPage !== 'admin' && (
        <StoreAssistantWidget onNavigate={handleNavigate} />
      )}
    </div>
  );
}
