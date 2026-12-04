import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Container from '@/components/ui/Container';
import { ArrowRight } from 'lucide-react';
import { ProductDetailData } from '@/data/products';
import { cn } from '@/lib/utils';

export interface RelatedFragranceSectionProps {
  currentProduct: ProductDetailData;
  className?: string;
}

export const RelatedFragranceSection: React.FC<RelatedFragranceSectionProps> = ({
  currentProduct,
  className,
}) => {
  const counterpart = currentProduct.counterpart;
  const isDark = currentProduct.slug === 'black';

  return (
    <section
      aria-label="The Scent Wardrobe Partner"
      className={cn(
        'w-full py-16 sm:py-24 border-t',
        isDark
          ? 'bg-[#0C0C0C] text-white border-neutral-800'
          : 'bg-[#FFFFFF] text-neutral-950 border-neutral-200',
        className
      )}
    >
      <Container>
        <div className="max-w-2xl mx-auto text-center mb-10 sm:mb-14">
          <span className="text-[10px] sm:text-[11px] font-sans uppercase tracking-[0.32em] text-neutral-400 font-medium block mb-2.5">
            COMPLETE YOUR SCENT WARDROBE
          </span>
          <h2 className={cn('font-serif text-3xl sm:text-4xl font-normal tracking-tight', isDark ? 'text-white' : 'text-neutral-950')}>
            {counterpart.relation}
          </h2>
          <p className={cn('mt-2.5 text-xs sm:text-sm font-sans max-w-md mx-auto leading-relaxed', isDark ? 'text-neutral-400' : 'text-neutral-500')}>
            UNSULID is architected as a dual olfactory wardrobe—crafted for seamless transition between daily composure and nocturnal magnetism.
          </p>
        </div>

        <div
          className={cn(
            'max-w-4xl mx-auto border overflow-hidden p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center',
            isDark
              ? 'bg-neutral-900/60 border-neutral-800'
              : 'bg-[#FAF8F3] border-neutral-200'
          )}
        >
          <div className="md:col-span-5 relative">
            <Link
              href={`/product/${counterpart.slug}`}
              className="block relative w-full aspect-[4/5] overflow-hidden bg-neutral-100 group"
            >
              <Image
                src={counterpart.image}
                alt={counterpart.name}
                fill
                sizes="(max-width: 768px) 100vw, 400px"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-103"
              />
              <div className="absolute top-3 left-3 px-2.5 py-1 text-[9px] font-sans font-semibold tracking-[0.22em] uppercase bg-white/95 text-neutral-900 border border-neutral-200">
                {counterpart.slug === 'black' ? 'NOCTURNAL' : 'DAYLIGHT'}
              </div>
            </Link>
          </div>

          <div className="md:col-span-7 flex flex-col text-left">
            <span className="text-[10px] uppercase tracking-[0.24em] font-medium text-neutral-400 font-sans mb-1.5">
              {counterpart.category}
            </span>

            <h3 className={cn('font-serif text-3xl sm:text-4xl font-normal tracking-tight mb-3', isDark ? 'text-white' : 'text-neutral-950')}>
              <Link
                href={`/product/${counterpart.slug}`}
                className="hover:opacity-75 transition-opacity"
              >
                {counterpart.name}
              </Link>
            </h3>

            <p className={cn('font-sans text-xs sm:text-sm leading-relaxed mb-6', isDark ? 'text-neutral-300' : 'text-neutral-600')}>
              {counterpart.description}
            </p>

            <div className="text-[10px] font-sans uppercase tracking-[0.2em] text-neutral-400 mb-8">
              50 ml • Eau de Parfum • Pair both in The Inaugural Duet (₹2,599)
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href={`/product/${counterpart.slug}`}
                className={cn(
                  'inline-flex items-center gap-2 px-7 py-3.5 text-[11px] font-sans font-medium tracking-[0.2em] uppercase transition-all',
                  isDark
                    ? 'bg-white text-neutral-950 hover:bg-neutral-200'
                    : 'bg-neutral-950 text-white hover:bg-neutral-800'
                )}
              >
                <span>Discover {counterpart.name}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/product/the-inaugural-duet"
                className={cn(
                  'inline-flex items-center gap-2 px-6 py-3.5 border text-[11px] font-sans font-medium tracking-[0.18em] uppercase transition-all',
                  isDark
                    ? 'border-neutral-700 text-neutral-200 hover:border-white'
                    : 'border-neutral-300 text-neutral-900 hover:border-black'
                )}
              >
                <span>Explore The Duet (₹2,599)</span>
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default RelatedFragranceSection;
