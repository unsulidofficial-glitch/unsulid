'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, Compass, DoorOpen, LayoutGrid, ShoppingBag } from 'lucide-react';
import Container from '@/components/ui/Container';
import TiltCard from '@/components/motion/TiltCard';
import Boutique360Viewer from '@/components/store/Boutique360Viewer';
import { useCart } from '@/context/CartContext';
import { useStoreEntrance } from '@/context/StoreEntranceContext';
import { ProductDetailData } from '@/data/products';
import type { MilestoneData } from '@/lib/catalog';
import { cn } from '@/lib/utils';

export interface ShopClientProps {
  product: ProductDetailData;
  milestone: MilestoneData;
}

export function ShopClient({ product, milestone }: ShopClientProps) {
  const [viewMode, setViewMode] = useState<'360' | 'classic'>('360');
  const [isAdded, setIsAdded] = useState(false);
  const { addToCart, startDirectCheckout } = useCart();
  const { triggerEntrance, isEntering } = useStoreEntrance();
  const router = useRouter();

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
    <div className="w-full bg-[#FAF8F3] text-[#08090B] py-6 sm:py-10">
      <Container>
        {/* Top Store Header & View Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pl-14 2xl:pl-0">
          <div>
            <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.28em] text-[#08090B]/60 font-semibold mb-1.5">
              <span className="w-2 h-2 rounded-full bg-[#08090B]" />
              <span>UNSULID® FLAGSHIP STORE • INSIDE THE ATELIER</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#08090B] tracking-tight">
              {viewMode === '360' ? 'Walk Inside the Boutique' : `Shop ${product.name}`}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-end">
            <button
              type="button"
              onClick={() => triggerEntrance('/shop')}
              disabled={isEntering}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border border-[#08090B]/15 bg-white text-[10px] font-mono uppercase tracking-[0.14em] font-semibold text-[#08090B]/75 hover:text-[#08090B] hover:border-[#08090B] transition-all cursor-pointer"
            >
              <DoorOpen className="w-3.5 h-3.5" />
              <span>Replay 4s Entrance</span>
            </button>

            <div className="inline-flex rounded-full border border-[#08090B]/15 bg-white p-1 shadow-xs">
              <button
                type="button"
                onClick={() => setViewMode('360')}
                className={cn(
                  'inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[10.5px] font-mono uppercase tracking-[0.16em] font-semibold transition-all cursor-pointer',
                  viewMode === '360'
                    ? 'bg-[#08090B] text-[#FAF8F3]'
                    : 'text-[#08090B]/65 hover:text-[#08090B]'
                )}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>360° Store</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('classic')}
                className={cn(
                  'inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[10.5px] font-mono uppercase tracking-[0.16em] font-semibold transition-all cursor-pointer',
                  viewMode === 'classic'
                    ? 'bg-[#08090B] text-[#FAF8F3]'
                    : 'text-[#08090B]/65 hover:text-[#08090B]'
                )}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Classic View</span>
              </button>
            </div>
          </div>
        </div>

        {/* 360 BOUTIQUE ROOM VIEW */}
        {viewMode === '360' ? (
          <Boutique360Viewer product={product} milestone={milestone} />
        ) : (
          /* CLASSIC SINGLE-PRODUCT CHECKOUT CARD FALLBACK */
          <div className="max-w-4xl mx-auto">
            <TiltCard
              maxTilt={3.5}
              className="bg-white rounded-3xl border border-[#08090B]/15 overflow-hidden shadow-[0_14px_45px_rgba(8,9,11,0.06)] grid grid-cols-1 md:grid-cols-12"
            >
              <Link
                href={`/product/${product.slug}`}
                className="md:col-span-5 relative aspect-[4/4.5] md:aspect-auto bg-[#08090B] overflow-hidden group"
              >
                <Image
                  src={product.gallery[0]?.src || '/images/products/high-class-quiet-luxury.jpg'}
                  alt={`UNSULID ${product.name} 50ml Eau de Parfum`}
                  fill
                  sizes="(max-width: 768px) 100vw, 40vw"
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-700"
                />
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#FAF8F3]/95 text-[#08090B] text-[9px] font-mono uppercase tracking-[0.18em] font-bold">
                  EDITION 01 • BATCH 01
                </span>
              </Link>

              <div className="md:col-span-7 p-7 sm:p-10 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#08090B]/55 font-semibold block mb-1.5">
                    {product.category} • 50 ML EDP
                  </span>
                  <h2 className="font-serif text-3xl sm:text-4xl text-[#08090B] font-semibold mb-3">
                    {product.name}
                  </h2>
                  <p className="font-sans text-xs sm:text-sm text-[#08090B]/70 leading-relaxed mb-6">
                    {product.description}
                  </p>
                  <div className="flex items-baseline gap-3 mb-6">
                    <span className="font-serif text-3xl text-[#08090B]">
                      ₹{product.price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#08090B]/55">
                      {product.stockStatus} • Free Shipping &gt; ₹999
                    </span>
                  </div>
                </div>

                <div className="space-y-3 pt-5 border-t border-[#08090B]/10">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className={cn(
                        'luxury-sheen-btn py-3.5 px-5 rounded-full border text-[11px] font-mono uppercase tracking-[0.16em] font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all',
                        isAdded
                          ? 'bg-[#08090B] text-[#FAF8F3] border-[#08090B]'
                          : 'border-[#08090B] bg-white text-[#08090B] hover:bg-[#08090B] hover:text-[#FAF8F3]'
                      )}
                    >
                      {isAdded ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                      <span>{isAdded ? 'Added to Bag' : 'Add to Cart'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDirectCheckout}
                      className="luxury-sheen-btn py-3.5 px-5 rounded-full bg-[#08090B] text-[#FAF8F3] hover:bg-[#17191E] text-[11px] font-mono uppercase tracking-[0.16em] font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Checkout • ₹{product.price.toLocaleString('en-IN')}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <Link
                    href={`/product/${product.slug}`}
                    className="block text-center text-[10.5px] font-mono uppercase tracking-wider text-[#08090B]/60 hover:text-[#08090B] underline underline-offset-4 pt-1"
                  >
                    Inspect Bottle &amp; Specifications →
                  </Link>
                </div>
              </div>
            </TiltCard>
          </div>
        )}
      </Container>
    </div>
  );
}

export default ShopClient;
