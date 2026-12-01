'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeft, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_STACK_KEY = 'unsulid_nav_stack';
const MAX_NAV_STACK = 25;

function readNavStack(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(NAV_STACK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((p): p is string => typeof p === 'string' && p.startsWith('/'))
      : [];
  } catch {
    return [];
  }
}

function writeNavStack(stack: string[]) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(NAV_STACK_KEY, JSON.stringify(stack.slice(-MAX_NAV_STACK)));
  } catch {
    // Ignore storage quota / private-mode restrictions
  }
}

export default function SideBackHomeNav() {
  const pathname = usePathname();
  const router = useRouter();

  // Record only in-app storefront/account routes so external OAuth redirects (Google)
  // never enter our back-button history.
  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin') || pathname.startsWith('/api')) {
      return;
    }
    const stack = readNavStack();
    if (stack[stack.length - 1] !== pathname) {
      stack.push(pathname);
      writeNavStack(stack);
    }
  }, [pathname]);

  // Hide on Homepage and Admin Panel routes
  if (!pathname || pathname === '/' || pathname.startsWith('/admin')) {
    return null;
  }

  // Product pages render the main Header + AnnouncementBar at top
  const hasTopStoreHeader = pathname.startsWith('/product');

  const handleBack = () => {
    const stack = readNavStack();
    // Pop current page (and any consecutive duplicates)
    while (stack.length > 0 && stack[stack.length - 1] === pathname) {
      stack.pop();
    }
    const previousInAppRoute = stack[stack.length - 1];
    writeNavStack(stack);

    if (previousInAppRoute && previousInAppRoute !== pathname) {
      router.push(previousInAppRoute);
    } else {
      router.push('/');
    }
  };

  return (
    <>
      {/* Desktop Left-Side Floating Navigation (Arrow Back + Home) */}
      <nav
        aria-label="Quick side navigation"
        className={cn(
          'hidden md:flex flex-col items-center gap-1.5 p-1.5 rounded-full fixed left-4 lg:left-6 z-40',
          'bg-white/95 backdrop-blur-md border border-[#E6D9C9] shadow-[0_8px_24px_rgba(91,15,24,0.12)]',
          hasTopStoreHeader ? 'top-32' : 'top-6'
        )}
      >
        <button
          type="button"
          onClick={handleBack}
          aria-label="Go back"
          title="Go Back"
          className="group relative w-10 h-10 rounded-full flex items-center justify-center text-[#5B0F18] hover:bg-[#5B0F18] hover:text-[#F8F1E7] active:scale-95 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 stroke-[2]" />
          <span className="pointer-events-none opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all absolute left-full ml-3 px-2.5 py-1 rounded-full bg-[#24060A] text-[#F8F1E7] text-[11px] font-sans font-medium whitespace-nowrap shadow-md">
            Back
          </span>
        </button>

        <div className="w-6 h-px bg-[#E6D9C9]" aria-hidden="true" />

        <Link
          href="/"
          aria-label="Go to Home"
          title="Home"
          className="group relative w-10 h-10 rounded-full flex items-center justify-center text-[#5B0F18] hover:bg-[#5B0F18] hover:text-[#F8F1E7] active:scale-95 transition-all"
        >
          <Home className="w-4 h-4 stroke-[2]" />
          <span className="pointer-events-none opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all absolute left-full ml-3 px-2.5 py-1 rounded-full bg-[#24060A] text-[#F8F1E7] text-[11px] font-sans font-medium whitespace-nowrap shadow-md">
            Home
          </span>
        </Link>
      </nav>

      {/* Mobile Top-Left Bar for Store & Account Pages without Main Header */}
      {!hasTopStoreHeader && (
        <nav
          aria-label="Mobile back and home navigation"
          className="md:hidden sticky top-0 z-40 w-full bg-[#F8F1E7]/95 backdrop-blur-md border-b border-[#E6D9C9]/80 px-3 py-2.5 flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleBack}
              aria-label="Go back"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E6D9C9] text-xs font-sans font-medium text-[#5B0F18] hover:bg-[#5B0F18] hover:text-[#F8F1E7] active:scale-95 transition-all shadow-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            <Link
              href="/"
              aria-label="Go to Home"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E6D9C9] text-xs font-sans font-medium text-[#5B0F18] hover:bg-[#5B0F18] hover:text-[#F8F1E7] active:scale-95 transition-all shadow-xs"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
          </div>

          <Link
            href="/"
            className="font-serif text-sm tracking-[0.14em] text-[#5B0F18] font-medium pr-1"
          >
            UNSULID<span className="text-[9px] align-top">®</span>
          </Link>
        </nav>
      )}
    </>
  );
}
