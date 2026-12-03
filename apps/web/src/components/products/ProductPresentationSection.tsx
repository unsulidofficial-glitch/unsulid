import React from 'react';
import Container from '@/components/ui/Container';
import { ProductDetailData } from '@/data/products';
import { ShieldCheck, Sparkles, Box, Wind } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ProductPresentationSectionProps {
  product: ProductDetailData;
  className?: string;
}

export const ProductPresentationSection: React.FC<ProductPresentationSectionProps> = ({
  product,
  className,
}) => {
  const isBlack = product.slug === 'black';

  const specs = [
    {
      icon: Box,
      title: 'Architectural Flacon',
      desc: product.presentation.flaconSpecs,
    },
    {
      icon: Wind,
      title: 'Precision Micro-Diffusion',
      desc: product.presentation.atomiserSpecs,
    },
    {
      icon: Sparkles,
      title: 'Slide-Out Presentation Coffret',
      desc: product.presentation.packagingSpecs,
    },
    {
      icon: ShieldCheck,
      title: 'Inaugural Batch 01',
      desc: product.presentation.batchNote,
    },
  ];

  return (
    <section
      aria-label="Product Presentation & Packaging"
      className={cn(
        'w-full py-16 sm:py-20 border-t',
        isBlack
          ? 'bg-[#121212] text-white border-neutral-800'
          : 'bg-[#FAF8F3] text-neutral-950 border-neutral-200',
        className
      )}
    >
      <Container>
        <div className="max-w-2xl mx-auto text-center mb-12 sm:mb-14">
          <span className="text-[10px] sm:text-[11px] font-sans uppercase tracking-[0.32em] text-neutral-400 font-medium block mb-2.5">
            TACTILE LUXURY
          </span>
          <h2 className={cn('font-serif text-3xl sm:text-4xl font-normal tracking-tight', isBlack ? 'text-white' : 'text-neutral-950')}>
            The Packaging &amp; Presentation
          </h2>
          <p className={cn('mt-2.5 text-xs sm:text-sm font-sans max-w-lg mx-auto leading-relaxed', isBlack ? 'text-neutral-400' : 'text-neutral-500')}>
            Every flacon of {product.name} is treated as an enduring architectural object, from unboxing through the final mist.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {specs.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className={cn(
                  'p-6 border transition-all duration-300 flex flex-col text-left group',
                  isBlack
                    ? 'bg-neutral-900/60 border-neutral-800 hover:border-neutral-600'
                    : 'bg-white border-neutral-200 hover:border-neutral-950'
                )}
              >
                <div
                  className={cn(
                    'w-10 h-10 flex items-center justify-center mb-5 border',
                    isBlack
                      ? 'bg-neutral-800 border-neutral-700 text-neutral-200'
                      : 'bg-[#FAF8F3] border-neutral-200 text-neutral-900'
                  )}
                >
                  <Icon className="w-4 h-4 stroke-[1.5]" />
                </div>

                <h3 className={cn('font-serif text-lg font-normal mb-2', isBlack ? 'text-white' : 'text-neutral-950')}>
                  {item.title}
                </h3>

                <p className={cn('font-sans text-xs leading-relaxed mt-auto', isBlack ? 'text-neutral-400' : 'text-neutral-500')}>
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
};

export default ProductPresentationSection;
