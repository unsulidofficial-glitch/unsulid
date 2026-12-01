import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface HeroSectionProps {
  className?: string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ className }) => {
  return (
    <section
      aria-label="Hero Luxury Campaign"
      className={cn('relative w-full overflow-hidden bg-[#0A0A0A]', className)}
    >
      {/* ================================================================
          FULL-WIDTH CINEMATIC HERO BANNER
          High-Fashion Studio Marble Photography as Full-Bleed Background
          ================================================================ */}
      <div className="relative w-full min-h-[640px] sm:min-h-[720px] lg:min-h-[820px] flex items-center justify-center">
        {/* Full-Bleed Background Image */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <Image
            src="/images/banners/hero-quiet-luxury.jpg"
            alt="UNSULID HIGH CLASS and BLACK Haute Parfumerie Flacons on Travertine"
            fill
            priority
            unoptimized
            className="object-cover object-center select-none"
          />

          {/* Luxury Studio Ambient Vignette Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/40 pointer-events-none" />
          <div className="absolute inset-0 bg-radial-gradient pointer-events-none" />
        </div>

        {/* Centered Editorial High-Fashion Typography Overlay */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-8 text-center flex flex-col items-center py-20 sm:py-28">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-6 border border-white/20 bg-black/40 backdrop-blur-md rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C5A880]" />
            <span className="text-[10px] sm:text-[11px] font-sans uppercase tracking-[0.32em] text-white/90 font-medium">
              UNSULID • HAUTE PARFUMERIE EXTRAORDINAIRE
            </span>
          </div>

          {/* Main Cinematic Title */}
          <h1 className="font-serif text-4xl sm:text-6xl lg:text-[4.75rem] text-white font-normal leading-[1.06] tracking-tight mb-6 max-w-4xl text-balance">
            Scents That Define Your{' '}
            <span className="italic font-serif font-normal text-[#F5F2EB]">
              Presence.
            </span>
          </h1>

          {/* Hairline Gold/White Accent */}
          <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-[#C5A880] to-transparent mb-6" />

          {/* Subtitle / Description */}
          <p className="font-sans text-xs sm:text-sm lg:text-[15px] text-white/85 max-w-xl mx-auto leading-relaxed mb-10 text-balance">
            Handcrafted with 30% pure perfume oil for architectural projection, intimate sillage, and enduring elegance. Featuring the inaugural flacons: <strong className="text-white font-medium">HIGH CLASS</strong> &amp; <strong className="text-white font-medium">BLACK</strong>.
          </p>

          {/* CTAs */}
          <div className="flex items-center gap-4 flex-wrap justify-center w-full sm:w-auto">
            <Link
              href="/product/high-class"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-neutral-950 font-sans text-xs uppercase tracking-[0.2em] font-medium hover:bg-neutral-100 transition-all select-none shadow-xl hover:shadow-2xl hover:-translate-y-0.5"
            >
              <span>Explore High Class</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <Link
              href="/product/black"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-black/50 border border-white/40 text-white font-sans text-xs uppercase tracking-[0.2em] font-medium hover:bg-white hover:text-black hover:border-white transition-all select-none backdrop-blur-md shadow-xl hover:-translate-y-0.5"
            >
              <span>Experience Black</span>
            </Link>
          </div>

          {/* Flacons Snapshot Badge below buttons */}
          <div className="mt-14 inline-flex items-center gap-4 sm:gap-8 px-6 py-3 bg-black/60 backdrop-blur-md border border-white/15 rounded-none text-white text-[10px] sm:text-[11px] font-sans uppercase tracking-[0.2em]">
            <span className="flex items-center gap-1.5">
              <span className="text-[#C5A880]">01</span> HIGH CLASS (Daylight)
            </span>
            <span className="w-1 h-1 rounded-full bg-white/30" />
            <span className="flex items-center gap-1.5">
              <span className="text-[#C5A880]">02</span> BLACK (Nocturnal)
            </span>
            <span className="w-1 h-1 rounded-full bg-white/30" />
            <span className="hidden sm:inline">30% Extrait Concentration</span>
          </div>
        </div>

        {/* Bottom Floating Commitment Strip */}
        <div className="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-black/90 to-transparent py-4 px-4 border-t border-white/10 hidden md:block">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-[10px] font-sans uppercase tracking-[0.22em] text-white/70">
            <span>30% Extrait Concentration</span>
            <span>60-Day Slow Glass Maceration</span>
            <span>Optical-Grade Weighted Glass</span>
            <span>French Micro-Mist Atomizer</span>
            <span>Complimentary Courier Across India</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
