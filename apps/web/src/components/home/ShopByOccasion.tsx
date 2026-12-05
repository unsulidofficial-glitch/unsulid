import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Sun, Moon } from 'lucide-react';
import Container from '@/components/ui/Container';
import TiltCard from '@/components/motion/TiltCard';
import { cn } from '@/lib/utils';

export interface ShopByOccasionProps {
  className?: string;
}

export const ShopByOccasion: React.FC<ShopByOccasionProps> = ({ className }) => {
  return (
    <section
      aria-label="The Olfactory Duet"
      className={cn('w-full py-16 sm:py-24 bg-[#FAF8F3] text-[#08090B] border-b border-[#08090B]/10', className)}
    >
      <Container>
        {/* Section Header */}
        <div
          data-reveal=""
          className="max-w-2xl mx-auto text-center mb-12 sm:mb-16"
        >
          <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.28em] text-[#08090B]/60 font-semibold mb-3">
            <span className="w-2 h-2 rounded-full bg-[#CDF22B] animate-unsulid-dot" />
            <span>THE CHRONO-OLFACTORY WARDROBE</span>
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#08090B] font-semibold tracking-tight mb-4">
            Daylight Composure. Midnight Aura
            <span className="inline-block w-2 h-2 rounded-full bg-[#CDF22B] ml-1.5" />
          </h2>
          <p className="font-sans text-xs sm:text-sm text-[#08090B]/65 leading-relaxed max-w-lg mx-auto">
            A deliberate fragrance duality crafted to escort you seamlessly across the diurnal spectrum.
          </p>
        </div>

        {/* 2-Card Contrast Juxtaposition — Soft Ivory vs Midnight Black + Neon Lime Accent */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 max-w-5xl mx-auto">
          {/* Card 1: Daylight / High Class */}
          <TiltCard
            data-reveal="left"
            data-cursor-label="DAY"
            maxTilt={5}
            className="group relative bg-white text-[#08090B] rounded-3xl border border-[#08090B]/15 p-8 sm:p-10 flex flex-col justify-between hover:border-[#08090B] hover:shadow-[0_26px_65px_rgba(8,9,11,0.12)] transition-all duration-500 shadow-[0_12px_40px_rgba(8,9,11,0.06)]"
          >
            <div>
              <div className="flex items-center justify-between mb-8">
                <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#08090B]/55 font-semibold">
                  RITUAL I • DAYLIGHT
                </span>
                <Sun className="w-4 h-4 text-[#08090B]/60 transition-transform duration-700 group-hover:rotate-45" />
              </div>

              <h3 className="font-serif text-3xl sm:text-4xl text-[#08090B] font-semibold tracking-tight mb-3">
                HIGH CLASS
              </h3>
              <p className="font-sans text-xs sm:text-[13px] text-[#08090B]/70 leading-relaxed mb-6">
                Crafted for daytime composure, workplace poise, university schedules, and casual outings. A 50 ml Eau de Parfum built to feel refined and effortless all day.
              </p>

              <div className="py-3 border-t border-[#08090B]/10 mb-8">
                <span className="text-[9px] font-mono uppercase tracking-[0.24em] text-[#08090B]/45 block mb-1">
                  IDEAL SETTINGS
                </span>
                <span className="text-xs font-sans text-[#08090B] font-medium">
                  Office • College • Meetings • ₹1,499
                </span>
              </div>
            </div>

            <Link
              href="/product/high-class"
              className="luxury-sheen-btn inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-full bg-[#08090B] text-[#FAF8F3] font-mono text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#17191E] transition-colors active:scale-[0.98]"
            >
              <span>Explore High Class</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#CDF22B] transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </TiltCard>

          {/* Card 2: Nocturnal / Black — Midnight Black Card with Neon Lime CTA */}
          <TiltCard
            data-reveal="right"
            data-cursor-label="NIGHT"
            maxTilt={5}
            glowColor="rgba(205, 242, 43, 0.16)"
            className="group relative bg-[#08090B] text-[#FAF8F3] rounded-3xl border border-[#08090B] p-8 sm:p-10 flex flex-col justify-between transition-all duration-500 shadow-2xl hover:shadow-[0_28px_75px_rgba(8,9,11,0.45)]"
          >
            <div>
              <div className="flex items-center justify-between mb-8">
                <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#CDF22B] font-semibold">
                  RITUAL II • NOCTURNAL
                </span>
                <Moon className="w-4 h-4 text-[#CDF22B] transition-transform duration-700 group-hover:-rotate-12 group-hover:scale-110" />
              </div>

              <h3 className="font-serif text-3xl sm:text-4xl text-white font-semibold tracking-tight mb-3">
                BLACK
              </h3>
              <p className="font-sans text-xs sm:text-[13px] text-white/75 leading-relaxed mb-6">
                Shaped for evening presence, parties, dinners, and special celebrations. A bold 50 ml Eau de Parfum crafted to make an unmistakable after-hours impression.
              </p>

              <div className="py-3 border-t border-white/10 mb-8">
                <span className="text-[9px] font-mono uppercase tracking-[0.24em] text-white/45 block mb-1">
                  IDEAL SETTINGS
                </span>
                <span className="text-xs font-sans text-white font-medium">
                  Parties • Evenings • Celebrations • ₹1,699
                </span>
              </div>
            </div>

            <Link
              href="/product/black"
              className="luxury-sheen-btn inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-full bg-[#CDF22B] text-[#08090B] font-mono text-xs uppercase tracking-[0.2em] font-bold hover:bg-[#d8f653] transition-colors active:scale-[0.98]"
            >
              <span>Explore Black</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </TiltCard>
        </div>
      </Container>
    </section>
  );
};

export default ShopByOccasion;
