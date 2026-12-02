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
    router.push('/cart');
  };

  return (
    <div className={cn('flex flex-col text-left w-full bg-white border border-neutral-200 p-6 sm:p-8', className)}>
      {/* Brand & Badge Top Header */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="text-[10px] font-sans uppercase tracking-[0.28em] text-neutral-400 font-medium">
          {product.brand}® HAUTE PARFUMERIE
        </span>

        <span className="px-2.5 py-1 text-[9px] font-sans font-semibold tracking-[0.22em] uppercase border border-neutral-200 bg-[#FBFBFA] text-neutral-700">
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
              className="px-3 py-1 text-[10px] font-sans uppercase tracking-[0.14em] font-medium bg-[#FBFBFA] text-neutral-700 border border-neutral-200"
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
                  ? 'border-neutral-950 bg-[#FBFBFA] text-neutral-950'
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
        <span className="text-[10px] uppercase tracking-[0.18em] text-neutral-700 bg-[#FBFBFA] border border-neutral-200 px-2.5 py-1 font-sans font-medium">
          Complimentary Courier
        </span>
      </div>

      {/* Quantity & CTA Actions */}
      <div className="flex flex-col gap-3 mb-7">
        <div className="flex items-center gap-3">
          {/* Quantity Selector */}
          <div className="flex items-center border border-neutral-300 bg-white px-1 py-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
              className="w-8 h-8 flex items-center justify-center text-neutral-700 hover:bg-neutral-50 transition-colors disabled:opacity-30 disabled:pointer-events-none"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>

            <span className="w-8 text-center font-sans text-xs font-semibold text-neutral-950">
              {quantity}
            </span>

            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(5, q + 1))}
              disabled={quantity >= 5}
              aria-label="Increase quantity"
              className="w-8 h-8 flex items-center justify-center text-neutral-700 hover:bg-neutral-50 transition-colors disabled:opacity-30 disabled:pointer-events-none"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Primary Add to Bag Button */}
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isAdding}
            className={cn(
              'flex-1 py-3.5 px-6 text-[11px] font-sans font-medium tracking-[0.2em] uppercase transition-all duration-300 flex items-center justify-center gap-2 select-none cursor-pointer',
              isAdded
                ? 'bg-neutral-800 text-white'
                : 'bg-neutral-950 text-white hover:bg-neutral-800'
            )}
          >
            {isAdded ? (
              <>
                <Check className="w-4 h-4" />
                <span>Reserved in Bag</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span>{isAdding ? 'Adding...' : 'Add to Bag'}</span>
              </>
            )}
          </button>

          {/* Wishlist Button */}
          <button
            type="button"
            onClick={() => toggleWishlist(product.slug)}
            aria-label={isFav ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            className={cn(
              'w-12 h-12 border border-neutral-300 flex items-center justify-center transition-colors shrink-0',
              isFav
                ? 'bg-neutral-950 text-white border-neutral-950'
                : 'bg-white text-neutral-700 hover:text-black hover:border-black'
            )}
          >
            <Heart className={cn('w-4 h-4', isFav && 'fill-current text-white')} />
          </button>
        </div>

        {/* Buy Now / Direct Checkout Button */}
        <button
          type="button"
          onClick={handleBuyNow}
          className="w-full py-3.5 px-6 border border-neutral-950 bg-white text-neutral-950 hover:bg-neutral-950 hover:text-white text-[11px] font-sans font-medium tracking-[0.2em] uppercase transition-all duration-300 flex items-center justify-center gap-2 select-none cursor-pointer"
        >
          <span>Acquire Now • Immediate Dispatch</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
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

