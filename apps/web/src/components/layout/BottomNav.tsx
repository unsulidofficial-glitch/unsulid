'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LayoutGrid, ShoppingBag, Heart, User } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface BottomNavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const bottomNavItems: BottomNavItem[] = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'Shop', href: '/shop', icon: LayoutGrid },
  { label: 'Collections', href: '/collections', icon: ShoppingBag },
  { label: 'Wishlist', href: '/account?tab=wishlist', icon: Heart },
  { label: 'Account', href: '/account', icon: User },
];

export interface BottomNavProps {
  className?: string;
}

export const BottomNav: React.FC<BottomNavProps> = ({ className }) => {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile Navigation Bar"
      className={cn(
        'fixed bottom-0 left-0 right-0 z-40 md:hidden bg-[#060606]/95 backdrop-blur-md border-t border-white/10 shadow-[0_-4px_20px_rgba(0,0,0,0.6)]',
        className
      )}
    >
      <div className="flex items-center justify-around h-16 max-w-md mx-auto px-1 pb-safe">
        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname?.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'relative flex flex-col items-center justify-center flex-1 h-full py-1 text-center transition-all duration-200 active:scale-90 select-none',
                isActive
                  ? 'text-white font-semibold'
                  : 'text-neutral-500 hover:text-white'
              )}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 w-6 h-[2px] rounded-full bg-[#CDF22B]"
                />
              )}
              <Icon
                className={cn(
                  'w-4 h-4 transition-transform duration-200',
                  isActive ? 'text-[#CDF22B] stroke-[2.2] scale-105' : 'text-neutral-500 stroke-[1.5]'
                )}
              />
              <span className="text-[10px] font-sans mt-1.5 leading-none tracking-wider uppercase font-medium">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
