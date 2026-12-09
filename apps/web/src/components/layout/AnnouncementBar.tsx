'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export interface AnnouncementBarProps {
  message?: string;
  className?: string;
}

export const AnnouncementBar: React.FC<AnnouncementBarProps> = ({
  message = 'COMPLIMENTARY EXPRESS SHIPPING OVER ₹999 • UNSULID HIGH CLASS (50 ML EDP) • BATCH 01 NOW LIVE',
  className,
}) => {
  const pathname = usePathname();
  if (pathname?.startsWith('/archive')) {
    return null;
  }

  return (
    <aside
      aria-label="Atelier Announcement"
      className={cn(
        'w-full max-w-full bg-[#0C0C0C] text-[#E5E5E5] py-2 px-4 border-b border-white/5 relative z-40 select-none overflow-hidden',
        className
      )}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-center text-center">
        <span className="text-[10px] sm:text-[11px] font-sans tracking-[0.22em] uppercase font-medium text-neutral-300 truncate">
          {message}
        </span>
      </div>
    </aside>
  );
};

export default AnnouncementBar;
