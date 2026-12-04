import React from 'react';
import Image from 'next/image';
import Container from '@/components/ui/Container';
import { ProductDetailData } from '@/data/products';
import { Sparkles, Quote } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ProductStorySectionProps {
  product: ProductDetailData;
  className?: string;
}

export const ProductStorySection: React.FC<ProductStorySectionProps> = ({
  product,
  className,
}) => {
  const isBlack = product.slug === 'black';

  return (
    <section
      aria-label={`${product.name} Olfactory Story`}
      className={cn(
        'w-full py-16 sm:py-24 border-t',
        isBlack
          ? 'bg-[#0C0C0C] text-white border-neutral-800'
          : 'bg-[#FFFFFF] text-neutral-950 border-neutral-200',
        className
      )}
    >
      <Container>
        {/* Top Eyebrow & Title */}
        <div className="max-w-2xl mx-auto text-center mb-12 sm:mb-16">
          <span
            className={cn(
              'text-[10px] sm:text-[11px] font-sans uppercase tracking-[0.32em] font-medium block mb-3',
              isBlack ? 'text-neutral-400' : 'text-neutral-400'
            )}
          >
            {product.story.eyebrow}
          </span>
          <h2 className={cn('font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight leading-tight', isBlack ? 'text-white' : 'text-neutral-950')}>
            {product.story.title}
          </h2>
          <div className={cn('w-10 h-[1px] mx-auto mt-5', isBlack ? 'bg-neutral-700' : 'bg-neutral-300')} />
        </div>

        {/* 2-Column Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center max-w-6xl mx-auto">
          <div className="lg:col-span-5 relative">
            <div className={cn('relative w-full aspect-[4/5] overflow-hidden border group', isBlack ? 'border-neutral-800 bg-neutral-900' : 'border-neutral-200 bg-neutral-100')}>
              <Image
                src={product.gallery[3]?.src || product.gallery[0].src}
                alt={`${product.name} Editorial Scene`}
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-103"
              />

              <div className={cn('absolute bottom-5 left-5 right-5 p-3.5 backdrop-blur-md border flex items-center gap-2.5 text-xs', isBlack ? 'bg-black/80 border-neutral-700 text-neutral-200' : 'bg-white/95 border-neutral-200 text-neutral-800')}>
                <Sparkles className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                <span className="font-sans tracking-wide text-[11px]">
                  {product.category} • {product.concentration}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col text-left">
            <div className={cn('flex flex-col gap-5 text-sm sm:text-[15px] leading-relaxed font-sans mb-8', isBlack ? 'text-neutral-300' : 'text-neutral-600')}>
              {product.story.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <div className={cn('grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t mb-8', isBlack ? 'border-neutral-800' : 'border-neutral-200')}>
              {product.story.pillars.map((pillar, idx) => (
                <div key={idx} className="flex flex-col">
                  <span
                    className={cn(
                      'font-serif text-base sm:text-lg mb-1',
                      isBlack ? 'text-white' : 'text-neutral-950'
                    )}
                  >
                    {pillar.title}
                  </span>
                  <span className={cn('text-xs font-sans leading-relaxed', isBlack ? 'text-neutral-400' : 'text-neutral-500')}>
                    {pillar.desc}
                  </span>
                </div>
              ))}
            </div>

            <blockquote
              className={cn(
                'relative p-6 border flex items-start gap-3.5 italic font-serif text-base sm:text-lg leading-snug',
                isBlack
                  ? 'bg-neutral-900/60 border-neutral-800 text-neutral-200'
                  : 'bg-[#FAF8F3] border-neutral-200 text-neutral-900'
              )}
            >
              <Quote className="w-5 h-5 shrink-0 opacity-40 mt-0.5" />
              <p>{product.story.quote}</p>
            </blockquote>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default ProductStorySection;
