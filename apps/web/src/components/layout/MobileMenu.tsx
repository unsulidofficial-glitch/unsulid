'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  X,
  Search,
  ChevronRight,
  User,
  ShoppingBag,
  Heart,
  Truck,
  Sparkles,
} from 'lucide-react';
import { navItems } from './DesktopNavigation';
import { cn } from '@/lib/utils';

export interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  cartCount?: number;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({
  isOpen,
  onClose,
  cartCount = 0,
}) => {
  const pathname = usePathname();

  useEffect(() => {
    if (isOpen) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const [searchQuery, setSearchQuery] = React.useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onClose();
      window.location.href = `/shop?search=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mobile Navigation Menu"
      className="fixed inset-0 z-50 md:hidden flex"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#08090B]/65 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Content */}
      <div className="relative w-full max-w-xs sm:max-w-sm h-full bg-[#FAF8F3] text-[#08090B] shadow-2xl flex flex-col z-10 overflow-y-auto">
        {/* Drawer Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#08090B]/10">
          <Link
            href="/"
            onClick={onClose}
            className="font-serif text-xl tracking-[0.25em] text-[#08090B] font-medium uppercase"
          >
            UNSULID
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[#08090B]/70 hover:text-[#08090B] hover:bg-black/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-5 pb-3">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search fragrances (e.g. HIGH CLASS)..."
              aria-label="Search fragrances"
              className="w-full bg-white border border-[#08090B]/15 rounded-full py-2.5 pl-10 pr-4 text-xs font-sans text-[#08090B] placeholder:text-[#08090B]/40 focus:outline-none focus:border-[#08090B]"
            />
            <Search className="w-4 h-4 text-[#08090B]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </form>
        </div>

        {/* Primary Navigation Links */}
        <nav className="flex-1 px-5 py-2 divide-y divide-[#08090B]/10">
          <div className="py-2 flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    'flex items-center justify-between py-3 px-3.5 rounded-xl text-xs font-sans uppercase tracking-[0.2em] transition-colors',
                    isActive
                      ? 'bg-[#08090B] text-[#FAF8F3] font-semibold'
                      : 'text-[#08090B]/80 hover:bg-white hover:text-[#08090B]'
                  )}
                >
                  <span>{item.label}</span>
                  <ChevronRight
                    className={cn('w-4 h-4', isActive ? 'text-[#FAF8F3]' : 'text-[#08090B]/40')}
                  />
                </Link>
              );
            })}
          </div>

          {/* Direct House Highlights */}
          <div className="py-4">
            <span className="text-[10px] font-mono font-semibold text-[#08090B]/55 uppercase tracking-[0.22em] px-3 block mb-2">
              Flagship &amp; House
            </span>
            <div className="flex flex-col gap-1">
              <Link
                href="/product/high-class"
                onClick={onClose}
                className="flex items-center justify-between py-2.5 px-3 rounded-xl text-xs font-sans text-[#08090B] hover:bg-white"
              >
                <span className="font-medium">HIGH CLASS (50 ml EDP)</span>
                <span className="text-[10px] font-mono text-[#08090B]/60 uppercase">Core</span>
              </Link>
              <Link
                href="/archive"
                onClick={onClose}
                className="flex items-center justify-between py-2.5 px-3 rounded-xl text-xs font-sans text-[#08090B] hover:bg-white"
              >
                <span className="font-medium">The Private Circle &amp; 4K Milestone</span>
                <span className="text-[10px] font-mono text-[#08090B]/60 uppercase">Cycles</span>
              </Link>
              <Link
                href="/journal"
                onClick={onClose}
                className="flex items-center justify-between py-2.5 px-3 rounded-xl text-xs font-sans text-[#08090B] hover:bg-white"
              >
                <span className="font-medium">Fragrance Journal</span>
                <span className="text-[10px] font-mono text-[#08090B]/60 uppercase">Read</span>
              </Link>
            </div>
          </div>

          {/* Wishlist, Account, Tracking & Bag */}
          <div className="py-4 flex flex-col gap-1.5">
            <Link
              href="/account?tab=wishlist"
              onClick={onClose}
              className="flex items-center gap-3 py-2.5 px-3 rounded-xl text-xs font-sans text-[#08090B] hover:bg-white transition-colors"
            >
              <Heart className="w-4 h-4 text-[#08090B]/70" />
              <span>Saved Wishlist</span>
            </Link>
            <Link
              href="/account"
              onClick={onClose}
              className="flex items-center gap-3 py-2.5 px-3 rounded-xl text-xs font-sans text-[#08090B] hover:bg-white transition-colors"
            >
              <User className="w-4 h-4 text-[#08090B]/70" />
              <span>My Account</span>
            </Link>
            <Link
              href="/track-order"
              onClick={onClose}
              className="flex items-center gap-3 py-2.5 px-3 rounded-xl text-xs font-sans text-[#08090B] hover:bg-white transition-colors"
            >
              <Truck className="w-4 h-4 text-[#08090B]/70" />
              <span>Track Order</span>
            </Link>
            <Link
              href="/cart"
              onClick={onClose}
              className="flex items-center justify-between py-2.5 px-3 rounded-xl text-xs font-sans text-[#08090B] hover:bg-white transition-colors"
            >
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-4 h-4 text-[#08090B]/70" />
                <span>Shopping Bag</span>
              </div>
              {cartCount > 0 && (
                <span className="px-2 py-0.5 text-[10px] font-bold bg-[#08090B] text-[#FAF8F3] rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </nav>

        {/* Drawer Footer */}
        <div className="p-5 border-t border-[#08090B]/10 bg-white/70">
          <div className="flex items-center gap-2 text-xs text-[#08090B] font-sans font-medium mb-1">
            <Sparkles className="w-3.5 h-3.5 text-[#08090B] shrink-0" />
            <span>UNSULID® Direct-to-Consumer</span>
          </div>
          <p className="text-[10px] font-mono text-[#08090B]/55 tracking-wider uppercase">
            Road to 4,000 Bottles • Surat Atelier
          </p>
        </div>
      </div>
    </div>
  );
};

export default MobileMenu;
