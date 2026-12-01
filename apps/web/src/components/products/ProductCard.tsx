'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Heart, ArrowUpRight } from 'lucide-react';
import { Product } from '@/types/product';
import ProductImage from './ProductImage';
import ProductBadge from './ProductBadge';
import ProductPrice from './ProductPrice';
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

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const newState = !isWishlisted;
    setIsWishlisted(newState);
    onWishlistToggle?.(product.id, newState);
  };

  const ctaLabel = product.ctaText || `Discover ${product.name}`;

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden border border-neutral-200/90 bg-white p-4 sm:p-5 transition-all duration-500 ease-out hover:border-neutral-950 shadow-[0_2px_15px_-4px_rgba(0,0,0,0.02)]',
        className
      )}
    >
      {/* Product Image Frame */}
      <div className="relative w-full overflow-hidden bg-[#F7F7F6]">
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
            className="flex items-center justify-center gap-1.5 w-full py-3 px-4 bg-neutral-950 text-white text-xs font-sans font-medium tracking-wider backdrop-blur-md hover:bg-neutral-800 transition-colors shadow-lg uppercase"
          >
            <span>{ctaLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Product Information Body */}
      <div className="flex flex-col flex-1 pt-4">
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

        {/* Spacer & Bottom Row */}
        <div className="mt-auto pt-5 flex items-center justify-between border-t border-neutral-100">
          <ProductPrice
            price={product.price}
            placeholder={product.pricePlaceholder || 'Launch Edition'}
          />

          <Link
            href={`/product/${product.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-sans font-medium tracking-wider text-neutral-900 hover:text-neutral-500 uppercase transition-colors"
          >
            <span>{ctaLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
