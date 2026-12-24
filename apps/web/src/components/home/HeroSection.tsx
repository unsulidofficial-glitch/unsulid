'use client';

import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import Container from '@/components/ui/Container';
import TiltCard from '@/components/motion/TiltCard';
import FlagshipStorefrontArchitectural from '@/components/store/FlagshipStorefrontArchitectural';
import { useStoreEntrance } from '@/context/StoreEntranceContext';
import { ProductDetailData, productsData } from '@/data/products';
import { cn } from '@/lib/utils';

export interface HeroSectionProps {
  product?: ProductDetailData;
  className?: string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  product = productsData['high-class'],
  className,
}) => {
  const [pointerShift, setPointerShift] = useState({ x: 0, y: 0 });
  const [isCardHovered, setIsCardHovered] = useState(false);
  const { triggerEntrance, isEntering } = useStoreEntrance();

  const handleMouseMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
    setPointerShift({ x: nx, y: ny });
  };

  return (
    <section
      aria-label="UNSULID Flagship Boutique Entrance"
      onPointerMove={handleMouseMove}
      onPointerLeave={() => {
        setPointerShift({ x: 0, y: 0 });
        setIsCardHovered(false);
      }}
      className={cn(
        'relative w-full overflow-hidden bg-[#FAF8F3] text-[#08090B] border-b border-[#08090B]/10',
        className
      )}
    >
      <Container className="py-6 sm:py-10 lg:py-12 relative z-10">
        <div className="max-w-6xl mx-auto flex flex-col items-center text-center">
          {/* Minimal Editorial Eyebrow */}
          <div data-reveal="" className="inline-flex items-center gap-2.5 mb-2">
            <span className="w-2 h-2 rounded-full bg-[#08090B]" />
            <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.28em] text-[#08090B]/65 font-semibold">
              UNSULID® FLAGSHIP BOUTIQUE • SURAT
            </span>
          </div>

          <h1
            data-reveal=""
            style={{ transitionDelay: '60ms' }}
            className="font-serif text-3xl sm:text-5xl lg:text-[3.25rem] text-[#08090B] font-semibold leading-[1.06] tracking-tight mb-5 sm:mb-7"
          >
            Welcome to the Maison.
          </h1>

          {/* Large Roadside Flagship Storefront Building */}
          <div
            data-reveal="zoom"
            style={{ transitionDelay: '120ms' }}
            className="w-full"
          >
            <TiltCard
              maxTilt={1.8}
              className="rounded-3xl shadow-[0_28px_80px_rgba(8,9,11,0.2)] border border-[#08090B]/20 overflow-hidden bg-[#090A0D]"
            >
              <button
                type="button"
                onMouseEnter={() => setIsCardHovered(true)}
                onMouseLeave={() => setIsCardHovered(false)}
                onClick={() => triggerEntrance('/shop')}
                disabled={isEntering}
                aria-label="Enter the UNSULID 360 degree flagship store"
                className="group block relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden bg-[#090A0D] cursor-pointer text-left"
              >
                <FlagshipStorefrontArchitectural
                  doorOpenProgress={isCardHovered ? 0.14 : 0}
                  pointerShift={pointerShift}
                />
              </button>
            </TiltCard>
          </div>

          {/* Primary Button Directly Below Building (No Overlapping Image Over Button) */}
          <div
            data-reveal=""
            style={{ transitionDelay: '200ms' }}
            className="mt-7 sm:mt-8 flex flex-col items-center gap-3"
          >
            <button
              type="button"
              onClick={() => triggerEntrance('/shop')}
              disabled={isEntering}
              className="luxury-sheen-btn group inline-flex items-center justify-center gap-3 px-11 py-4 rounded-full bg-[#08090B] text-[#FAF8F3] font-mono text-xs sm:text-[13px] uppercase tracking-[0.22em] font-semibold hover:bg-[#17191E] transition-all shadow-[0_14px_35px_rgba(8,9,11,0.22)] active:scale-95 cursor-pointer disabled:opacity-70"
            >
              <span>Enter The Store</span>
              <ArrowRight className="w-4 h-4 text-[#FAF8F3] transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            <span className="text-[10.5px] font-mono uppercase tracking-[0.2em] text-[#08090B]/55">
              {product.name} • Step Inside Our Roadside 360° Flagship Store
            </span>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default HeroSection;
