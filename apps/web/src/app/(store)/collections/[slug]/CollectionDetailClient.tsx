'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Container from '@/components/ui/Container';
import { useCart } from '@/context/CartContext';
import { PRIVATE_VAULT_UPCOMING, ProductDetailData } from '@/data/products';
import { ShoppingBag, Heart, Check, Lock, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CollectionMeta {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  bannerImage: string;
}

export default function CollectionDetailClient({
  collection,
  products,
}: {
  collection: CollectionMeta;
  products: ProductDetailData[];
}) {
  const { addToCart, addDuetBundle, toggleWishlist, isWishlisted } = useCart();
  const [addedSlug, setAddedSlug] = useState<string | null>(null);

  const handleAddToCart = (product: ProductDetailData) => {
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
    setAddedSlug(product.slug);
    setTimeout(() => setAddedSlug(null), 2200);
  };

  return (
    <div className="w-full bg-[#FAF8F3] text-[#0B0B0B] py-8 sm:py-14">
      <Container>
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-sans text-[#52545B] mb-6">
          <Link href="/" className="hover:text-[#08090B] transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href="/collections" className="hover:text-[#08090B] transition-colors">
            Collections
          </Link>
          <span>/</span>
          <span className="text-[#08090B] font-medium">{collection.title}</span>
        </nav>

        <div className="relative rounded-3xl overflow-hidden bg-[#08090B] text-white p-8 sm:p-12 mb-12 shadow-lg">
          <div className="relative z-10 max-w-2xl">
            <span className="text-xs uppercase tracking-[0.25em] text-[#CDF22B] font-semibold block mb-3 font-mono">
              {collection.tagline}
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight text-white mb-4">
              {collection.title}
            </h1>
            <p className="font-sans text-sm sm:text-base text-white/85 leading-relaxed">
              {collection.description}
            </p>
          </div>
          <div
            className="absolute inset-0 opacity-20 bg-cover bg-center pointer-events-none"
            style={{ backgroundImage: `url(${collection.bannerImage})` }}
          />
        </div>

        <div className="mb-14">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#E5E2D9]">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#0B0B0B] font-normal">
                Available Eau de Parfum Editions
              </h2>
              <p className="text-xs font-sans text-[#52545B] mt-1">
                Active UNSULID releases dispatched directly across India from Surat, Gujarat.
              </p>
            </div>
            <span className="text-xs font-sans font-semibold text-[#08090B] bg-white px-3 py-1.5 rounded-full border border-[#E5E2D9]">
              {products.length} Active Selections
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((prod) => {
              const wishlisted = isWishlisted(prod.slug);
              const isAdded = addedSlug === prod.slug;

              return (
                <div
                  key={prod.id}
                  className="group bg-white rounded-3xl overflow-hidden border border-[#E5E2D9] p-6 flex flex-col justify-between shadow-sm hover:shadow-xl transition-all duration-300"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-mono font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-[#08090B] text-[#FAF8F3]">
                        {prod.badge}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(prod.slug)}
                        aria-label={`Save ${prod.name} to wishlist`}
                        className="p-2 rounded-full text-[#52545B] hover:text-[#08090B] hover:bg-[#FAF8F3] transition-colors"
                      >
                        <Heart
                          className={cn(
                            'w-4 h-4',
                            wishlisted && 'fill-[#08090B] text-[#08090B]'
                          )}
                        />
                      </button>
                    </div>

                    <Link
                      href={`/product/${prod.slug}`}
                      className="block relative w-full aspect-[4/4] rounded-2xl overflow-hidden bg-[#FAF8F3] mb-5 group/img"
                    >
                      <Image
                        src={prod.gallery[0]?.src || '/images/products/high-class-quiet-luxury.jpg'}
                        alt={prod.gallery[0]?.alt || `${prod.name} Eau de Parfum`}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover object-center transition-transform duration-500 group-hover/img:scale-105"
                      />
                    </Link>

                    <Link href={`/product/${prod.slug}`}>
                      <h3 className="font-serif text-2xl sm:text-3xl text-[#0B0B0B] font-medium hover:text-[#08090B] transition-colors mb-1">
                        {prod.name}
                      </h3>
                    </Link>
                    <span className="text-xs font-sans text-[#08090B] font-semibold block mb-2">
                      {prod.category} • {prod.availableSizes[0]}
                    </span>
                    <p className="text-xs sm:text-sm font-sans text-[#52545B] leading-relaxed mb-4">
                      {prod.description}
                    </p>

                    <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#E5E2D9] text-xs font-sans text-[#0B0B0B]/80 mb-5">
                      <strong className="text-[#08090B] block mb-0.5">Ideal Occasions:</strong>
                      <span>{prod.occasions.join(' • ')}</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#E5E2D9] flex items-center justify-between gap-3">
                    <div className="flex flex-col">
                      <div className="flex items-baseline gap-2">
                        <span className="font-serif text-2xl text-[#0B0B0B] font-semibold">
                          {prod.pricePlaceholder}
                        </span>
                        {prod.isBundle && prod.mrp && prod.mrp > prod.price && (
                          <span className="text-xs font-sans line-through text-[#52545B]">
                            ₹{prod.mrp.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-sans text-emerald-700 font-semibold">
                        Free Shipping Over ₹999
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/product/${prod.slug}`}
                        className="px-4 py-2.5 rounded-full border border-[#0B0B0B] text-xs font-sans font-semibold text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-white transition-colors"
                      >
                        Details
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleAddToCart(prod)}
                        disabled={!prod.isAvailable}
                        className={cn(
                          'inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-sans font-semibold transition-all shadow-sm cursor-pointer disabled:opacity-50',
                          isAdded
                            ? 'bg-emerald-700 text-white'
                            : 'bg-[#08090B] text-[#FAF8F3] hover:bg-[#181A20]'
                        )}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                            <span>Added!</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>{prod.isBundle ? 'Add 2' : 'Add'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Unpublished Private Vault Notice */}
        <div className="bg-[#08090B] text-white border border-[#08090B] rounded-3xl p-8 sm:p-12">
          <div className="max-w-2xl mb-8">
            <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.25em] text-[#CDF22B] font-semibold mb-2">
              <Lock className="w-3.5 h-3.5" />
              <span>Unpublished • Forthcoming</span>
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl text-white font-normal mb-2">
              {PRIVATE_VAULT_UPCOMING.collectionName}
            </h2>
            <p className="text-xs sm:text-sm font-sans text-white/75 leading-relaxed">
              The upcoming Private Vault series ({PRIVATE_VAULT_UPCOMING.editions.join(', ')}) remains unpublished until official launch.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PRIVATE_VAULT_UPCOMING.editions.map((edition, idx) => (
              <div
                key={edition}
                className="bg-white/[0.04] border border-white/10 rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#CDF22B] block mb-2">
                    Edition 0{idx + 1} • Unpublished
                  </span>
                  <h3 className="font-serif text-xl font-medium text-white mb-2">{edition}</h3>
                  <p className="text-xs font-sans text-white/65">
                    Details and official release pricing will be shared upon launch.
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between">
                  <span className="text-[11px] font-sans text-white/50">Private Circle Alert</span>
                  <Link
                    href="/#newsletter"
                    className="text-xs font-mono text-[#CDF22B] inline-flex items-center gap-1 hover:underline"
                  >
                    <span>Notify Me</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}

