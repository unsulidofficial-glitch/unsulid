'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Check, ArrowRight } from 'lucide-react';
import { ProductDetailData } from '@/data/products';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';

export interface StickyMobileAddToCartProps {
  product: ProductDetailData;
}

export const StickyMobileAddToCart: React.FC<StickyMobileAddToCartProps> = ({ product }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const { addToCart, addDuetBundle, startDirectCheckout, startDirectDuetCheckout } = useCart();
  const router = useRouter();

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 480);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleAdd = () => {
    if (product.isBundle) {
      addDuetBundle(1, true);
    } else {
      addToCart({
        slug: product.slug,
        name: product.name,
        category: product.category,
        image: product.gallery[0]?.src || '/images/products/high-class-quiet-luxury.jpg',
        size: product.availableSizes[0] || '50 ml Eau de Parfum',
        quantity: 1,
        pricePlaceholder: product.pricePlaceholder,
      });
    }

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleBuyNow = () => {
    if (product.isBundle) {
      startDirectDuetCheckout(1);
    } else {
      startDirectCheckout({
        slug: product.slug,
        name: product.name,
        category: product.category,
        image: product.gallery[0]?.src || '/images/products/high-class-quiet-luxury.jpg',
        size: product.availableSizes[0] || '50 ml Eau de Parfum',
        quantity: 1,
        pricePlaceholder: product.pricePlaceholder,
      });
    }
    router.push('/checkout');
  };

  if (!isVisible) return null;

  return (
    <div
      aria-label="Quick purchase bar"
      className="lg:hidden fixed bottom-16 left-0 right-0 z-40 bg-[#FAF8F3]/95 backdrop-blur-md border-t border-[#08090B]/15 px-4 py-2.5 shadow-[0_-4px_20px_rgba(8,9,11,0.08)] animate-in slide-in-from-bottom-2 duration-200"
    >
      <div className="flex items-center justify-between gap-2.5 max-w-md mx-auto">
        <div className="flex items-center gap-2 min-w-0">
          <div className="relative w-10 h-11 rounded-lg overflow-hidden bg-[#08090B] shrink-0 border border-[#08090B]/15">
            <Image
              src={product.gallery[0]?.src || '/images/products/high-class-quiet-luxury.jpg'}
              alt={product.name}
              fill
              sizes="40px"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-serif text-sm font-semibold text-[#08090B] truncate">
              {product.name}
            </span>
            <span className="text-[10px] text-[#08090B]/60 font-mono">
              {product.pricePlaceholder}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleAdd}
            className={cn(
              'py-2.5 px-3 rounded-full border text-[10px] font-mono font-semibold uppercase tracking-wider flex items-center gap-1',
              isAdded
                ? 'bg-[#08090B] text-[#FAF8F3] border-[#08090B]'
                : 'bg-white text-[#08090B] border-[#08090B]/30'
            )}
          >
            {isAdded ? <Check className="w-3 h-3" /> : <ShoppingBag className="w-3 h-3" />}
            <span>{isAdded ? 'Added' : 'Add to Cart'}</span>
          </button>

          <button
            type="button"
            onClick={handleBuyNow}
            className="py-2.5 px-4 rounded-full bg-[#08090B] text-[#FAF8F3] text-[10px] font-mono font-semibold uppercase tracking-wider flex items-center gap-1.5"
          >
            <span>Checkout</span>
            <ArrowRight className="w-3 h-3 text-[#FAF8F3]/80" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default StickyMobileAddToCart;
