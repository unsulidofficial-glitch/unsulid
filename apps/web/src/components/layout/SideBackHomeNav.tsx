'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeft, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SideBackHomeNav() {
  const pathname = usePathname();
  const router = useRouter();

  // Hide on Homepage and Admin Panel routes
  if (!pathname || pathname === '/' || pathname.startsWith('/admin')) {
    return null;
  }

  // Product pages render the main Header + AnnouncementBar at top
  const hasTopStoreHeader = pathname.startsWith('/product');

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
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
