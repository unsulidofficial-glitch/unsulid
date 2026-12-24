'use client';

import React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export interface FlagshipStorefrontArchitecturalProps {
  /** 0 = doors closed resting facade; 0..1 = sliding central doors parting during entry */
  doorOpenProgress?: number;
  /** Pointer parallax offset on idle hover */
  pointerShift?: { x: number; y: number };
  className?: string;
}

export const FlagshipStorefrontArchitectural: React.FC<FlagshipStorefrontArchitecturalProps> = ({
  doorOpenProgress = 0,
  pointerShift = { x: 0, y: 0 },
  className,
}) => {
  const clampedDoor = Math.max(0, Math.min(1, doorOpenProgress));

  return (
    <div
      className={cn(
        'relative w-full h-full overflow-hidden bg-[#16171B] select-none flex flex-col justify-between',
        className
      )}
    >
      {/* REAL STORE INTERIOR SEEN THROUGH THE FULL-WIDTH FLOOR-TO-CEILING GLASS */}
      <div
        className="absolute inset-x-0 top-[14%] bottom-[13%] overflow-hidden bg-[#EDE8DF]"
        style={{
          transform: `translate3d(${pointerShift.x * -0.3}px, ${pointerShift.y * -0.25}px, 0) scale(1.03)`,
        }}
      >
        <Image
          src="/images/store/boutique-interior-360.jpg"
          alt="Inside UNSULID Flagship Perfume Boutique"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        {/* Subtle depth tint only along extreme perimeter so interior shelves & centerpiece look deep */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#08090B]/28 via-transparent to-[#08090B]/20 pointer-events-none" />
      </div>

      {/* ARCHITECTURAL STOREFRONT STEEL & GLASS BAYS */}
      <div className="relative z-10 flex flex-col w-full h-full pointer-events-none">
        {/* TOP MATTE BLACK FASCIA HEADER WITH CLEAN UNSULID SIGNAGE */}
        <div className="h-[19%] min-h-[58px] w-full bg-[#090A0D] border-b border-white/15 flex items-center justify-between px-4 sm:px-8 relative shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
          {/* Side limestone pier caps */}
          <div className="hidden sm:flex items-center gap-2 text-[8.5px] font-mono uppercase tracking-[0.28em] text-[#FAF8F3]/50">
            <span>NO. 01</span>
            <span>•</span>
            <span>ATELIER</span>
          </div>

          <div className="mx-auto flex flex-col items-center justify-center">
            <span className="font-serif text-xl sm:text-3xl md:text-4xl font-semibold tracking-[0.44em] pl-[0.44em] text-[#FAF8F3] leading-none">
              UNSULID
            </span>
            <span className="mt-1 font-mono text-[7px] sm:text-[8.5px] uppercase tracking-[0.36em] pl-[0.36em] text-[#FAF8F3]/60">
              HAUTE PARFUMERIE
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-[8.5px] font-mono uppercase tracking-[0.28em] text-[#FAF8F3]/50">
            <span>SURAT</span>
            <span>•</span>
            <span>FLAGSHIP</span>
          </div>
        </div>

        {/* MIDDLE FLOOR-TO-CEILING GLASS PANELS & PARTING CENTER ENTRANCE DOORS */}
        <div className="flex-1 flex items-stretch relative overflow-hidden">
          {/* Left Limestone Building Pier */}
          <div className="w-[4.5%] sm:w-[5.5%] bg-gradient-to-b from-[#DDD6C8] to-[#C8C0B0] border-r-2 border-[#090A0D] shrink-0" />

          {/* Left Glass Display Window */}
          <div className="w-[22%] border-r-[3px] border-[#090A0D] relative overflow-hidden bg-gradient-to-br from-white/10 via-transparent to-black/15">
            <div className="absolute -inset-y-8 -left-1/4 w-1/2 rotate-12 bg-gradient-to-r from-transparent via-white/12 to-transparent" />
            {/* Thin horizontal transom bar */}
            <div className="absolute top-[18%] inset-x-0 h-[2px] bg-[#090A0D]/75" />
          </div>

          {/* CENTER DOUBLE SLIDING GLASS DOORS (Centered x = 50% for drone entry!) */}
          <div className="flex-1 flex relative overflow-hidden border-r-[3px] border-[#090A0D]">
            {/* Left Sliding Glass Door Leaf */}
            <div
              className="w-1/2 h-full border-r border-[#090A0D]/80 bg-gradient-to-br from-white/10 via-transparent to-[#090A0D]/12 relative transition-transform duration-150 ease-linear"
              style={{ transform: `translateX(-${(clampedDoor * 102).toFixed(2)}%)` }}
            >
              <div className="absolute top-[18%] inset-x-0 h-[2px] bg-[#090A0D]/70" />
              {/* Sleek matte black door pull handle */}
              <div className="absolute right-2 sm:right-3 top-[46%] bottom-[32%] w-[3px] sm:w-[4px] rounded-full bg-[#090A0D] shadow-sm" />
              <div className="hidden sm:block absolute inset-y-0 right-0 w-px bg-white/30" />
            </div>

            {/* Right Sliding Glass Door Leaf */}
            <div
              className="w-1/2 h-full border-l border-[#090A0D]/80 bg-gradient-to-bl from-white/10 via-transparent to-[#090A0D]/12 relative transition-transform duration-150 ease-linear"
              style={{ transform: `translateX(${(clampedDoor * 102).toFixed(2)}%)` }}
            >
              <div className="absolute top-[18%] inset-x-0 h-[2px] bg-[#090A0D]/70" />
              <div className="absolute left-2 sm:left-3 top-[46%] bottom-[32%] w-[3px] sm:w-[4px] rounded-full bg-[#090A0D] shadow-sm" />
              <div className="hidden sm:block absolute inset-y-0 left-0 w-px bg-white/30" />
            </div>
          </div>

          {/* Right Glass Display Window */}
          <div className="w-[22%] border-r-2 border-[#090A0D] relative overflow-hidden bg-gradient-to-bl from-white/10 via-transparent to-black/15">
            <div className="absolute -inset-y-8 -right-1/4 w-1/2 -rotate-12 bg-gradient-to-l from-transparent via-white/12 to-transparent" />
            <div className="absolute top-[18%] inset-x-0 h-[2px] bg-[#090A0D]/75" />
          </div>

          {/* Right Limestone Building Pier */}
          <div className="w-[4.5%] sm:w-[5.5%] bg-gradient-to-b from-[#DDD6C8] to-[#C8C0B0] shrink-0" />
        </div>

        {/* BOTTOM PAVED STONE STREET PROMENADE & THRESHOLD STEPS */}
        <div
          className="h-[14%] min-h-[40px] w-full bg-gradient-to-b from-[#D2CAB9] via-[#BEB5A3] to-[#A49B89] border-t-2 border-[#090A0D] relative flex items-center justify-center"
        >
          {/* Subtle central warm store spill reflection across promenade stones */}
          <div
            className="w-[48%] h-full bg-gradient-to-b from-[#FAF6EE]/45 to-transparent"
          />
          <div className="absolute inset-x-0 top-1/2 h-px bg-[#090A0D]/12" />
        </div>
      </div>
    </div>
  );
};

export default FlagshipStorefrontArchitectural;
