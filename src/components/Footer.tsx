import React from 'react';
import { Clock, MapPin, Phone } from 'lucide-react';
import { STORE_INFO } from '../data/storeData';
import { PageRoute } from '../types/store';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-white/10 bg-[#07170E] text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          {/* Brand & Tagline */}
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-white">
              {STORE_INFO.name}
            </h2>
            <p className="mt-2 text-base font-semibold text-[#F5C518]">
              {STORE_INFO.taglineCreole}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#C2D8C8]">
              {STORE_INFO.subheadlineCreole} · {STORE_INFO.subheadlineEnglish}
            </p>
            <p className="mt-1.5 text-xs font-medium text-[#9BB7A4]">
              ¡El sabor del Caribe cerca de tu hogar! · English · Kreyòl · Español
            </p>
          </div>

          {/* Visit & Hours */}
          <div className="space-y-3 text-sm">
            <h3 className="font-display text-base font-bold text-white">
              Visit &amp; Store Hours
            </h3>
            <div className="flex items-start gap-2.5 text-[#D3E3D8]">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]"
                aria-hidden="true"
              />
              <a
                href={STORE_INFO.directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#F5C518] transition-colors"
              >
                {STORE_INFO.fullAddress}
              </a>
            </div>
            <div className="flex items-center gap-2.5 text-[#D3E3D8]">
              <Phone
                className="h-4 w-4 shrink-0 text-[#F5C518]"
                aria-hidden="true"
              />
              <a
                href={STORE_INFO.phoneHref}
                className="font-semibold text-white hover:text-[#F5C518] transition-colors tabular-nums"
              >
                {STORE_INFO.phoneDisplay}
              </a>
            </div>
            <div className="flex items-center gap-2.5 text-[#D3E3D8]">
              <Clock
                className="h-4 w-4 shrink-0 text-[#10B981]"
                aria-hidden="true"
              />
              <span>{STORE_INFO.hoursFull}</span>
            </div>
          </div>

          {/* Quick Page Links */}
          <div>
            <h3 className="font-display text-base font-bold text-white">
              Explore the Store
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm text-[#D3E3D8]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#F5C518] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('products')}
                  className="hover:text-[#F5C518] transition-colors cursor-pointer"
                >
                  Products &amp; Aisles
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#F5C518] transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#F5C518] transition-colors cursor-pointer"
                >
                  Contact &amp; Visit Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="text-[#9BB7A4] hover:text-[#F5C518] transition-colors cursor-pointer"
                >
                  Store Admin
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#9BB7A4] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {STORE_INFO.name} · Bradenton, FL
          </p>
          <p className="font-medium text-[#F5C518]">
            {STORE_INFO.taglineCreole}
          </p>
        </div>
      </div>
    </footer>
  );
};
