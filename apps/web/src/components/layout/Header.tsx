'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Search, User, ShoppingBag, ChevronDown, X } from 'lucide-react';
import MobileMenu from './MobileMenu';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';

export interface HeaderProps {
  cartCount?: number;
  className?: string;
}

export const Header: React.FC<HeaderProps> = ({
  cartCount: propCartCount,
  className,
}) => {
  const { cartCount: liveCount, openCartDrawer } = useCart();
  const effectiveCartCount = propCartCount !== undefined ? propCartCount : liveCount;
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/shop?search=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const shopSubmenu = [
    { label: 'All Creations', href: '/shop', desc: 'Browse active UNSULID Eau de Parfum bottles' },
    { label: 'HIGH CLASS', href: '/product/high-class', desc: 'Everyday Eau de Parfum • 50 ml • ₹1,499' },
    { label: 'BLACK', href: '/product/black', desc: 'Evening Eau de Parfum • 50 ml • ₹1,699' },
    { label: 'The Inaugural Duet', href: '/product/the-inaugural-duet', desc: '2 × 50 ml Eau de Parfum Bundle • ₹2,599' },
  ];

  const collectionsSubmenu = [
    { label: 'All Collections', href: '/collections', desc: 'Explore curated Eau de Parfum collections' },
    { label: "Men's Collection", href: '/collections/mens', desc: 'Daytime & evening EDP selections for men' },
    { label: "Women's Collection", href: '/collections/womens', desc: 'Refined everyday & evening EDP silhouettes' },
    { label: 'Unisex Collection', href: '/collections/unisex', desc: 'Versatile day-to-night Eau de Parfum wardrobe' },
    { label: 'New Releases', href: '/collections/new', desc: 'Inaugural HIGH CLASS & BLACK editions' },
  ];

  const navLinks = [
    { label: 'Maison', href: '/' },
    { label: 'Creations', href: '/shop', hasDropdown: true, dropdownKey: 'shop', items: shopSubmenu },
    { label: 'Collections', href: '/collections', hasDropdown: true, dropdownKey: 'collections', items: collectionsSubmenu },
    { label: 'Journal', href: '/journal' },
    { label: 'Philosophy', href: '/about' },
    { label: 'Concierge', href: '/contact' },
  ];

  return (
    <>
      <header
        role="banner"
        className={cn(
          'sticky top-0 z-40 w-full max-w-full transition-all duration-300 bg-[#060606]/95 backdrop-blur-md text-white border-b border-white/10',
          isScrolled && 'bg-[#060606]/98 shadow-[0_8px_30px_rgba(0,0,0,0.6)] border-white/15',
          className
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 h-20 flex items-center justify-between gap-4">
          {/* Mobile Left: Menu Toggle Button */}
          <div className="flex items-center md:hidden shrink-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="p-1.5 text-neutral-300 hover:text-white transition-all duration-150 active:scale-90"
            >
              <Menu className="w-5 h-5 stroke-[1.5]" />
            </button>
          </div>

          {/* Logo with Minimalist Editorial Typography */}
          <Link
            href="/"
            className="flex items-center gap-3 select-none group min-w-0"
            aria-label="UNSULID Haute Parfumerie"
          >
            <div className="flex flex-col items-center sm:items-start">
              <div className="flex items-center gap-1">
                <span className="font-serif text-2xl sm:text-[1.85rem] font-normal tracking-[0.24em] text-white uppercase">
                  UNSULID
                </span>
                <span className="text-[9px] text-neutral-400 font-sans -mt-2">®</span>
              </div>
              <span className="text-[7.5px] sm:text-[8.5px] tracking-[0.38em] font-sans text-neutral-400 font-medium uppercase -mt-0.5">
                HAUTE PARFUMERIE
              </span>
            </div>
          </Link>

          {/* Desktop Center: Navigation Links */}
          <nav
            aria-label="Desktop Navigation"
            className="hidden md:flex items-center gap-8 lg:gap-11"
          >
            {navLinks.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname?.startsWith(item.href);

              if (item.hasDropdown && item.items) {
                const isOpen = openDropdown === item.dropdownKey;

                return (
                  <div
                    key={item.href}
                    className="relative"
                    onMouseEnter={() => setOpenDropdown(item.dropdownKey || null)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    <Link
                      href={item.href}
                      className={cn(
                        'relative py-2 flex items-center gap-1.5 text-[11px] lg:text-xs font-sans tracking-[0.18em] uppercase font-medium transition-colors select-none',
                        isActive
                          ? 'text-white font-semibold'
                          : 'text-neutral-400 hover:text-white'
                      )}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={cn(
                          'w-3 h-3 text-neutral-400 transition-transform duration-200',
                          isOpen && 'rotate-180 text-white'
                        )}
                      />

                      {/* Active Indicator Underline */}
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-white"
                        />
                      )}
                    </Link>

                    {/* Mega / Dropdown Menu */}
                    {isOpen && (
                      <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 z-50 w-72">
                        <div className="bg-white border border-neutral-200 shadow-[0_20px_50px_rgba(0,0,0,0.45)] py-3 px-3">
                          {item.items.map((sub) => (
                            <Link
                              key={sub.label}
                              href={sub.href}
                              className="block py-2.5 px-3 hover:bg-neutral-100 transition-colors group/sub"
                            >
                              <div className="text-xs font-sans font-semibold tracking-wide text-neutral-900 group-hover/sub:text-black flex items-center justify-between">
                                <span>{sub.label}</span>
                              </div>
                              {sub.desc && (
                                <div className="text-[10px] text-neutral-500 font-sans mt-0.5 line-clamp-1">
                                  {sub.desc}
                                </div>
                              )}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'relative py-2 flex items-center gap-1 text-[11px] lg:text-xs font-sans tracking-[0.18em] uppercase font-medium transition-colors select-none',
                    isActive
                      ? 'text-white font-semibold'
                      : 'text-neutral-400 hover:text-white'
                  )}
                >
                  <span>{item.label}</span>

                  {/* Active Indicator Underline */}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-white"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Icons (Search, User, Shopping Bag) */}
          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            {/* Search Icon */}
            <button
              type="button"
              onClick={() => setIsSearchOpen((prev) => !prev)}
              aria-label="Search perfumes"
              className="p-1.5 text-neutral-300 hover:text-white transition-all duration-150 active:scale-90"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.5]" />
            </button>

            {/* Account Icon */}
            <Link
              href="/account"
              aria-label="Client Account"
              className="inline-flex p-1.5 text-neutral-300 hover:text-white transition-all duration-150 active:scale-90"
            >
              <User className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.5]" />
            </Link>

            {/* Shopping Bag Button opening Slide-Over Luxury Bag Drawer */}
            <button
              type="button"
              onClick={openCartDrawer}
              aria-label={`Shopping Bag with ${effectiveCartCount} items`}
              className="relative p-1.5 text-neutral-300 hover:text-white transition-all duration-150 active:scale-90 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.5]" />
              {effectiveCartCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 bg-[#CDF22B] text-[#08090B] text-[9px] font-sans font-bold flex items-center justify-center rounded-full"
                >
                  {effectiveCartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Expandable Search Drawer */}
        {isSearchOpen && (
          <div className="w-full bg-[#0C0C0C]/98 backdrop-blur-md border-t border-white/10 py-4 px-4 sm:px-6 transition-all duration-300">
            <div className="max-w-2xl mx-auto">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <Search className="w-4 h-4 text-neutral-400 absolute left-4" />
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search olfactory creations (e.g. HIGH CLASS, BLACK)..."
                  className="w-full bg-white border border-neutral-200 py-3 pl-11 pr-10 text-xs sm:text-sm font-sans text-neutral-900 placeholder:text-neutral-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  aria-label="Close search"
                  className="absolute right-3.5 text-neutral-500 hover:text-black"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Drawer */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        cartCount={effectiveCartCount}
      />
    </>
  );
};

export default Header;
