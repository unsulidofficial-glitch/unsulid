import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Container from '@/components/ui/Container';
import TiltCard from '@/components/motion/TiltCard';
import { cn } from '@/lib/utils';

export interface BrandStorySectionProps {
  pricePlaceholder?: string;
  className?: string;
}

export const BrandStorySection: React.FC<BrandStorySectionProps> = ({
  pricePlaceholder = '₹1,499',
  className,
}) => {
  return (
    <section
      aria-label="Maison Story & Philosophy"
      className={cn(
        'w-full py-16 sm:py-24 bg-[#FAF8F3] text-[#08090B] border-b border-[#08090B]/10 overflow-hidden',
        className
      )}
    >
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Editorial Flacon Image Frame — Distinct Side Profile Shot */}
          <div data-reveal="left" className="lg:col-span-5 relative">
            <TiltCard
              maxTilt={5}
              className="relative w-full aspect-[4/5] rounded-3xl bg-[#08090B] overflow-hidden border border-[#08090B]/15 shadow-2xl group"
            >
              <Image
                src="/images/products/high-class-side.jpg"
                alt="UNSULID HIGH CLASS Architectural Bottle Profile"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-105"
              />

              <div className="animate-unsulid-float absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-[#08090B]/92 backdrop-blur-md text-[#FAF8F3] border border-white/15 shadow-xl">
                <span className="inline-flex items-center gap-1.5 text-[9px] font-mono uppercase tracking-[0.24em] text-[#FAF8F3]/75 font-semibold mb-0.5">
                  <span className="w-2 h-2 rounded-full bg-white/80" />
                  ATELIER DE CRÉATION
                </span>
                <span className="font-serif text-sm text-[#FAF8F3] block font-medium">
                  Direct-to-Consumer Eau de Parfum
                </span>
              </div>
            </TiltCard>
          </div>

          {/* Maison Manifesto Copy on Soft Ivory */}
          <div data-reveal="right" className="lg:col-span-7 flex flex-col items-start text-left max-w-xl">
            <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.28em] text-[#08090B]/60 font-semibold mb-3">
              <span className="w-2 h-2 rounded-full bg-[#08090B] animate-unsulid-dot" />
              <span>THE UNSULID PHILOSOPHY</span>
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] text-[#08090B] font-semibold tracking-tight leading-[1.12] mb-6">
              One Signature Flacon. Zero Retail Markups
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#08090B] ml-1.5" />
            </h2>

            <p className="font-sans text-xs sm:text-sm text-[#08090B]/75 leading-relaxed mb-5">
              UNSULID begins intentionally focused: instead of rushing dozens of generic blends, we poured every resource into perfecting a single 50 ml Eau de Parfum signature — <strong className="text-[#08090B]">HIGH CLASS</strong>.
            </p>

            <p className="font-sans text-xs sm:text-sm text-[#08090B]/60 leading-relaxed mb-8">
              By shipping Batch 01 directly from our Surat dispatch studio to buyers across India, you receive refined glass craftsmanship and Eau de Parfum longevity without department store markups.
            </p>

            {/* 3 Crisp Contrast Metric Cards */}
            <div className="grid grid-cols-3 gap-3 w-full mb-8">
              <div className="bg-white text-[#08090B] rounded-2xl p-4 border border-[#08090B]/12 transition-transform duration-300 hover:-translate-y-1 hover:shadow-md">
                <span className="font-serif text-xl sm:text-2xl text-[#08090B] block font-bold">
                  50 ml
                </span>
                <span className="text-[9px] font-mono uppercase tracking-[0.16em] text-[#08090B]/55">
                  Eau de Parfum
                </span>
              </div>
              <div className="bg-[#08090B] text-[#FAF8F3] rounded-2xl p-4 transition-transform duration-300 hover:-translate-y-1 hover:shadow-lg">
                <span className="font-serif text-xl sm:text-2xl text-[#FAF8F3] block font-bold">
                  Batch 01
                </span>
                <span className="text-[9px] font-mono uppercase tracking-[0.16em] text-white/55">
                  Inaugural Drop
                </span>
              </div>
              <div className="bg-[#EDE8DC] text-[#08090B] border border-[#08090B]/15 rounded-2xl p-4 transition-transform duration-300 hover:-translate-y-1 hover:shadow-md">
                <span className="font-serif text-xl sm:text-2xl text-[#08090B] block font-bold">
                  {pricePlaceholder}
                </span>
                <span className="text-[9px] font-mono uppercase tracking-[0.16em] text-[#08090B]/75 font-semibold">
                  Direct Price
                </span>
              </div>
            </div>

            <Link
              href="/about"
              className="luxury-sheen-btn group inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#08090B] text-[#FAF8F3] font-mono text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#17191E] transition-colors active:scale-95"
            >
              <span>Discover Our Atelier</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#FAF8F3]/80 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default BrandStorySection;
