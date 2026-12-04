'use client';

import React, { useState } from 'react';
import Container from '@/components/ui/Container';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FAQItem {
  question: string;
  answer: string;
}

export interface ProductFAQSectionProps {
  faqs: FAQItem[];
  productName: string;
  themeMode?: 'burgundy' | 'dark';
  className?: string;
}

export const ProductFAQSection: React.FC<ProductFAQSectionProps> = ({
  faqs,
  productName,
  themeMode = 'burgundy',
  className,
}) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const isDark = themeMode === 'dark';

  const toggle = (idx: number) => {
    setOpenIdx((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      aria-label={`${productName} Frequently Asked Questions`}
      className={cn(
        'w-full py-16 sm:py-20 border-t',
        isDark
          ? 'bg-[#121212] text-white border-neutral-800'
          : 'bg-[#FAF8F3] text-neutral-950 border-neutral-200',
        className
      )}
    >
      <Container size="narrow">
        <div className="max-w-2xl mx-auto text-center mb-10 sm:mb-12">
          <span className="text-[10px] sm:text-[11px] font-sans uppercase tracking-[0.32em] text-neutral-400 font-medium block mb-3">
            KNOWLEDGE &amp; CARE
          </span>

          <h2 className={cn('font-serif text-3xl sm:text-4xl font-normal tracking-tight', isDark ? 'text-white' : 'text-neutral-950')}>
            Frequently Asked Questions
          </h2>
          <p className={cn('mt-2.5 text-xs sm:text-sm font-sans leading-relaxed', isDark ? 'text-neutral-400' : 'text-neutral-500')}>
            Essential guidance regarding the wear ritual, storage, and formulation of {productName}.
          </p>
        </div>

        <div className="flex flex-col gap-3 max-w-2xl mx-auto">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className={cn(
                  'border transition-all duration-200 overflow-hidden',
                  isDark
                    ? 'bg-neutral-900/60 border-neutral-800'
                    : 'bg-white border-neutral-200'
                )}
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  aria-expanded={isOpen}
                  className={cn(
                    'w-full py-4.5 px-5 sm:px-6 flex items-center justify-between gap-4 text-left font-serif text-base sm:text-lg font-normal transition-colors',
                    isDark ? 'text-white hover:text-neutral-300' : 'text-neutral-950 hover:text-neutral-600'
                  )}
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={cn(
                      'w-4 h-4 shrink-0 transition-transform duration-300 text-neutral-400',
                      isOpen && 'rotate-180'
                    )}
                  />
                </button>

                <div
                  aria-hidden={!isOpen}
                  className={cn(
                    'px-5 sm:px-6 pb-5 pt-3 text-xs sm:text-sm font-sans leading-relaxed border-t',
                    isDark ? 'border-neutral-800 text-neutral-300' : 'border-neutral-100 text-neutral-600',
                    !isOpen && 'hidden'
                  )}
                >
                  <p>{faq.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
};

export default ProductFAQSection;
