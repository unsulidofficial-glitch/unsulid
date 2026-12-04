'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Heart,
  ShoppingBag,
  Plus,
  Minus,
  Check,
  Truck,
  ShieldCheck,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { ProductDetailData } from '@/data/products';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';

export interface ProductPurchasePanelProps {
  product: ProductDetailData;
  className?: string;
}

export const ProductPurchasePanel: React.FC<ProductPurchasePanelProps> = ({
  product,
  className,
}) => {
  const router = useRouter();
  const { addToCart, toggleWishlist, isWishlisted } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState(product.availableSizes[0] || '50 ml Eau de Parfum');
  const [isAdding, setIsAdding] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  const isFav = isWishlisted(product.slug);

  const handleAddToCart = () => {
    setIsAdding(true);
    addToCart({
      slug: product.slug,
      name: product.name,
      category: product.category,
      image: product.gallery[0]?.src || '/images/products/high-class-quiet-luxury.jpg',
      size: selectedSize,
      quantity,
      pricePlaceholder: product.pricePlaceholder,
    });

    setTimeout(() => {
      setIsAdding(false);
      setIsAdded(true);
      setTimeout(() => setIsAdded(false), 2500);
    }, 400);
  };

  const handleBuyNow = () => {
    addToCart({
      slug: product.slug,
      name: product.name,
      category: product.category,
      image: product.gallery[0]?.src || '/images/products/high-class-quiet-luxury.jpg',
      size: selectedSize,
      quantity,
      pricePlaceholder: product.pricePlaceholder,
    });
    router.push('/checkout');
  };

  return (
    <div className={cn('flex flex-col text-left w-full bg-white rounded-3xl border border-[#08090B]/15 p-6 sm:p-8 shadow-[0_12px_40px_rgba(8,9,11,0.06)]', className)}>
      {/* Brand & Badge Top Header */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="text-[10px] font-sans uppercase tracking-[0.28em] text-neutral-400 font-medium">
          {product.brand}® HAUTE PARFUMERIE
        </span>

        <span className="px-2.5 py-1 text-[9px] font-sans font-semibold tracking-[0.22em] uppercase border border-neutral-200 bg-[#FAF8F3] text-neutral-700">
          {product.badge}
        </span>
      </div>

      {/* Main Product Title */}
      <h1 className="font-serif text-4xl sm:text-5xl text-neutral-950 font-normal tracking-tight mb-2">
        {product.name}
      </h1>

      {/* Editorial Headline */}
      <p className="font-serif text-lg sm:text-xl text-neutral-700 italic font-normal mb-3 leading-snug">
        “{product.headline}”
      </p>

      {/* Editorial Description */}
      <p className="font-sans text-xs sm:text-sm text-neutral-600 leading-relaxed mb-6">
        {product.description}
      </p>

      {/* Occasion Tags Strip */}
      <div className="mb-6">
        <span className="text-[9.5px] uppercase tracking-[0.24em] text-neutral-400 font-sans font-semibold block mb-2.5">
          OLFACTORY MOMENTS
        </span>
        <div className="flex flex-wrap gap-1.5">
          {product.occasions.map((occ) => (
            <span
              key={occ}
              className="px-3 py-1 text-[10px] font-sans uppercase tracking-[0.14em] font-medium bg-[#FAF8F3] text-neutral-700 border border-neutral-200"
            >
              {occ}
            </span>
          ))}
        </div>
      </div>

      {/* Divider */}
      <hr className="border-t border-neutral-150 my-1 mb-6" />

      {/* Bottle Size Selector */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-xs font-sans mb-2.5">
          <span className="uppercase tracking-[0.22em] text-neutral-400 font-semibold text-[9.5px]">
            VOLUME &amp; CONCENTRATION
          </span>
          <span className="text-neutral-700 font-medium text-[10px] uppercase tracking-[0.16em]">
            {product.stockStatus}
          </span>
        </div>

        <div className="flex gap-2.5">
          {product.availableSizes.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => setSelectedSize(size)}
              className={cn(
                'flex-1 py-3.5 px-4 text-xs font-sans font-medium border transition-all flex items-center justify-between',
                selectedSize === size
                  ? 'border-neutral-950 bg-[#FAF8F3] text-neutral-950'
                  : 'border-neutral-200 bg-white text-neutral-500 hover:border-neutral-950'
              )}
            >
              <span>{size}</span>
              <span className="text-[9.5px] uppercase tracking-[0.2em] font-semibold text-neutral-400">
                30% Extrait
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Pricing Tag */}
      <div className="mb-6 flex flex-wrap items-baseline gap-3">
        <span className="font-serif text-3xl font-normal text-neutral-950">
          {product.pricePlaceholder}
        </span>
        {product.originalPrice && (
          <span className="text-sm font-sans line-through text-neutral-400">
            ₹{product.originalPrice.toLocaleString('en-IN')}
          </span>
        )}
        <span className="text-[10px] uppercase tracking-[0.18em] text-neutral-700 bg-[#FAF8F3] border border-neutral-200 px-2.5 py-1 font-sans font-medium">
          Complimentary Courier
        </span>
      </div>

      {/* Quantity + Wishlist + Left Add to Cart / Right Checkout (no extra stacked Buy Now bar) */}
      <div className="flex flex-col gap-3 mb-7">
        <div className="flex items-center justify-between gap-3">
          {/* Quantity Selector */}
          <div className="flex items-center rounded-full border border-[#08090B]/20 bg-[#FAF8F3] px-1.5 py-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
              className="w-8 h-8 flex items-center justify-center text-[#08090B] hover:bg-black/5 rounded-full transition-colors disabled:opacity-30 disabled:pointer-events-none"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>

            <span className="w-8 text-center font-mono text-xs font-bold text-[#08090B]">
              {quantity}
            </span>

            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(5, q + 1))}
              disabled={quantity >= 5}
              aria-label="Increase quantity"
              className="w-8 h-8 flex items-center justify-center text-[#08090B] hover:bg-black/5 rounded-full transition-colors disabled:opacity-30 disabled:pointer-events-none"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Wishlist Button */}
          <button
            type="button"
            onClick={() => toggleWishlist(product.slug)}
            aria-label={isFav ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            className={cn(
              'inline-flex items-center gap-2 px-4 h-10 rounded-full border text-[10px] font-mono uppercase tracking-wider font-semibold transition-colors cursor-pointer',
              isFav
                ? 'bg-[#08090B] text-[#CDF22B] border-[#08090B]'
                : 'bg-[#FAF8F3] text-[#08090B] border-[#08090B]/20 hover:border-[#08090B]'
            )}
          >
            <Heart className={cn('w-3.5 h-3.5', isFav && 'fill-current')} />
            <span>{isFav ? 'Saved' : 'Wishlist'}</span>
          </button>
        </div>

        {/* Side-by-Side: Left = Add to Cart | Right = Checkout */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isAdding}
            className={cn(
              'py-3.5 px-4 rounded-full border text-[11px] font-mono font-semibold tracking-[0.16em] uppercase transition-all duration-300 flex items-center justify-center gap-2 select-none cursor-pointer',
              isAdded
                ? 'bg-[#CDF22B] text-[#08090B] border-[#08090B]'
                : 'bg-[#FAF8F3] text-[#08090B] border-[#08090B] hover:bg-[#08090B] hover:text-[#FAF8F3]'
            )}
          >
            {isAdded ? (
              <>
                <Check className="w-4 h-4" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span>{isAdding ? 'Adding...' : 'Add to Cart'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleBuyNow}
            className="py-3.5 px-4 rounded-full bg-[#08090B] text-[#FAF8F3] hover:bg-[#17191E] text-[11px] font-mono font-semibold tracking-[0.16em] uppercase transition-all duration-300 flex items-center justify-center gap-2 select-none cursor-pointer shadow-lg"
          >
            <span>Checkout</span>
            <span className="w-2 h-2 rounded-full bg-[#CDF22B]" />
            <ArrowRight className="w-3.5 h-3.5 text-[#CDF22B]" />
          </button>
        </div>
      </div>

      {/* Trust & Guarantee Tokens */}
      <div className="pt-5 border-t border-neutral-150 flex flex-col gap-2.5 text-xs text-neutral-500 font-sans">
        <div className="flex items-center gap-2.5">
          <Truck className="w-3.5 h-3.5 text-neutral-800 shrink-0" />
          <span>Complimentary insured express courier across India.</span>
        </div>
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-3.5 h-3.5 text-neutral-800 shrink-0" />
          <span>Serialized batch seal • Tamper-proof linen presentation coffret.</span>
        </div>
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-3.5 h-3.5 text-neutral-800 shrink-0" />
          <span>30% Pure Perfume Concentration • 60-day glass maceration.</span>
        </div>
      </div>
    </div>
  );
};

export default ProductPurchasePanel;

