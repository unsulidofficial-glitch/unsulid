'use client';

import React, { useState, useMemo, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, ArrowRight, Heart, ShoppingBag, Check, X, Lock } from 'lucide-react';
import Container from '@/components/ui/Container';
import { useCart } from '@/context/CartContext';
import { PRIVATE_VAULT_UPCOMING, ProductDetailData } from '@/data/products';
import { cn } from '@/lib/utils';

type ShopTab = 'all' | 'bottles' | 'duet' | 'daytime' | 'evening' | 'upcoming';

const categoryTabs: { id: ShopTab; label: string }[] = [
  { id: 'all', label: 'All Releases' },
  { id: 'bottles', label: 'Individual Bottles (2)' },
  { id: 'duet', label: 'The Inaugural Duet (2 Bottles)' },
  { id: 'daytime', label: 'Daytime (HIGH CLASS)' },
  { id: 'evening', label: 'Evening (BLACK)' },
  { id: 'upcoming', label: 'The Private Vault' },
];

function ShopContent({ products }: { products: ProductDetailData[] }) {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('search') || '';

  const [selectedTab, setSelectedTab] = useState<ShopTab>('all');
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const { addToCart, addDuetBundle, toggleWishlist, isWishlisted } = useCart();
  const [addedSlug, setAddedSlug] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedTab === 'bottles') {
      list = list.filter((p) => !p.isBundle);
    } else if (selectedTab === 'duet') {
      list = list.filter((p) => p.isBundle);
    } else if (selectedTab === 'daytime') {
      list = list.filter((p) => p.slug === 'high-class' || p.isBundle);
    } else if (selectedTab === 'evening') {
      list = list.filter((p) => p.slug === 'black' || p.isBundle);
    } else if (selectedTab === 'upcoming') {
      list = [];
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.occasions.some((o) => o.toLowerCase().includes(q))
      );
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [products, selectedTab, searchQuery, sortBy]);

  const showUpcoming =
    selectedTab === 'all' ||
    selectedTab === 'upcoming' ||
    (searchQuery.trim().length > 0 &&
      PRIVATE_VAULT_UPCOMING.editions.some((e) =>
        e.toLowerCase().includes(searchQuery.toLowerCase())
      ));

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
    <div className="w-full bg-[#FAF8F3] text-[#08090B] py-8 sm:py-14">
      <Container>
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.28em] text-[#08090B]/60 font-semibold mb-2">
            <span className="w-2 h-2 rounded-full bg-[#08090B]" />
            <span>UNSULID HIGH CLASS • CATALOG</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#08090B] tracking-tight mb-3">
            Shop Eau de Parfum{' '}
            <span className="text-[#08090B]">Fragrances</span>
          </h1>
          <p className="font-sans text-xs sm:text-sm text-[#52545B] leading-relaxed">
            Explore our active 50 ml Eau de Parfum releases — <strong className="text-[#08090B]">HIGH CLASS</strong> (₹1,499), <strong className="text-[#08090B]">BLACK</strong> (₹1,699), and <strong className="text-[#08090B]">The Inaugural Duet</strong> (₹2,599 for 2 bottles) — alongside unpublished previews of The Private Vault.
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="bg-white border border-neutral-200 rounded-2xl p-4 sm:p-5 shadow-xs mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by perfume, occasion (e.g. HIGH CLASS, Office, Party)..."
              aria-label="Search UNSULID catalog"
              className="w-full bg-[#FAF8F3] border border-neutral-200 rounded-full py-2.5 pl-10 pr-10 text-xs sm:text-sm font-sans text-neutral-900 placeholder:text-neutral-500 focus:outline-none focus:border-black focus:bg-white transition-all"
            />
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="p-1 text-neutral-400 hover:text-black absolute right-3 top-1/2 -translate-y-1/2"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto justify-end">
            <SlidersHorizontal className="w-4 h-4 text-neutral-500" />
            <label htmlFor="shop-sort" className="text-xs font-sans text-neutral-500">
              Sort:
            </label>
            <select
              id="shop-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
              className="bg-[#FAF8F3] border border-neutral-200 rounded-full px-3.5 py-2 text-xs font-sans text-neutral-900 focus:outline-none focus:border-black"
            >
              <option value="featured">Featured First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 scrollbar-none">
          {categoryTabs.map((tab) => {
            const isActive = selectedTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedTab(tab.id)}
                className={cn(
                  'px-5 py-2 rounded-full text-xs font-sans font-medium whitespace-nowrap transition-all select-none cursor-pointer',
                  isActive
                    ? 'bg-[#08090B] text-[#FAF8F3] shadow-xs'
                    : 'bg-white border border-neutral-200 text-neutral-700 hover:border-black'
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Active Catalog */}
        {filteredProducts.length > 0 && (
          <div className="mb-16">
            <div className="flex items-end justify-between mb-8 pb-4 border-b border-neutral-200">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.28em] text-neutral-400 block mb-1">
                  READY FOR DISPATCH • SURAT HUB
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl text-neutral-950 font-normal">
                  Active Eau de Parfum Collection
                </h2>
              </div>
              <span className="hidden sm:inline-block text-[10px] font-sans uppercase tracking-[0.2em] text-neutral-700 border border-neutral-200 bg-white px-3 py-1.5 rounded-full">
                Free Express Shipping Over ₹999
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map((prod) => {
                const wishlisted = isWishlisted(prod.slug);
                const isAdded = addedSlug === prod.slug;

                return (
                  <div
                    key={prod.id}
                    className="group bg-white rounded-3xl border border-neutral-200 hover:border-neutral-950 p-6 flex flex-col justify-between transition-all duration-300 shadow-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-[9.5px] font-mono font-medium uppercase tracking-[0.2em] px-2.5 py-1 rounded-full bg-[#FAF8F3] border border-neutral-200 text-neutral-700">
                          {prod.badge}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(prod.slug)}
                          aria-label={`Save ${prod.name} to wishlist`}
                          className="p-2 text-neutral-400 hover:text-black transition-colors"
                        >
                          <Heart
                            className={cn(
                              'w-4 h-4',
                              wishlisted && 'fill-neutral-950 text-neutral-950'
                            )}
                          />
                        </button>
                      </div>

                      <Link
                        href={`/product/${prod.slug}`}
                        className="block relative w-full aspect-[4/4] rounded-2xl overflow-hidden bg-[#F7F7F6] mb-5 group/img"
                      >
                        <Image
                          src={prod.gallery[0]?.src || '/images/products/high-class-quiet-luxury.jpg'}
                          alt={prod.gallery[0]?.alt || `${prod.name} 50ml Eau de Parfum`}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-cover object-center transition-transform duration-700 group-hover/img:scale-103"
                        />
                      </Link>

                      <span className="text-[10px] font-sans uppercase tracking-[0.22em] text-neutral-400 block mb-1">
                        {prod.category}
                      </span>
                      <Link href={`/product/${prod.slug}`}>
                        <h3 className="font-serif text-2xl sm:text-3xl text-neutral-950 font-normal hover:text-neutral-700 transition-colors mb-1">
                          {prod.name}
                        </h3>
                      </Link>
                      <span className="text-xs font-sans text-neutral-500 block mb-3">
                        {prod.concentration} • {prod.availableSizes[0]}
                      </span>

                      <p className="text-xs font-sans text-neutral-600 leading-relaxed mb-4">
                        {prod.description}
                      </p>

                      <div className="p-3.5 rounded-xl bg-[#FAF8F3] border border-neutral-200/80 text-xs font-sans text-neutral-700 mb-5">
                        <span className="text-[9px] uppercase tracking-[0.2em] text-neutral-400 font-semibold block mb-1">
                          IDEAL FOR
                        </span>
                        <span className="text-neutral-800 block">{prod.occasions.join(' • ')}</span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-neutral-150 flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="font-serif text-2xl text-neutral-950 font-normal">
                            {prod.pricePlaceholder}
                          </span>
                          {prod.isBundle && prod.mrp && prod.mrp > prod.price && (
                            <span className="text-xs font-sans line-through text-neutral-400">
                              ₹{prod.mrp.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] font-sans text-neutral-500 block">
                          {prod.stockStatus}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/product/${prod.slug}`}
                          className="px-4 py-2.5 rounded-full border border-neutral-300 text-[11px] font-sans uppercase tracking-[0.14em] font-medium text-neutral-900 hover:border-black transition-colors"
                        >
                          Details
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleAddToCart(prod)}
                          disabled={!prod.isAvailable}
                          className={cn(
                            'inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-[11px] font-mono uppercase tracking-[0.12em] font-semibold transition-all cursor-pointer disabled:opacity-50',
                            isAdded
                              ? 'bg-[#08090B] text-[#FAF8F3] ring-2 ring-[#08090B]/20'
                              : 'bg-[#08090B] text-white hover:bg-neutral-800'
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
        )}

        {filteredProducts.length === 0 && selectedTab !== 'upcoming' && (
          <div className="bg-white rounded-3xl border border-neutral-200 p-12 text-center mb-12">
            <p className="text-sm font-sans text-neutral-600 mb-5">
              No active releases matched &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedTab('all');
              }}
              className="px-7 py-3 rounded-full bg-[#08090B] text-white text-xs font-mono uppercase tracking-[0.18em] font-semibold cursor-pointer"
            >
              Show All Releases
            </button>
          </div>
        )}

        {/* UNPUBLISHED PRIVATE VAULT PREVIEW (NO OFFERS OR PRICING) */}
        {showUpcoming && (
          <div className="bg-[#08090B] text-white rounded-3xl border border-neutral-800 p-8 sm:p-12">
            <div className="max-w-2xl mb-10">
              <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-white/75 font-semibold block mb-2">
                FORTHCOMING • UNPUBLISHED
              </span>
              <h2 className="font-serif text-3xl text-white font-normal mb-2">
                {PRIVATE_VAULT_UPCOMING.collectionName}
              </h2>
              <p className="text-xs sm:text-sm font-sans text-neutral-400 leading-relaxed">
                Upcoming editions currently remain unpublished. Official release dates, concentrations, and pricing will be published upon launch.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PRIVATE_VAULT_UPCOMING.editions.map((edition, idx) => (
                <div
                  key={edition}
                  className="bg-white/[0.04] rounded-2xl border border-white/10 p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[9px] font-mono uppercase tracking-[0.22em] text-white/75 flex items-center gap-1.5">
                        <Lock className="w-3 h-3" />
                        VAULT 0{idx + 1}
                      </span>
                      <span className="text-[9px] font-mono uppercase tracking-[0.18em] text-neutral-300 bg-white/10 px-2.5 py-0.5 rounded-full">
                        Unpublished
                      </span>
                    </div>

                    <h3 className="font-serif text-xl font-normal text-white mb-2">{edition}</h3>
                    <p className="text-xs font-sans text-neutral-400 leading-relaxed mb-5">
                      Forthcoming release in The Private Vault collection.
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-neutral-500">
                      Coming Soon
                    </span>
                    <Link
                      href="/#newsletter"
                      className="text-[11px] font-mono uppercase tracking-[0.16em] text-white hover:underline inline-flex items-center gap-1"
                    >
                      <span>Notify Me</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}

export default function ShopClient({ products }: { products: ProductDetailData[] }) {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-[60vh] flex items-center justify-center bg-[#FAF8F3]">
          <div className="w-7 h-7 border border-neutral-950 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ShopContent products={products} />
    </Suspense>
  );
}

