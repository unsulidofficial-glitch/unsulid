import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Sun, Moon } from 'lucide-react';
import Container from '@/components/ui/Container';
import { cn } from '@/lib/utils';

export interface ShopByOccasionProps {
  className?: string;
}

export const ShopByOccasion: React.FC<ShopByOccasionProps> = ({ className }) => {
  return (
    <section
      aria-label="The Olfactory Duet"
      className={cn('w-full py-16 sm:py-24 bg-[#FBFBFA] border-b border-[#EAEAEA]', className)}
    >
      <Container>
        {/* Section Header */}
        <div className="max-w-2xl mx-auto text-center mb-12 sm:mb-16">
          <span className="text-[10px] sm:text-[11px] font-sans uppercase tracking-[0.32em] text-neutral-400 font-medium block mb-3">
            THE CHRONO-OLFACTORY WARDROBE
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-neutral-950 font-normal tracking-tight mb-4">
            Daylight Composure. Midnight Aura.
          </h2>
          <div className="w-10 h-[1px] bg-neutral-300 mx-auto mb-4" />
          <p className="font-sans text-xs sm:text-sm text-neutral-500 leading-relaxed max-w-lg mx-auto">
            A deliberate fragrance duality crafted to escort you seamlessly across the diurnal spectrum.
          </p>
        </div>

        {/* 2-Card Architectural Juxtaposition */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 max-w-5xl mx-auto">
          {/* Card 1: Daylight / High Class */}
          <div className="group relative bg-white border border-neutral-200/90 p-8 sm:p-10 flex flex-col justify-between hover:border-black transition-all duration-500 shadow-[0_4px_20px_-6px_rgba(0,0,0,0.03)]">
            <div>
              <div className="flex items-center justify-between mb-8">
                <span className="text-[10px] font-sans uppercase tracking-[0.28em] text-neutral-400 font-medium">
                  RITUAL I • DAYLIGHT
                </span>
                <Sun className="w-4 h-4 text-neutral-400" />
              </div>

              <h3 className="font-serif text-3xl sm:text-4xl text-neutral-950 font-normal tracking-tight mb-3">
                HIGH CLASS
              </h3>
              <p className="font-sans text-xs sm:text-[13px] text-neutral-600 leading-relaxed mb-6">
                Engineered for daytime presence, executive clarity, and effortless allure. Uplifting Italian citrus and French aromatics resting upon a crystalline white amber bed.
              </p>

              <div className="py-3 border-t border-neutral-100 mb-8">
                <span className="text-[9px] font-sans uppercase tracking-[0.24em] text-neutral-400 block mb-1">
                  CHARACTER
                </span>
                <span className="text-xs font-sans text-neutral-800 font-medium">
                  Luminous • Architectural • Clean Elegance
                </span>
              </div>
            </div>

            <Link
              href="/product/high-class"
              className="inline-flex items-center justify-center gap-2 w-full py-3.5 bg-neutral-950 text-white font-sans text-xs uppercase tracking-[0.2em] font-medium hover:bg-neutral-800 transition-colors"
            >
              <span>Explore High Class</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 2: Nocturnal / Black */}
          <div className="group relative bg-[#0C0C0C] text-white border border-neutral-800 p-8 sm:p-10 flex flex-col justify-between hover:border-neutral-600 transition-all duration-500 shadow-xl">
            <div>
              <div className="flex items-center justify-between mb-8">
                <span className="text-[10px] font-sans uppercase tracking-[0.28em] text-neutral-400 font-medium">
                  RITUAL II • NOCTURNAL
                </span>
                <Moon className="w-4 h-4 text-neutral-400" />
              </div>

              <h3 className="font-serif text-3xl sm:text-4xl text-white font-normal tracking-tight mb-3">
                BLACK
              </h3>
              <p className="font-sans text-xs sm:text-[13px] text-neutral-300 leading-relaxed mb-6">
                Formulated for evening mystery, intimate dinners, and celebratory twilight. An addictive, smoky confection of dark vanilla, rare woods, and earthy truffle.
              </p>

              <div className="py-3 border-t border-neutral-800 mb-8">
                <span className="text-[9px] font-sans uppercase tracking-[0.24em] text-neutral-500 block mb-1">
                  CHARACTER
                </span>
                <span className="text-xs font-sans text-neutral-200 font-medium">
                  Hypnotic • Seductive • Magnetic Shadow
                </span>
              </div>
            </div>

            <Link
              href="/product/black"
              className="inline-flex items-center justify-center gap-2 w-full py-3.5 bg-white text-neutral-950 font-sans text-xs uppercase tracking-[0.2em] font-medium hover:bg-neutral-200 transition-colors"
            >
              <span>Explore Black</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default ShopByOccasion;
