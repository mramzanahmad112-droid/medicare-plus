import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { PageId } from '../types';
import { MediCareLogoMark } from './BrandMark';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  cartCount: number;
  onOpenCart: () => void;
}

const PRIMARY_NAV: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'medicines', label: 'Medicines' },
  { id: 'equipment', label: 'Equipment' },
  { id: 'about', label: 'About' },
  { id: 'admin', label: 'Admin' },
];

const MOBILE_ALL_PAGES: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'medicines', label: 'Shop Medicines' },
  { id: 'equipment', label: 'Medical Equipment' },
  { id: 'prescriptions', label: 'Prescriptions' },
  { id: 'about', label: 'About Us' },
  { id: 'orders', label: 'My Orders' },
  { id: 'contact', label: 'Contact Us' },
  { id: 'admin', label: 'Admin Panel' },
];

export function Navbar({ currentPage, onNavigate, cartCount, onOpenCart }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E2ECF3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Title (Single Line) */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B74C4] rounded-md py-1"
        >
          <MediCareLogoMark className="w-7 h-7 shrink-0" />
          <span className="font-display text-lg font-bold tracking-tight text-[#0F2942]">
            MediCare <span className="text-[#0E9F58]">Plus</span>
          </span>
        </button>

        {/* Zone 2: 5 Concise Single-Line Nav Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {PRIMARY_NAV.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B74C4] rounded ${
                  active
                    ? 'text-[#0B74C4] font-semibold'
                    : 'text-[#3E566E] hover:text-[#0F2942]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#0B74C4] transition-transform duration-200 origin-left ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0B74C4] rounded-lg hover:bg-[#095FA3] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0B74C4]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>Cart</span>
            <span className="font-mono tabular-nums text-xs bg-white/20 px-1.5 py-0.5 rounded">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden p-2 rounded-lg text-[#0F2942] hover:bg-[#EEF6FB] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2ECF3] bg-white px-4 py-3">
          <div className="grid grid-cols-2 gap-1.5">
            {MOBILE_ALL_PAGES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  currentPage === item.id
                    ? 'bg-[#EEF6FB] text-[#0B74C4] font-semibold'
                    : 'text-[#3E566E] hover:bg-[#F7FAFC]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
