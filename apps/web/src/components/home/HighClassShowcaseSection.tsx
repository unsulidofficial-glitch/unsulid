'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, ShoppingBag, ShieldCheck, Truck } from 'lucide-react';
import Container from '@/components/ui/Container';
import TiltCard from '@/components/motion/TiltCard';
import { ProductDetailData } from '@/data/products';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';

export interface HighClassShowcaseSectionProps {
  product: ProductDetailData;
  className?: string;
}

const angleFrames = [
  {
    key: 'front',
    code: '01',
    label: 'Front Flacon',
    src: '/images/products/high-class-front.jpg',
    alt: 'UNSULID HIGH CLASS 50ml Eau de Parfum bottle front view',
  },
  {
    key: 'detail',
    code: '02',
    label: 'Glass Detail',
    src: '/images/products/high-class-closeup.jpg',
    alt: 'UNSULID HIGH CLASS glass typography and cap close-up',
  },
  {
    key: 'lifestyle',
    code: '03',
    label: 'Everyday Carry',
    src: '/images/products/high-class-lifestyle.jpg',
    alt: 'UNSULID HIGH CLASS Eau de Parfum editorial lifestyle shot',
  },
];

const craftHighlights = [
  {
    label: 'CONCENTRATION',
    value: 'Eau de Parfum (EDP)',
    detail: 'Formulated for clean daytime refinement and steady presence in Indian weather.',
  },
  {
    label: 'RECOMMENDED WEAR',
    value: 'Office • Campus • Daily • Evenings',
    detail: 'Structured composure made to feel effortless across closed rooms and social hours.',
  },
  {
    label: 'ATELIER DIRECT',
    value: 'Compounded & Shipped from Surat',
    detail: 'Small-batch Batch 01 drop shipped direct to your doorstep with ₹0 retail markups.',
  },
];

export const HighClassShowcaseSection: React.FC<HighClassShowcaseSectionProps> = ({
  product,
  className,
}) => {
  const router = useRouter();
  const { addToCart, startDirectCheckout } = useCart();
  const [activeIdx, setActiveIdx] = useState(0);
  const [isAdded, setIsAdded] = useState(false);

  const activeFrame = angleFrames[activeIdx] || angleFrames[0];

  const handleAddToCart = () => {
    addToCart({
      slug: product.slug,
      name: product.name,
      category: product.category,
      image: product.gallery[0]?.src || '/images/products/high-class-quiet-luxury.jpg',
      size: product.availableSizes[0] || '50 ml Eau de Parfum',
      quantity: 1,
      pricePlaceholder: product.pricePlaceholder,
    });
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleDirectCheckout = () => {
    startDirectCheckout({
      slug: product.slug,
      name: product.name,
      category: product.category,
      image: product.gallery[0]?.src || '/images/products/high-class-quiet-luxury.jpg',
      size: product.availableSizes[0] || '50 ml Eau de Parfum',
      quantity: 1,
      pricePlaceholder: product.pricePlaceholder,
    });
    router.push('/checkout');
  };

  return (
    <section
      id="high-class-showcase"
      aria-label="UNSULID HIGH CLASS Signature Edition"
      className={cn(
        'w-full py-16 sm:py-24 bg-[#FAF8F3] text-[#08090B] border-b border-[#08090B]/10',
        className
      )}
    >
      <Container>
        {/* Section Heading */}
        <div
          data-reveal=""
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14"
        >
          <div className="max-w-xl">
            <div className="flex items-center gap-2 mb-2.5">
              <span className="w-2 h-2 rounded-full bg-[#08090B] animate-unsulid-dot" />
              <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.28em] text-[#08090B]/60 font-semibold">
                EDITION 01 • THE LAUNCH FLACON
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] text-[#08090B] font-semibold tracking-tight">
              Meet HIGH CLASS
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#08090B] ml-1.5" />
            </h2>
          </div>

          <Link
            href="/product/high-class"
            className="luxury-sheen-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#08090B]/25 text-[11px] font-mono uppercase tracking-[0.18em] font-semibold text-[#08090B] hover:bg-[#08090B] hover:text-[#FAF8F3] transition-all shrink-0 active:scale-95"
          >
            <span>Inspect Full Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 2-Column Editorial Spotlight */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* LEFT: Multi-Angle Studio Viewer */}
          <div data-reveal="left" className="lg:col-span-6 flex flex-col gap-4">
            <TiltCard
              maxTilt={4.5}
              className="group relative w-full aspect-[4/4.4] rounded-3xl bg-[#08090B] overflow-hidden border border-[#08090B]/15 shadow-[0_20px_60px_rgba(8,9,11,0.12)]"
            >
              <Link href="/product/high-class" className="block relative w-full h-full">
                <Image
                  key={activeFrame.src}
                  src={activeFrame.src}
                  alt={activeFrame.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08090B]/50 via-transparent to-transparent pointer-events-none" />

                <div className="absolute top-4 left-4 bg-[#FAF8F3]/95 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#08090B]/15">
                  <span className="text-[9.5px] font-mono uppercase tracking-[0.2em] text-[#08090B] font-semibold">
                    {activeFrame.code} • {activeFrame.label}
                  </span>
                </div>

                <div className="absolute bottom-4 right-4 bg-[#08090B]/85 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15">
                  <span className="text-[9.5px] font-mono uppercase tracking-[0.18em] text-[#FAF8F3] font-semibold">
                    {product.stockStatus}
                  </span>
                </div>
              </Link>
            </TiltCard>

            {/* Interactive Angle Switcher */}
            <div className="grid grid-cols-3 gap-3">
              {angleFrames.map((frame, idx) => {
                const isSelected = idx === activeIdx;
                return (
                  <button
                    key={frame.key}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={cn(
                      'px-4 py-3 rounded-2xl border text-left transition-all duration-300 cursor-pointer active:scale-95',
                      isSelected
                        ? 'bg-[#08090B] text-[#FAF8F3] border-[#08090B] shadow-md'
                        : 'bg-white text-[#08090B] border-[#08090B]/12 hover:border-[#08090B]/40'
                    )}
                  >
                    <span
                      className={cn(
                        'block text-[9px] font-mono uppercase tracking-[0.2em]',
                        isSelected ? 'text-white/65' : 'text-[#08090B]/45'
                      )}
                    >
                      VIEW {frame.code}
                    </span>
                    <span className="font-serif text-sm font-medium block mt-0.5">
                      {frame.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Flagship Purchase Card */}
          <TiltCard
            data-reveal="right"
            maxTilt={3}
            className="lg:col-span-6 flex flex-col justify-between bg-white text-[#08090B] rounded-3xl border border-[#08090B]/12 p-7 sm:p-10 shadow-[0_12px_45px_rgba(8,9,11,0.06)]"
          >
            <div>
              <div className="flex items-center justify-between gap-3 pb-5 border-b border-[#08090B]/10 mb-6">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#08090B]/55 font-semibold block mb-1">
                    50 ML EAU DE PARFUM
                  </span>
                  <h3 className="font-serif text-3xl sm:text-4xl text-[#08090B] font-semibold tracking-tight">
                    {product.name}
                  </h3>
                </div>

                <div className="text-right">
                  <span className="font-serif text-3xl sm:text-4xl text-[#08090B] font-normal block">
                    ₹{product.price.toLocaleString('en-IN')}
                  </span>
                  {product.mrp && product.mrp > product.price && (
                    <span className="text-xs font-sans text-[#08090B]/45 line-through">
                      ₹{product.mrp.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
              </div>

              <p className="font-sans text-xs sm:text-sm text-[#08090B]/70 leading-relaxed mb-6">
                {product.description}
              </p>

              {/* Craft Architecture Rows (Zero Placeholder Scent Notes) */}
              <div className="space-y-3 mb-8">
                {craftHighlights.map((item) => (
                  <div
                    key={item.label}
                    className="p-4 sm:p-5 rounded-2xl bg-[#FAF8F3] border border-[#08090B]/10 transition-colors hover:border-[#08090B]/30"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[9px] font-mono uppercase tracking-[0.22em] text-[#08090B]/55 font-semibold">
                        {item.label}
                      </span>
                      <span className="font-serif text-sm sm:text-base font-semibold text-[#08090B]">
                        {item.value}
                      </span>
                    </div>
                    <p className="font-sans text-[11px] sm:text-xs text-[#08090B]/65 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              {/* Primary Side-by-Side Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={!product.isAvailable}
                  className={cn(
                    'luxury-sheen-btn w-full py-4 px-5 rounded-full border text-[11px] font-mono uppercase tracking-[0.16em] font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50',
                    isAdded
                      ? 'bg-[#08090B] text-[#FAF8F3] border-[#08090B]'
                      : 'border-[#08090B] bg-white text-[#08090B] hover:bg-[#08090B] hover:text-[#FAF8F3]'
                  )}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDirectCheckout}
                  disabled={!product.isAvailable}
                  className="luxury-sheen-btn w-full py-4 px-5 rounded-full bg-[#08090B] text-[#FAF8F3] hover:bg-[#17191E] text-[11px] font-mono uppercase tracking-[0.16em] font-semibold transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer disabled:opacity-50"
                >
                  <span>Checkout • ₹{product.price.toLocaleString('en-IN')}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#FAF8F3]" />
                </button>
              </div>

              <div className="pt-4 border-t border-[#08090B]/10 flex flex-wrap items-center justify-between gap-3 text-[11px] font-sans text-[#08090B]/60">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#08090B]" />
                  Complimentary Express Shipping
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#08090B]" />
                  7-Day Sealed Guarantee
                </span>
              </div>
            </div>
          </TiltCard>
        </div>
      </Container>
    </section>
  );
};

export default HighClassShowcaseSection;
