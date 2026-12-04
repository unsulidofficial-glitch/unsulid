import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Container from '@/components/ui/Container';
import { cn } from '@/lib/utils';

export interface HeroSectionProps {
  className?: string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ className }) => {
  return (
    <section
      aria-label="Hero Luxury Campaign"
      className={cn(
        'relative w-full overflow-hidden bg-[#FAF8F3] text-[#08090B] border-b border-[#08090B]/10',
        className
      )}
    >
      <Container className="py-12 sm:py-18 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* LEFT EDITORIAL COLUMN — Soft Ivory + Bold Midnight Black Type + Neon Lime Period */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.26em] text-[#08090B]/70 font-semibold">
                UNSULID HIGH CLASS • EAU DE PARFUM
              </span>
              <span className="w-10 h-[1.5px] bg-[#CDF22B]" />
            </div>

            <h1 className="font-serif text-5xl sm:text-6xl lg:text-[4.55rem] text-[#08090B] font-semibold leading-[0.98] tracking-tight mb-6">
              Luxury Eau de Parfum.{' '}
              <span className="block">
                Crafted for Presence
                <span
                  aria-hidden="true"
                  className="inline-block w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-[#CDF22B] ml-1.5 align-baseline"
                />
              </span>
            </h1>

            <p className="font-sans text-xs sm:text-sm text-[#08090B]/75 max-w-md leading-relaxed mb-9">
              Direct-to-consumer 50 ml Eau de Parfum editions built for India: <strong className="text-[#08090B]">HIGH CLASS</strong> for refined daytime wear (₹1,499), <strong className="text-[#08090B]">BLACK</strong> for bold evenings (₹1,699), or both together in <strong className="text-[#08090B]">The Inaugural Duet</strong> (₹2,599).
            </p>

            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-3 px-7 py-3.5 rounded-full border border-[#08090B] bg-transparent text-[#08090B] font-mono text-[11px] uppercase tracking-[0.18em] font-semibold hover:bg-[#08090B] hover:text-[#FAF8F3] transition-all"
              >
                <span>Explore Creations</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <Link
                href="/product/black"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#08090B] text-[#FAF8F3] font-mono text-[11px] uppercase tracking-[0.18em] font-semibold hover:bg-[#17191E] transition-all shadow-lg"
              >
                <span>Experience Black</span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#CDF22B]" />
              </Link>
            </div>
          </div>

          {/* RIGHT SCULPTURAL FLACON FRAME — Midnight Black Sculpture + Neon Lime Sphere Accent */}
          <div className="lg:col-span-6 grid grid-cols-12 gap-4 items-center">
            <div className="col-span-12 sm:col-span-10 relative">
              <div className="relative aspect-[4/4.2] w-full rounded-[2rem] overflow-hidden bg-[#08090B] border border-[#08090B]/20 shadow-[0_30px_80px_rgba(8,9,11,0.28)]">
                <div
                  aria-hidden="true"
                  className="absolute top-6 right-6 w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-[#CDF22B] to-[#98BA10] shadow-[0_0_55px_rgba(205,242,43,0.45)] pointer-events-none z-10 opacity-90"
                />
                <Image
                  src="/images/banners/hero-quiet-luxury.jpg"
                  alt="UNSULID HIGH CLASS and BLACK 50ml Eau de Parfum bottles"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover object-center select-none relative z-10 mix-blend-lighten opacity-95"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08090B] via-transparent to-[#08090B]/30 pointer-events-none z-10" />

                <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#08090B]/90 backdrop-blur-md border border-white/15 text-[#FAF8F3]">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#CDF22B]" />
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
                      HIGH CLASS • BLACK
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-[#CDF22B] font-bold">
                    50 ML EDP
                  </span>
                </div>
              </div>
            </div>

            <div className="hidden sm:flex sm:col-span-2 flex-col items-start gap-2.5 pl-2 border-l border-[#08090B]/15">
              {['HIGH CLASS', 'BLACK', '50 ML EDP', 'SURAT HUB'].map((tag) => (
                <span
                  key={tag}
                  className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#08090B]/65 font-semibold"
                >
                  {tag}
                </span>
              ))}
              <span className="w-5 h-[2px] bg-[#CDF22B] mt-1" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default HeroSection;
