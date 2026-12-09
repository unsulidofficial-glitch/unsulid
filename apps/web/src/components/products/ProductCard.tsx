'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, ShoppingBag, Check, ArrowUpRight } from 'lucide-react';
import { Product } from '@/types/product';
import { useCart } from '@/context/CartContext';
import ProductImage from './ProductImage';
import ProductBadge from './ProductBadge';
import ProductPrice from './ProductPrice';
import TiltCard from '@/components/motion/TiltCard';
import { cn } from '@/lib/utils';

export interface ProductCardProps {
  product: Product;
  className?: string;
  onWishlistToggle?: (productId: string, isWishlisted: boolean) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  className,
  onWishlistToggle,
}) => {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const { addToCart, startDirectCheckout } = useCart();
  const router = useRouter();

  const handleAddToCart = () => {
    addToCart({
      slug: product.slug,
      name: product.name,
      category: product.category,
      image: product.image,
      size: '50ml',
      quantity: 1,
      pricePlaceholder: product.pricePlaceholder || `₹${product.price}`,
    });
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1800);
  };

  const handleBuyNow = () => {
    startDirectCheckout({
      slug: product.slug,
      name: product.name,
      category: product.category,
      image: product.image,
      size: '50ml',
      quantity: 1,
      pricePlaceholder: product.pricePlaceholder || `₹${product.price}`,
    });
    router.push('/checkout');
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const newState = !isWishlisted;
    setIsWishlisted(newState);
    onWishlistToggle?.(product.id, newState);
  };

  const ctaLabel = product.ctaText || `Discover ${product.name}`;

  return (
    <TiltCard
      data-reveal=""
      data-cursor-label="VIEW"
      maxTilt={4}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-3xl border border-[#08090B]/12 bg-white p-0 transition-all duration-500 ease-out hover:border-[#08090B] shadow-[0_8px_30px_rgba(8,9,11,0.04)] hover:shadow-[0_24px_60px_rgba(8,9,11,0.12)]',
        className
      )}
    >
      {/* Product Image Frame — Full-Bleed Edge-to-Edge */}
      <div className="relative w-full overflow-hidden bg-[#08090B]">
        <Link href={`/product/${product.slug}`} tabIndex={-1} aria-label={`View details for ${product.name}`}>
          <ProductImage
            src={product.image}
            alt={`${product.name} - ${product.category}`}
          />
        </Link>

        {/* Top Floating Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between pointer-events-none z-10">
          <div className="flex flex-col gap-1.5 pointer-events-auto">
            {product.badge && (
              <ProductBadge
                label={product.badge}
                variant="dark"
              />
            )}
            <ProductBadge
              label={product.occasion}
              variant="cream"
              className="backdrop-blur-sm bg-white/90 border border-neutral-200 text-neutral-800"
            />
          </div>

          {/* Wishlist Button */}
          <button
            type="button"
            onClick={handleWishlistClick}
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            className={cn(
              'pointer-events-auto inline-flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 shadow-sm backdrop-blur-md',
              isWishlisted
                ? 'bg-neutral-950 text-white'
                : 'bg-white/90 text-neutral-800 hover:text-black hover:bg-white'
            )}
          >
            <Heart
              className={cn('w-4 h-4', isWishlisted && 'fill-current text-white')}
            />
          </button>
        </div>

        {/* Quick View Details Overlay on Hover */}
        <div className="absolute inset-x-3 bottom-3 opacity-0 translate-y-2 transition-all duration-300 ease-out group-hover:opacity-100 group-hover:translate-y-0 hidden sm:block">
          <Link
            href={`/product/${product.slug}`}
            className="flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-full bg-[#08090B]/92 text-[#FAF8F3] text-[10px] font-mono font-semibold tracking-[0.18em] backdrop-blur-md hover:bg-[#08090B] transition-colors shadow-lg uppercase"
          >
            <span>{ctaLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Product Information Body */}
      <div className="flex flex-col flex-1 p-4 sm:p-5">
        {/* Category & Availability row */}
        <div className="flex items-center justify-between text-xs text-neutral-400 mb-1.5">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-neutral-500">
            {product.category}
          </span>
          <span className="text-[10px] font-sans font-medium text-neutral-400">
            {product.availability}
          </span>
        </div>

        {/* Product Title */}
        <h3 className="font-serif text-2xl sm:text-3xl text-neutral-950 tracking-tight group-hover:text-neutral-700 transition-colors">
          <Link href={`/product/${product.slug}`}>
            {product.name}
          </Link>
        </h3>

        {/* Short Description */}
        <p className="mt-2 text-xs sm:text-sm text-neutral-600 leading-relaxed min-h-[40px]">
          {product.description}
        </p>

        {/* Pricing & Dual Buy Now / Add to Cart Actions */}
        <div className="mt-auto pt-4 border-t border-[#08090B]/10 space-y-3">
          <div className="flex items-center justify-between">
            <ProductPrice
              price={product.price}
              placeholder={product.pricePlaceholder || 'Launch Edition'}
            />
            <Link
              href={`/product/${product.slug}`}
              className="text-[10px] font-mono uppercase tracking-wider text-[#08090B]/60 hover:text-[#08090B] underline underline-offset-4"
            >
              Details
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleAddToCart}
              className={cn(
                'py-2.5 rounded-full border text-[10px] font-mono uppercase tracking-[0.14em] font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95',
                isAdded
                  ? 'bg-[#08090B] text-[#FAF8F3] border-[#08090B]'
                  : 'border-[#08090B]/25 text-[#08090B] hover:border-[#08090B]'
              )}
            >
              {isAdded ? <Check className="w-3 h-3" /> : <ShoppingBag className="w-3 h-3" />}
              <span>{isAdded ? 'Added' : 'Add to Cart'}</span>
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              className="luxury-sheen-btn py-2.5 rounded-full bg-[#08090B] text-[#FAF8F3] hover:bg-[#17191E] text-[10px] font-mono uppercase tracking-[0.14em] font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
            >
              <span>Checkout</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#FAF8F3]/80" />
            </button>
          </div>
        </div>
      </div>
    </TiltCard>
  );
};

export default ProductCard;
