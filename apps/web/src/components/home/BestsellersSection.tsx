'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, ShoppingBag, Check } from 'lucide-react';
import Container from '@/components/ui/Container';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';

export interface BestsellerProduct {
  id: string;
  slug: string;
  name: string;
  code: string;
  subtitle: string;
  notes: string;
  type: string;
  image: string;
  hoverImage: string;
  href: string;
  price: number;
  originalPrice: number;
}

const bestsellerProducts: BestsellerProduct[] = [
  {
    id: 'high-class',
    slug: 'high-class',
    name: 'HIGH CLASS',
    code: 'EXT-01',
    subtitle: 'The Daylight Aura • Luminous Presence',
    notes: 'Italian Bergamot, French Lavender, White Ambergris, Crisp Cedarwood',
    type: 'Extrait de Parfum • 50ml / 1.7 FL. OZ.',
    image: '/images/products/high-class-quiet-luxury.jpg',
    hoverImage: '/images/banners/hero-quiet-luxury.jpg',
    href: '/product/high-class',
    price: 1499,
    originalPrice: 1999,
  },
  {
    id: 'black',
    slug: 'black',
    name: 'BLACK',
    code: 'EXT-02',
    subtitle: 'The Nocturnal Seduction • Dark Intensity',
    notes: 'Smoked Bourbon Vanilla, Rare Oud, Black Truffle, Velvet Cedar',
    type: 'Extrait de Parfum • 50ml / 1.7 FL. OZ.',
    image: '/images/products/black-quiet-luxury.jpg',
    hoverImage: '/images/banners/hero-quiet-luxury.jpg',
    href: '/product/black',
    price: 1699,
    originalPrice: 2299,
  },
  {
    id: 'duo-set',
    slug: 'high-class',
    name: 'THE INAUGURAL DUET',
    code: 'SET-01',
    subtitle: 'The Day-to-Night Wardrobe Set',
    notes: 'High Class (50ml) + Black (50ml) in Bespoke Presentation Coffret',
    type: 'Coffret Prestige • 2 x 50ml Flacons',
    image: '/images/products/inaugural-duet.jpg',
    hoverImage: '/images/banners/hero-quiet-luxury.jpg',
    href: '/product/high-class',
    price: 2599,
    originalPrice: 3499,
  },
];

export interface BestsellersSectionProps {
  className?: string;
}

export const BestsellersSection: React.FC<BestsellersSectionProps> = ({ className }) => {
  const { addToCart } = useCart();
  const router = useRouter();
  const [addedSlug, setAddedSlug] = useState<string | null>(null);

  const handleAddToCart = (product: BestsellerProduct) => {
    addToCart({
      slug: product.slug,
      name: product.name,
      category: product.subtitle,
      image: product.image,
      size: '50ml',
      quantity: 1,
      pricePlaceholder: `₹${product.price.toLocaleString('en-IN')}`,
    });

    setAddedSlug(product.id);
    setTimeout(() => {
      setAddedSlug(null);
    }, 2000);
  };

  const handleBuyNow = (product: BestsellerProduct) => {
    addToCart({
      slug: product.slug,
      name: product.name,
      category: product.subtitle,
      image: product.image,
      size: '50ml',
      quantity: 1,
      pricePlaceholder: `₹${product.price.toLocaleString('en-IN')}`,
    });
    router.push('/checkout');
  };

  return (
    <section
      aria-label="The Inaugural Flacons"
      className={cn('w-full py-16 sm:py-24 bg-[#FAF8F3] text-[#08090B] border-b border-[#08090B]/10', className)}
    >
      <Container>
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 mb-2.5">
              <span className="w-2 h-2 rounded-full bg-[#CDF22B]" />
              <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.28em] text-[#08090B]/60 font-semibold">
                THE INAUGURAL ARCHIVES
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] text-[#08090B] font-semibold tracking-tight">
              The Signature Flacons
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#CDF22B] ml-1.5" />
            </h2>
            <p className="font-sans text-xs sm:text-sm text-[#08090B]/65 leading-relaxed mt-3">
              Formulated in limited micro-batches at 30% concentration. Individually numbered, hand-poured, and inspected.
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#08090B]/25 text-[11px] font-mono uppercase tracking-[0.18em] font-semibold text-[#08090B] hover:bg-[#08090B] hover:text-[#FAF8F3] transition-all shrink-0"
          >
            <span>View All Creations</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 3-Column Soft Ivory Cards with Full-Fill Edge-to-Edge Images */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {bestsellerProducts.map((product) => {
            const isAdded = addedSlug === product.id;

            return (
              <div
                key={product.id}
                className="group flex flex-col bg-white text-[#08090B] rounded-3xl border border-[#08090B]/12 hover:border-[#08090B] transition-all duration-500 overflow-hidden p-0 justify-between shadow-[0_8px_30px_rgba(8,9,11,0.04)]"
              >
                <div>
                  {/* Full-Bleed Edge-to-Edge Flacon Image Frame */}
                  <Link
                    href={product.href}
                    className="block relative w-full aspect-[4/5] bg-[#08090B] overflow-hidden group/img cursor-pointer"
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      unoptimized
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover object-center w-full h-full transition-all duration-700 ease-out group-hover/img:opacity-0 group-hover/img:scale-103"
                    />
                    <Image
                      src={product.hoverImage}
                      alt={`${product.name} presentation`}
                      fill
                      unoptimized
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover object-center w-full h-full opacity-0 transition-all duration-700 ease-out group-hover/img:opacity-100 group-hover/img:scale-103"
                    />

                    {/* Flacon Code Badge */}
                    <div className="absolute top-3 left-3 bg-[#FAF8F3]/95 backdrop-blur-sm px-2.5 py-1 rounded-full border border-[#08090B]/15 z-10">
                      <span className="text-[9px] font-mono uppercase tracking-[0.18em] text-[#08090B] font-semibold">
                        {product.code}
                      </span>
                    </div>
                    <div className="absolute bottom-3 right-3 bg-[#08090B]/90 backdrop-blur-sm px-2.5 py-1 rounded-full border border-white/15 z-10">
                      <span className="text-[9px] font-mono uppercase tracking-[0.16em] text-[#CDF22B] font-bold">
                        30% EXTRAIT
                      </span>
                    </div>
                  </Link>

                  {/* Product Details Body */}
                  <div className="flex flex-col px-5 sm:px-6 pt-5">
                    <span className="text-[9px] uppercase tracking-[0.26em] font-medium text-neutral-400 font-sans mb-1">
                      {product.subtitle}
                    </span>

                    <h3 className="font-serif text-xl sm:text-2xl text-neutral-950 font-normal tracking-tight group-hover:text-neutral-800 transition-colors">
                      <Link href={product.href}>{product.name}</Link>
                    </h3>

                    <span className="text-[11px] text-neutral-400 font-sans mt-0.5 mb-3">
                      {product.type}
                    </span>

                    {/* Olfactory Notes Capsule */}
                    <div className="py-2.5 border-t border-b border-neutral-100 mb-4">
                      <span className="text-[9px] font-sans uppercase tracking-[0.2em] text-neutral-400 block mb-1">
                        ACCORDS
                      </span>
                      <p className="text-[11px] font-sans text-neutral-600 leading-snug line-clamp-2">
                        {product.notes}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Pricing & Left Add to Cart / Right Checkout */}
                <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-2 flex flex-col gap-3">
                  <div className="flex items-baseline justify-between">
                    <div className="flex items-baseline gap-2">
                      <span className="font-serif text-xl sm:text-2xl font-normal text-neutral-950">
                        ₹{product.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-neutral-400 font-sans line-through">
                        ₹{product.originalPrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <span className="text-[10px] font-sans uppercase tracking-[0.16em] text-neutral-500 font-medium">
                      Complimentary Courier
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => handleAddToCart(product)}
                      className={cn(
                        'w-full py-3 rounded-full border text-center text-[11px] font-mono uppercase tracking-[0.14em] font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer',
                        isAdded
                          ? 'bg-[#CDF22B] text-[#08090B] border-[#08090B]'
                          : 'border-[#08090B]/25 text-[#08090B] hover:border-[#08090B]'
                      )}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Add to Cart</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleBuyNow(product)}
                      className="w-full py-3 rounded-full bg-[#08090B] text-[#FAF8F3] hover:bg-[#181A20] text-center text-[11px] font-mono uppercase tracking-[0.14em] font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Checkout</span>
                      <span className="w-2 h-2 rounded-full bg-[#CDF22B]" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
};

export default BestsellersSection;
