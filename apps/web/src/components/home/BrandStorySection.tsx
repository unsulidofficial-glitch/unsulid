import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Container from '@/components/ui/Container';
import { cn } from '@/lib/utils';

export interface BrandStorySectionProps {
  className?: string;
}

export const BrandStorySection: React.FC<BrandStorySectionProps> = ({ className }) => {
  return (
    <section
      aria-label="Maison Story & Philosophy"
      className={cn('w-full py-16 sm:py-24 bg-[#FFFFFF] border-b border-[#EAEAEA] overflow-hidden', className)}
    >
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Editorial Flacon Image Frame */}
          <div className="lg:col-span-5 relative">
            <div className="relative w-full aspect-[4/5] bg-neutral-100 overflow-hidden border border-neutral-200 shadow-[0_15px_40px_-10px_rgba(0,0,0,0.06)] group">
              <Image
                src="/images/banners/hero-quiet-luxury.jpg"
                alt="UNSULID Haute Parfumerie Flacon Craftsmanship"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-103"
              />

              {/* Minimalist Floating Badge */}
              <div className="absolute bottom-6 left-6 right-6 p-4 bg-white/95 backdrop-blur-md border border-neutral-200">
                <span className="text-[9px] font-sans uppercase tracking-[0.28em] text-neutral-400 block mb-0.5">
                  ATELIER DE CRÉATION
                </span>
                <span className="font-serif text-sm text-neutral-900 block font-medium">
                  Small-Batch Maceration • Aged in Glass
                </span>
              </div>
            </div>
          </div>

          {/* Maison Manifesto Copy */}
          <div className="lg:col-span-7 flex flex-col items-start text-left max-w-xl">
            <span className="text-[10px] sm:text-[11px] font-sans uppercase tracking-[0.32em] text-neutral-400 font-medium block mb-3">
              THE UNSULID MANIFESTO
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] text-neutral-950 font-normal tracking-tight leading-[1.12] mb-6">
              Bespoke Obsession. Refined for the Discerning.
            </h2>

            <div className="w-12 h-[1px] bg-neutral-300 mb-6" />

            <p className="font-sans text-xs sm:text-sm text-neutral-600 leading-relaxed mb-5">
              UNSULID was conceived from a refusal to accept transient, diluted fragrances. We believe true luxury lies not in loud ostentation, but in intimate, unforgettable presence.
            </p>

            <p className="font-sans text-xs sm:text-sm text-neutral-600 leading-relaxed mb-8">
              By formulating exclusively at 30% Extrait de Parfum strength, every accord reveals itself with architectural clarity—from crystalline citrus top notes to the resonant, warm embers of aged amber and rare woods that linger for over 14 hours.
            </p>

            <div className="flex items-center gap-6 pt-4 border-t border-neutral-150 w-full mb-8">
              <div>
                <span className="font-serif text-xl sm:text-2xl text-neutral-900 block font-normal">
                  30%
                </span>
                <span className="text-[9px] font-sans uppercase tracking-[0.2em] text-neutral-400">
                  Oil Concentration
                </span>
              </div>
              <div className="border-l border-neutral-200 pl-6">
                <span className="font-serif text-xl sm:text-2xl text-neutral-900 block font-normal">
                  60 Days
                </span>
                <span className="text-[9px] font-sans uppercase tracking-[0.2em] text-neutral-400">
                  Slow Maceration
                </span>
              </div>
              <div className="border-l border-neutral-200 pl-6">
                <span className="font-serif text-xl sm:text-2xl text-neutral-900 block font-normal">
                  100%
                </span>
                <span className="text-[9px] font-sans uppercase tracking-[0.2em] text-neutral-400">
                  Phthalate-Free
                </span>
              </div>
            </div>

            <Link
              href="/about"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-neutral-950 text-white font-sans text-xs uppercase tracking-[0.2em] font-medium hover:bg-neutral-800 transition-colors"
            >
              <span>Discover Our Atelier</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default BrandStorySection;
